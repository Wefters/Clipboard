import { definePlugin } from "@wefterjs/core";

export interface ClipboardWriteOptions {
  string?: string;
  url?: string;
  label?: string;
}

export interface ClipboardWriteResult {
  success: true;
}

export interface ClipboardReadResult {
  value: string;
  type: "string" | "url" | "empty";
  string?: string;
  url?: string;
}

export interface ClipboardClearResult {
  success: true;
}

export const Clipboard = definePlugin<{
  write: (options: ClipboardWriteOptions) => Promise<ClipboardWriteResult>;
  read: () => Promise<ClipboardReadResult>;
  clear: () => Promise<ClipboardClearResult>;
}>("clipboard", {
  write: true,
  read: true,
  clear: true,
});
