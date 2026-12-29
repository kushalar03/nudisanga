package expo.modules.kannadaspeech

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import ai.onnxruntime.TensorInfo
import java.nio.FloatBuffer
import java.nio.LongBuffer
import kotlin.math.exp
import kotlin.math.max

internal const val SAMPLE_RATE = 16_000
internal const val MAX_REPLY_SECONDS = 8

internal data class KannadaTranscript(val text: String, val confidence: Double) {
  fun asMap() = mapOf("text" to text, "confidence" to confidence)
}

internal class KannadaRecognizer(
  frontendPath: String,
  modelPath: String,
  private val tokens: Map<Int, String>
) : AutoCloseable {
  private val env = OrtEnvironment.getEnvironment()
  private val frontend: OrtSession
  private val model: OrtSession
  private val blank = 256

  init {
    require(tokens.size == 257 && tokens[blank] == "<blk>")
    OrtSession.SessionOptions().use { options ->
      options.setIntraOpNumThreads(2)
      frontend = env.createSession(frontendPath, options)
      try {
        model = env.createSession(modelPath, options)
      } catch (error: Exception) {
        frontend.close()
        throw error
      }
    }
  }

  fun recognize(samples: FloatArray): KannadaTranscript {
    val empty = KannadaTranscript("", 0.0)
    if (samples.size < SAMPLE_RATE / 5) return empty
    val energy = samples.fold(0.0) { total, sample -> total + sample * sample }
    if (energy / samples.size <= 0.000004) return empty

    val count = samples.size.toLong()
    OnnxTensor.createTensor(env, FloatBuffer.wrap(samples), longArrayOf(1, count)).use { pcm ->
      OnnxTensor.createTensor(env, LongBuffer.wrap(longArrayOf(count)), longArrayOf(1)).use { pcmLength ->
        frontend.run(mapOf("waveforms" to pcm, "waveforms_lens" to pcmLength)).use { features ->
          val signal = features.get("features").orElse(null) as? OnnxTensor ?: error("Missing audio features.")
          val length = features.get("features_lens").orElse(null) as? OnnxTensor ?: error("Missing feature length.")
          model.run(mapOf("audio_signal" to signal, "length" to length)).use { output ->
            val scores = output.get("logprobs").orElse(null) as? OnnxTensor ?: error("Missing recognition output.")
            val shape = (scores.info as TensorInfo).shape
            val validFeatures = length.longBuffer.get(0)
            require(shape.size == 3 && shape[0] == 1L && shape[2] == tokens.size.toLong())
            if (validFeatures < 1) return empty
            val frames = minOf(shape[1], (validFeatures - 1) / 4 + 1).toInt()
            return decode(scores.floatBuffer, frames)
          }
        }
      }
    }
  }

  private fun decode(scores: FloatBuffer, frames: Int): KannadaTranscript {
    val text = StringBuilder()
    val tokenPeaks = mutableListOf<Float>()
    var previous = blank
    for (frame in 0 until frames) {
      val offset = frame * tokens.size
      var top = 0
      for (index in 1 until tokens.size) {
        if (scores.get(offset + index) > scores.get(offset + top)) top = index
      }
      if (top != blank) {
        val score = scores.get(offset + top)
        if (top != previous) {
          text.append(tokens[top] ?: "<unk>")
          tokenPeaks.add(score)
        } else if (tokenPeaks.isNotEmpty()) {
          tokenPeaks[tokenPeaks.lastIndex] = max(tokenPeaks.last(), score)
        }
      }
      previous = top
    }
    if (tokenPeaks.isEmpty() || text.contains("<unk>")) return KannadaTranscript("", 0.0)
    val confidence = exp(tokenPeaks.average()).takeIf { it.isFinite() } ?: 0.0
    return KannadaTranscript(text.toString().replace('▁', ' ').trim(), confidence.coerceIn(0.0, 1.0))
  }

  override fun close() {
    model.close()
    frontend.close()
  }
}
