import UIKit

/// Reads and writes the system pasteboard.
final class ClipboardPlugin: WefterPlugin {

    /// Copies `string` or `url` to the pasteboard.
    // @WefterMethod
    func write(payload: [String: Any], callback: @escaping (Result<Any, Error>) -> Void) throws {
        let string = payload["string"] as? String
        let urlStr = payload["url"] as? String

        if let text = string {
            UIPasteboard.general.string = text
            resolve(callback, data: ["success": true])
        } else if let urlText = urlStr {
            if let url = URL(string: urlText) {
                UIPasteboard.general.url = url
            } else {
                UIPasteboard.general.string = urlText
            }
            resolve(callback, data: ["success": true])
        } else {
            reject(callback, code: "INVALID_ARGUMENT", message: "Either 'string' or 'url' must be provided.")
        }
    }

    /// Reads the pasteboard, preferring a URL over plain text. May show the system paste prompt.
    ///
    /// Runs in the background: while that prompt is open the pasteboard blocks the thread that reads it, which on
    /// the main thread would freeze the app until the user answers.
    // @WefterMethod
    func read(payload: [String: Any], callback: @escaping (Result<Any, Error>) -> Void) throws {
        DispatchQueue.global(qos: .userInitiated).async {
            if UIPasteboard.general.hasURLs, let url = UIPasteboard.general.url {
                let urlString = url.absoluteString
                self.resolve(callback, data: [
                    "value": urlString,
                    "type": "url",
                    "url": urlString
                ])
            } else if UIPasteboard.general.hasStrings, let string = UIPasteboard.general.string {
                let isUrl = string.hasPrefix("http://") || string.hasPrefix("https://")
                var data: [String: Any] = [
                    "value": string,
                    "type": isUrl ? "url" : (string.isEmpty ? "empty" : "string")
                ]
                if isUrl {
                    data["url"] = string
                } else if !string.isEmpty {
                    data["string"] = string
                }
                self.resolve(callback, data: data)
            } else {
                self.resolve(callback, data: [
                    "value": "",
                    "type": "empty"
                ])
            }
        }
    }

    /// Empties the pasteboard.
    // @WefterMethod
    func clear(payload: [String: Any], callback: @escaping (Result<Any, Error>) -> Void) throws {
        UIPasteboard.general.items = []
        resolve(callback, data: ["success": true])
    }
}
