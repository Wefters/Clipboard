import UIKit

final class ClipboardPlugin: WefterPlugin {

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

    // @WefterMethod
    func read(payload: [String: Any], callback: @escaping (Result<Any, Error>) -> Void) throws {
        if UIPasteboard.general.hasURLs, let url = UIPasteboard.general.url {
            let urlString = url.absoluteString
            resolve(callback, data: [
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
            resolve(callback, data: data)
        } else {
            resolve(callback, data: [
                "value": "",
                "type": "empty"
            ])
        }
    }

    // @WefterMethod
    func clear(payload: [String: Any], callback: @escaping (Result<Any, Error>) -> Void) throws {
        UIPasteboard.general.items = []
        resolve(callback, data: ["success": true])
    }
}
