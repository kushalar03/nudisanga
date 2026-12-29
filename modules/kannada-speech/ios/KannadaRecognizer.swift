import AVFoundation
import Foundation
import onnxruntime_objc

enum KannadaSpeechError: LocalizedError {
  case modelMissing, badAudio, invalidTensor, microphoneUnavailable, noRecording

  var errorDescription: String? {
    switch self {
    case .modelMissing: return "The bundled Kannada model is missing."
    case .badAudio: return "Invalid PCM recording."
    case .invalidTensor: return "Unexpected Kannada model output."
    case .microphoneUnavailable: return "The microphone could not start."
    case .noRecording: return "There is no active reply recording."
    }
  }
}

struct KannadaTranscript {
  let text: String
  let confidence: Double
  static let empty = Self(text: "", confidence: 0)
}

struct KannadaModelFiles {
  let frontend: URL
  let model: URL
  let vocabulary: URL

  init?(bundle: Bundle) {
    guard
      let frontend = bundle.url(forResource: "nemo80_conv", withExtension: "onnx"),
      let model = bundle.url(forResource: "model.int8", withExtension: "onnx"),
      let vocabulary = bundle.url(forResource: "vocab", withExtension: "txt")
    else { return nil }
    self.frontend = frontend
    self.model = model
    self.vocabulary = vocabulary
  }
}

final class KannadaRecognizer {
  static let sampleRate = 16_000
  static let maximumSeconds = 8
  private let env: ORTEnv
  private let frontend: ORTSession
  private let model: ORTSession
  private let tokens: [Int: String]
  private let blank = 256

  init(files: KannadaModelFiles) throws {
    let env = try ORTEnv(loggingLevel: .error)
    self.env = env
    let options = try ORTSessionOptions()
    try options.setIntraOpNumThreads(2)
    frontend = try ORTSession(env: env, modelPath: files.frontend.path, sessionOptions: options)
    model = try ORTSession(env: env, modelPath: files.model.path, sessionOptions: options)
    let vocabulary = try String(contentsOf: files.vocabulary, encoding: .utf8)
    var pieces: [Int: String] = [:]
    for row in vocabulary.split(whereSeparator: \.isNewline) {
      let fields = row.split(separator: " ", maxSplits: 1)
      if fields.count == 2, let index = Int(fields[1]) {
        pieces[index] = String(fields[0])
      }
    }
    guard pieces.count == 257, pieces[blank] == "<blk>" else { throw KannadaSpeechError.invalidTensor }
    tokens = pieces
  }

  func recognize(recording: URL) throws -> KannadaTranscript {
    let file = try AVAudioFile(forReading: recording, commonFormat: .pcmFormatFloat32, interleaved: false)
    let sampleRate = Self.sampleRate
    guard file.processingFormat.sampleRate == Double(sampleRate),
          file.processingFormat.channelCount == 1 else { throw KannadaSpeechError.badAudio }
    let count = AVAudioFrameCount(min(file.length, Int64(sampleRate * Self.maximumSeconds)))
    guard count >= sampleRate / 5 else { return .empty }
    guard let buffer = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: count) else {
      throw KannadaSpeechError.badAudio
    }
    try file.read(into: buffer, frameCount: count)
    guard let channel = buffer.floatChannelData?[0] else { throw KannadaSpeechError.badAudio }
    let samples = UnsafeBufferPointer(start: channel, count: Int(buffer.frameLength))
    return try recognize(samples: samples)
  }

  func recognize(samples: UnsafeBufferPointer<Float>) throws -> KannadaTranscript {
    guard samples.count >= Self.sampleRate / 5 else { return .empty }
    let energy = samples.reduce(0 as Float) { $0 + $1 * $1 }
    guard energy / Float(samples.count) > 0.000004 else { return .empty }

    let waveform = try ORTValue(
      tensorData: NSMutableData(bytes: samples.baseAddress, length: samples.count * MemoryLayout<Float>.stride),
      elementType: .float, shape: [1, NSNumber(value: samples.count)]
    )
    var sampleCount = Int64(samples.count)
    let waveformLength = try ORTValue(
      tensorData: NSMutableData(bytes: &sampleCount, length: MemoryLayout<Int64>.stride),
      elementType: .int64, shape: [1]
    )
    let features = try frontend.run(
      withInputs: ["waveforms": waveform, "waveforms_lens": waveformLength],
      outputNames: ["features", "features_lens"], runOptions: nil
    )
    guard let signal = features["features"], let length = features["features_lens"] else {
      throw KannadaSpeechError.invalidTensor
    }
    let decoded = try model.run(
      withInputs: ["audio_signal": signal, "length": length],
      outputNames: ["logprobs"], runOptions: nil
    )
    guard let logits = decoded["logprobs"] else { throw KannadaSpeechError.invalidTensor }
    let shape = try logits.tensorTypeAndShapeInfo().shape.map(\.intValue)
    let lengthData = try length.tensorData()
    guard shape.count == 3, shape[0] == 1, shape[2] == tokens.count,
          lengthData.length == MemoryLayout<Int64>.stride else { throw KannadaSpeechError.invalidTensor }
    var featureCount: Int64 = 0
    lengthData.getBytes(&featureCount, length: MemoryLayout<Int64>.stride)
    guard featureCount > 0 else { return .empty }
    let frames = min(shape[1], Int((featureCount - 1) / 4 + 1))
    let data = try logits.tensorData()
    guard data.length >= frames * tokens.count * MemoryLayout<Float>.stride else { throw KannadaSpeechError.invalidTensor }
    return decode(data.bytes.assumingMemoryBound(to: Float.self), frames: frames)
  }

  private func decode(_ values: UnsafePointer<Float>, frames: Int) -> KannadaTranscript {
    var output = ""
    var tokenPeaks: [Float] = []
    var previous = blank
    for frame in 0..<frames {
      let scores = values.advanced(by: frame * tokens.count)
      var best = 0
      for index in 1..<tokens.count where scores[index] > scores[best] {
        best = index
      }
      if best != blank && best == previous, let last = tokenPeaks.indices.last {
        tokenPeaks[last] = max(tokenPeaks[last], scores[best])
      } else if best != blank {
        output += tokens[best] ?? "<unk>"
        tokenPeaks.append(scores[best])
      }
      previous = best
    }
    guard !output.contains("<unk>"), !tokenPeaks.isEmpty else { return .empty }
    let text = output.replacingOccurrences(of: "▁", with: " ").trimmingCharacters(in: .whitespacesAndNewlines)
    let confidence = exp(Double(tokenPeaks.reduce(0, +) / Float(tokenPeaks.count)))
    return KannadaTranscript(text: text, confidence: confidence.isFinite ? min(1, confidence) : 0)
  }
}
