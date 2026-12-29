import AVFoundation
import ExpoModulesCore
import Foundation

public final class KannadaSpeechModule: Module {
  private let inferenceQueue = DispatchQueue(label: "app.kannada.speech", qos: .userInitiated)
  // Access only from inferenceQueue. The two sessions are loaded once per app run.
  private var recognizer: KannadaRecognizer?
  // Access only from the main queue.
  private var recording: AVAudioRecorder?

  public func definition() -> ModuleDefinition {
    Name("KannadaSpeech")

    OnAppEntersBackground {
      DispatchQueue.main.async { self.cancel() }
    }

    OnDestroy {
      DispatchQueue.main.async { self.cancel() }
    }

    Function("isAvailable") {
      self.modelFiles() != nil
    }

    AsyncFunction("startRecording") {
      try self.start()
    }.runOnQueue(.main)

    AsyncFunction("finishRecording") { (promise: Promise) in
      self.finish(promise: promise)
    }.runOnQueue(.main)

    AsyncFunction("cancelRecording") {
      self.cancel()
    }.runOnQueue(.main)
  }

  private func modelFiles() -> KannadaModelFiles? {
    let bundleURL = Bundle(for: KannadaSpeechModule.self).url(forResource: "KannadaSpeechModels", withExtension: "bundle")
      ?? Bundle.main.url(forResource: "KannadaSpeechModels", withExtension: "bundle")
    guard let bundleURL, let bundle = Bundle(url: bundleURL) else { return nil }
    return KannadaModelFiles(bundle: bundle)
  }

  private func start() throws {
    guard modelFiles() != nil else { throw KannadaSpeechError.modelMissing }
    guard recording == nil else { throw KannadaSpeechError.microphoneUnavailable }
    let url = FileManager.default.temporaryDirectory.appendingPathComponent("mitra-reply-\(UUID().uuidString).wav")
    do {
      let recorder = try AVAudioRecorder(url: url, settings: [
        AVFormatIDKey: kAudioFormatLinearPCM,
        AVSampleRateKey: KannadaRecognizer.sampleRate,
        AVNumberOfChannelsKey: 1,
        AVLinearPCMBitDepthKey: 16,
        AVLinearPCMIsFloatKey: false,
        AVLinearPCMIsBigEndianKey: false,
      ])
      guard recorder.record(forDuration: TimeInterval(KannadaRecognizer.maximumSeconds)) else {
        throw KannadaSpeechError.microphoneUnavailable
      }
      recording = recorder
    } catch {
      try? FileManager.default.removeItem(at: url)
      throw error
    }
  }

  private func finish(promise: Promise) {
    guard let recorder = recording else {
      promise.reject("ERR_NO_RECORDING", "There is no active reply recording.")
      return
    }
    recording = nil
    recorder.stop()
    let url = recorder.url
    inferenceQueue.async {
      defer { try? FileManager.default.removeItem(at: url) }
      do {
        if self.recognizer == nil {
          guard let files = self.modelFiles() else { throw KannadaSpeechError.modelMissing }
          self.recognizer = try KannadaRecognizer(files: files)
        }
        guard let recognizer = self.recognizer else { throw KannadaSpeechError.modelMissing }
        let result = try recognizer.recognize(recording: url)
        promise.resolve(["text": result.text, "confidence": result.confidence] as [String: Any])
      } catch {
        promise.reject("ERR_KANNADA_INFERENCE", "Local Kannada recognition could not finish.")
      }
    }
  }

  private func cancel() {
    guard let recorder = recording else { return }
    recording = nil
    recorder.stop()
    try? FileManager.default.removeItem(at: recorder.url)
  }
}
