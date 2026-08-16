// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { installMockBridge, uninstallMockBridge } from "@wefterjs/core/testing";
import { WefterBridgeError } from "@wefterjs/core";
import { Clipboard } from "../src/index.js";

afterEach(() => {
  uninstallMockBridge();
});

describe("Clipboard.write", () => {
  it("writes string to clipboard and resolves with success", async () => {
    installMockBridge({
      clipboard: (method, payload) => {
        expect(method).toBe("write");
        expect(payload).toEqual({ string: "Hello World" });
        return { success: true };
      },
    });

    const result = await Clipboard.write({ string: "Hello World" });
    expect(result).toEqual({ success: true });
  });

  it("writes url to clipboard and resolves with success", async () => {
    installMockBridge({
      clipboard: (method, payload) => {
        expect(method).toBe("write");
        expect(payload).toEqual({ url: "https://example.com" });
        return { success: true };
      },
    });

    const result = await Clipboard.write({ url: "https://example.com" });
    expect(result).toEqual({ success: true });
  });

  it("surfaces error when invalid argument is provided", async () => {
    installMockBridge({
      clipboard: () => {
        throw new Error("Either 'string' or 'url' must be provided.");
      },
    });

    const call = Clipboard.write({});
    await expect(call).rejects.toBeInstanceOf(WefterBridgeError);
    await expect(call).rejects.toMatchObject({
      message: "Either 'string' or 'url' must be provided.",
    });
  });
});

describe("Clipboard.read", () => {
  it("reads string from clipboard", async () => {
    installMockBridge({
      clipboard: (method) => {
        expect(method).toBe("read");
        return { value: "Hello World", type: "string", string: "Hello World" };
      },
    });

    const result = await Clipboard.read();
    expect(result).toEqual({ value: "Hello World", type: "string", string: "Hello World" });
  });

  it("reads url from clipboard", async () => {
    installMockBridge({
      clipboard: (method) => {
        expect(method).toBe("read");
        return { value: "https://example.com", type: "url", url: "https://example.com" };
      },
    });

    const result = await Clipboard.read();
    expect(result).toEqual({ value: "https://example.com", type: "url", url: "https://example.com" });
  });

  it("returns empty type when clipboard is empty", async () => {
    installMockBridge({
      clipboard: () => ({ value: "", type: "empty" }),
    });

    const result = await Clipboard.read();
    expect(result).toEqual({ value: "", type: "empty" });
  });
});

describe("Clipboard.clear", () => {
  it("clears clipboard content and resolves with success", async () => {
    installMockBridge({
      clipboard: (method) => {
        expect(method).toBe("clear");
        return { success: true };
      },
    });

    const result = await Clipboard.clear();
    expect(result).toEqual({ success: true });
  });
});
