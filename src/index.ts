/** Reads and writes the system clipboard. */

import { definePlugin } from "@wefterjs/core";

/** What to copy: plain text in `string`, or a link in `url`. `label` describes the clip on Android. */
export interface ClipboardWriteOptions {
  string?: string;
  url?: string;
  label?: string;
}

/** Returned by a successful write. */
export interface ClipboardWriteResult {
  success: true;
}

/** The clipboard's content. `value` is the text or URL, and `type` says which (or `empty`). */
export interface ClipboardReadResult {
  value: string;
  type: "string" | "url" | "empty";
  string?: string;
  url?: string;
}

/** Returned by a successful clear. */
export interface ClipboardClearResult {
  success: true;
}

/** The Clipboard plugin. */
export const Clipboard = definePlugin<{
  /** Copies text or a URL to the clipboard. */
  write: (options: ClipboardWriteOptions) => Promise<ClipboardWriteResult>;
  /** Reads the clipboard. On iOS this can show the system paste permission prompt. */
  read: () => Promise<ClipboardReadResult>;
  /** Empties the clipboard. */
  clear: () => Promise<ClipboardClearResult>;
}>("clipboard", {
  write: true,
  read: true,
  clear: true,
});
