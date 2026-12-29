package expo.modules.kannadaspeech

import android.content.Context
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.concurrent.Executors

class KannadaSpeechModule : Module() {
  private val lock = Any()
  private val inference = Executors.newSingleThreadExecutor()
  private var capture: KannadaCapture? = null
  // Accessed on the inference executor only.
  private var recognizer: KannadaRecognizer? = null

  override fun definition() = ModuleDefinition {
    Name("KannadaSpeech")

    Function("isAvailable") {
      val context = appContext.reactContext
      context != null && context.assets.list("")?.toSet()?.containsAll(
        listOf("nemo80_conv.onnx", "model.int8.onnx", "vocab.txt")
      ) == true
    }

    AsyncFunction("startRecording") {
      synchronized(lock) {
        check(capture == null) { "A reply is already recording." }
        capture = KannadaCapture()
      }
    }

    AsyncFunction("finishRecording") { promise: Promise ->
      var ownedSamples: FloatArray? = null
      try {
        val samples = takeCapture()?.stop(retain = true) ?: error("No reply is recording.")
        ownedSamples = samples
        val context = appContext.reactContext?.applicationContext ?: error("The app is not available.")
        inference.execute {
          try {
            val engine = recognizer ?: loadRecognizer(context).also { recognizer = it }
            promise.resolve(engine.recognize(samples).asMap())
          } catch (_: Exception) {
            promise.reject("ERR_KANNADA_INFERENCE", "Local Kannada recognition could not finish.", null)
          } finally {
            samples.fill(0f)
          }
        }
      } catch (_: Exception) {
        ownedSamples?.fill(0f)
        promise.reject("ERR_KANNADA_RECORDING", "The reply recording could not finish.", null)
      }
    }

    AsyncFunction("cancelRecording") {
      cancel()
    }

    OnActivityEntersBackground {
      cancel()
    }

    OnDestroy {
      cancel()
      inference.execute { recognizer?.close() }
      inference.shutdown()
    }
  }

  private fun takeCapture() = synchronized(lock) { capture.also { capture = null } }

  private fun cancel() {
    runCatching { takeCapture()?.stop(retain = false) }
  }

  private fun loadRecognizer(context: Context): KannadaRecognizer {
    // ONNX Runtime opens a local file for weights. Extract atomically from the APK
    // into app-private, non-backed-up storage, with a directory keyed to this model revision.
    val directory = File(context.noBackupFilesDir, "kannada-speech-55b6f618-frontend013")
    check(directory.isDirectory || directory.mkdirs())
    val frontend = extractAsset(context, directory, "nemo80_conv.onnx")
    val model = extractAsset(context, directory, "model.int8.onnx")
    val vocabulary = context.assets.open("vocab.txt").bufferedReader().useLines { lines ->
      lines.filter { it.isNotBlank() }.associate {
        val separator = it.lastIndexOf(' ')
        it.substring(separator + 1).toInt() to it.substring(0, separator)
      }
    }
    return KannadaRecognizer(frontend.path, model.path, vocabulary)
  }

  private fun extractAsset(context: Context, directory: File, name: String): File {
    val file = File(directory, name)
    if (file.isFile) return file
    val temporary = File.createTempFile(name, ".part", directory)
    try {
      context.assets.open(name).use { input ->
        temporary.outputStream().use { output -> input.copyTo(output) }
      }
      check(temporary.renameTo(file)) { "Kannada model could not be prepared." }
      return file
    } finally {
      temporary.delete()
    }
  }
}
