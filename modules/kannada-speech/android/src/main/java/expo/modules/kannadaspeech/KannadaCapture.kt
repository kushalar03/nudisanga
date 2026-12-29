package expo.modules.kannadaspeech

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder

internal class KannadaCapture @SuppressLint("MissingPermission") constructor() {
  private val pcm = ShortArray(SAMPLE_RATE * MAX_REPLY_SECONDS)
  private val recorder: AudioRecord
  @Volatile private var running = true
  private var captured = 0
  private var readError: Throwable? = null

  private val worker = Thread(::readSamples, "Mitra microphone")

  private fun readSamples() {
    try {
      while (running && captured < pcm.size) {
        val count = recorder.read(
          pcm, captured, minOf(1024, pcm.size - captured), AudioRecord.READ_NON_BLOCKING
        )
        when {
          count > 0 -> captured += count
          count == 0 -> Thread.sleep(8)
          running -> error("Microphone read failed.")
        }
      }
    } catch (error: Exception) {
      if (running) readError = error
    }
  }

  init {
    val minimum = AudioRecord.getMinBufferSize(SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
    check(minimum > 0) { "The microphone does not support mono PCM." }
    recorder = AudioRecord.Builder()
      .setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
      .setAudioFormat(AudioFormat.Builder().setSampleRate(SAMPLE_RATE)
        .setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_IN_MONO).build())
      .setBufferSizeInBytes(maxOf(minimum * 2, 4096))
      .build()
    try {
      check(recorder.state == AudioRecord.STATE_INITIALIZED)
      recorder.startRecording()
      check(recorder.recordingState == AudioRecord.RECORDSTATE_RECORDING)
      worker.start()
    } catch (error: Exception) {
      recorder.release()
      throw error
    }
  }

  fun stop(retain: Boolean): FloatArray {
    running = false
    try {
      worker.join()
      recorder.stop()
      if (!retain) return FloatArray(0)
      readError?.let { throw it }
      return FloatArray(captured) { pcm[it] / 32768.0f }
    } finally {
      recorder.release()
      pcm.fill(0)
    }
  }
}
