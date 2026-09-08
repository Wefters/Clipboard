# @wefterjs/clipboard

Official Wefter plugin for interacting with the native system clipboard on Android and iOS.

## Features

- Write plain text or URL content to the system clipboard.
- Read current clipboard values and inspect data types (string, URL, or empty).
- Clear clipboard contents programmatically.
- No runtime permissions required.

## Installation and setup

Install the plugin package in your Wefter application:

```bash
wefter add @wefterjs/clipboard
wefter sync
```

## JavaScript API reference

Import `Clipboard` from `@wefterjs/clipboard`:

```ts
import { Clipboard } from "@wefterjs/clipboard";
```

### Write to clipboard

Copy text or a URL string to the system clipboard:

```ts
await Clipboard.write({
  string: "Hello from Wefter!",
  label: "User message", // Optional label used by Android clipboard managers
});

// Or write a URL:
await Clipboard.write({
  url: "https://wefter.dev",
});
```

Resolves with `{ success: true }`.

### Read from clipboard

Retrieve the current clipboard content:

```ts
const result = await Clipboard.read();

console.log("Value:", result.value);
console.log("Content type:", result.type); // "string", "url", or "empty"

if (result.type === "url" && result.url) {
  console.log("Read URL:", result.url);
} else if (result.type === "string" && result.string) {
  console.log("Read text:", result.string);
}
```

### Clear clipboard

Empty the active system clipboard:

```ts
await Clipboard.clear();
```

Resolves with `{ success: true }`.

## Complete usage example

```ts
import { Clipboard } from "@wefterjs/clipboard";

export async function copyShareLink(url: string): Promise<boolean> {
  try {
    await Clipboard.write({ url });
    return true;
  } catch (error) {
    console.error("Failed to copy link to clipboard:", error);
    return false;
  }
}

export async function pasteClipboardContent(): Promise<string> {
  const content = await Clipboard.read();
  if (content.type === "empty") {
    return "";
  }
  return content.value;
}
```

## Platform implementation notes

### Android

- Uses `android.content.ClipboardManager`.
- Writes create a `ClipData` instance using `newPlainText` or `newRawUri`.
- Clear operations use `clearPrimaryClip()` on Android 9 (API 28) and later, or replace with empty text on older versions.

### iOS

- Uses `UIPasteboard.general`.
- Writes set `string` or `url` properties directly on the pasteboard.
- Clear operations invoke `pasteboard.items = []`.

## License

[MIT](LICENSE) © 2026 Sandip Ghimire
