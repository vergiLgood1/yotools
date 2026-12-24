export interface JsonStats {
  bytes: number;
  lines: number;
  keys: number;
  depth: number;
}

export type JsonFormatResult =
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: string };

export type TextCaseMode =
  | "lower"
  | "upper"
  | "title"
  | "camel"
  | "snake"
  | "kebab";

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
  bytes: number;
}

function sortJsonKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeysDeep);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortJsonKeysDeep(record[key]);
    }
    return sorted;
  }
  return value;
}

function measureJsonStructure(value: unknown, level = 1): { keys: number; depth: number } {
  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = value.length > 0 ? level : level - 1;
    for (const item of value) {
      const child = measureJsonStructure(item, level + 1);
      keys += child.keys;
      if (child.depth > maxDepth) maxDepth = child.depth;
    }
    return { keys, depth: maxDepth };
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    let keys = entries.length;
    let maxDepth = entries.length > 0 ? level : level - 1;
    for (const [, val] of entries) {
      const child = measureJsonStructure(val, level + 1);
      keys += child.keys;
      if (child.depth > maxDepth) maxDepth = child.depth;
    }
    return { keys, depth: maxDepth };
  }

  return { keys: 0, depth: level - 1 };
}

export function formatJsonString(
  input: string,
  options: { indent?: number | "\t"; sortKeys?: boolean } = {}
): JsonFormatResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan teks JSON terlebih dahulu." };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const normalized = options.sortKeys ? sortJsonKeysDeep(parsed) : parsed;
    const indent = options.indent ?? 2;
    const output = JSON.stringify(normalized, null, indent);
    const structure = measureJsonStructure(normalized);

    return {
      ok: true,
      output,
      stats: {
        bytes: new TextEncoder().encode(output).length,
        lines: output.split("\n").length,
        keys: structure.keys,
        depth: structure.depth,
      },
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Format JSON tidak valid.",
    };
  }
}

export function minifyJsonString(input: string): JsonFormatResult {
  return formatJsonString(input, { indent: 0 });
}

export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(
  input: string
): { ok: true; output: string } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: true, output: "" };
  }

  try {
    const binary = atob(trimmed);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { ok: true, output: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, error: "Input Base64 tidak valid atau korup." };
  }
}

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function transformTextCase(input: string, mode: TextCaseMode): string {
  if (!input) return "";

  switch (mode) {
    case "lower":
      return input.toLowerCase();
    case "upper":
      return input.toUpperCase();
    case "title":
      return input.replace(/\w\S*/g, (word) => {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      });
    case "camel": {
      const words = splitWords(input).map((word) => word.toLowerCase());
      return words
        .map((word, idx) =>
          idx === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join("");
    }
    case "snake":
      return splitWords(input)
        .map((word) => word.toLowerCase())
        .join("_");
    case "kebab":
      return splitWords(input)
        .map((word) => word.toLowerCase())
        .join("-");
  }
}

export function cleanTextWhitespace(
  input: string,
  options: {
    trimLines?: boolean;
    removeEmptyLines?: boolean;
    deduplicateLines?: boolean;
  } = {}
): string {
  let lines = input.split(/\r?\n/);

  if (options.trimLines) {
    lines = lines.map((line) => line.trim().replace(/\s+/g, " "));
  }
  if (options.removeEmptyLines) {
    lines = lines.filter((line) => line.trim().length > 0);
  }
  if (options.deduplicateLines) {
    lines = Array.from(new Set(lines));
  }

  return lines.join("\n");
}

export function getTextStats(input: string): TextStats {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, "").length;
  const trimmed = input.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = input ? input.split(/\r?\n/).length : 0;
  const bytes = new TextEncoder().encode(input).length;

  return { characters, charactersNoSpaces, words, lines, bytes };
}
