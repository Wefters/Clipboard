package dev.wefter.bridge

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import org.json.JSONObject

/** Reads and writes the system clipboard. */
class ClipboardPlugin(context: Context, dispatcher: BridgeDispatcher) :
        WefterPlugin(context, dispatcher) {

    private val clipboard: ClipboardManager by lazy {
        context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    }

    /** Copies `string` or `url` to the clipboard as plain text, labelled with `label`. */
    @WefterMethod
    fun write(payload: JSONObject, callback: (Result<Any>) -> Unit) {
        val label = payload.optString("label", "text").ifBlank { "text" }
        val str =
                if (payload.has("string") && !payload.isNull("string")) {
                    payload.optString("string")
                } else null
        val url =
                if (payload.has("url") && !payload.isNull("url")) {
                    payload.optString("url")
                } else null

        val textToWrite = str ?: url

        if (textToWrite == null) {
            reject(callback, "INVALID_ARGUMENT", "Either 'string' or 'url' must be provided.")
            return
        }

        try {
            val clip = ClipData.newPlainText(label, textToWrite)
            clipboard.setPrimaryClip(clip)
            resolve(callback, JSONObject().put("success", true))
        } catch (e: Exception) {
            reject(callback, "WRITE_FAILED", e.message ?: "Failed to write to clipboard.")
        }
    }

    /** Reads the clipboard's first item and reports whether it is a URL or plain text. */
    @WefterMethod
    fun read(payload: JSONObject, callback: (Result<Any>) -> Unit) {
        try {
            if (!clipboard.hasPrimaryClip()) {
                val result = JSONObject()
                result.put("value", "")
                result.put("type", "empty")
                resolve(callback, result)
                return
            }

            val clip = clipboard.primaryClip
            if (clip != null && clip.itemCount > 0) {
                val item = clip.getItemAt(0)
                val text = item.coerceToText(context)?.toString() ?: ""
                val isUrl = text.startsWith("http://") || text.startsWith("https://")
                val type = if (text.isEmpty()) "empty" else if (isUrl) "url" else "string"

                val result = JSONObject()
                result.put("value", text)
                result.put("type", type)

                if (isUrl) {
                    result.put("url", text)
                } else if (text.isNotEmpty()) {
                    result.put("string", text)
                }
                resolve(callback, result)
            } else {
                val result = JSONObject()
                result.put("value", "")
                result.put("type", "empty")
                resolve(callback, result)
            }
        } catch (e: Exception) {
            reject(callback, "READ_FAILED", e.message ?: "Failed to read from clipboard.")
        }
    }

    /** Empties the clipboard. */
    @WefterMethod
    fun clear(payload: JSONObject, callback: (Result<Any>) -> Unit) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                clipboard.clearPrimaryClip()
            } else {
                val clip = ClipData.newPlainText("", "")
                clipboard.setPrimaryClip(clip)
            }
            resolve(callback, JSONObject().put("success", true))
        } catch (e: Exception) {
            reject(callback, "CLEAR_FAILED", e.message ?: "Failed to clear clipboard.")
        }
    }
}
