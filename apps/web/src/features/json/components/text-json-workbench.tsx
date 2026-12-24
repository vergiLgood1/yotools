"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  ArrowLeftRightIcon,
  CheckIcon,
  Code2Icon,
  CopyIcon,
  DownloadIcon,
  Minimize2Icon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Textarea } from "@/shared/components/ui/textarea";
import { Toggle } from "@/shared/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import { formatBytes } from "@yotools/shared";
import {
  cleanTextWhitespace,
  decodeBase64Utf8,
  encodeBase64Utf8,
  formatJsonString,
  getTextStats,
  minifyJsonString,
  type TextCaseMode,
  transformTextCase,
} from "../lib/text-json-tools";

const SAMPLE_JSON = `{
  "app": "YoTools",
  "version": "1.0.0",
  "privacy": "100% client-side",
  "features": ["QR Studio", "Image Optimizer", "JSON Formatter"]
}`;

export function TextJsonWorkbench() {
  const [activeTab, setActiveTab] = React.useState("json");

  // JSON state
  const [jsonInput, setJsonInput] = React.useState(SAMPLE_JSON);
  const [indentMode, setIndentMode] = React.useState<"2" | "4" | "tab">("2");
  const [sortKeys, setSortKeys] = React.useState(false);
  const [isMinified, setIsMinified] = React.useState(false);

  // Encode/Decode state
  const [codecInput, setCodecInput] = React.useState("");
  const [codecOutput, setCodecOutput] = React.useState("");
  const [codecError, setCodecError] = React.useState<string | null>(null);

  // Text tools state
  const [textInput, setTextInput] = React.useState("");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const jsonResult = React.useMemo(() => {
    return isMinified
      ? minifyJsonString(jsonInput)
      : formatJsonString(jsonInput, {
          indent: indentMode === "tab" ? "\t" : Number(indentMode),
          sortKeys,
        });
  }, [indentMode, isMinified, jsonInput, sortKeys]);

  const jsonOutput = jsonResult.ok ? jsonResult.output : "";
  const jsonStats = jsonResult.ok ? jsonResult.stats : null;
  const jsonError = jsonResult.ok ? null : jsonResult.error;

  const handleCopy = async (id: string, value: string) => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    recordToolUsage({ toolId: "text-json-formatter", feature: `json:${id}` });
    toast.success("Berhasil disalin ke clipboard.");
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleDownloadJson = () => {
    if (!jsonOutput) return;
    const blob = new Blob([jsonOutput], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "formatted.json";
    link.click();
    URL.revokeObjectURL(url);
    recordToolUsage({ toolId: "text-json-formatter", feature: "json:json" });
  };

  const runCodec = (
    action: "b64-encode" | "b64-decode" | "url-encode" | "url-decode"
  ) => {
    setCodecError(null);
    try {
      if (action === "b64-encode") {
        setCodecOutput(encodeBase64Utf8(codecInput));
        recordToolUsage({ toolId: "text-json-formatter", feature: "json:codec" });
      } else if (action === "b64-decode") {
        const res = decodeBase64Utf8(codecInput);
        if (res.ok) {
          setCodecOutput(res.output);
          recordToolUsage({ toolId: "text-json-formatter", feature: "json:codec" });
        } else {
          setCodecError(res.error);
        }
      } else if (action === "url-encode") {
        setCodecOutput(encodeURIComponent(codecInput));
        recordToolUsage({ toolId: "text-json-formatter", feature: "json:codec" });
      } else {
        setCodecOutput(decodeURIComponent(codecInput));
        recordToolUsage({ toolId: "text-json-formatter", feature: "json:codec" });
      }
    } catch {
      setCodecError("Input URL-encoded tidak valid.");
    }
  };

  const textStats = React.useMemo(() => getTextStats(textInput), [textInput]);

  const applyTextCase = (mode: TextCaseMode) => {
    setTextInput((prev) => transformTextCase(prev, mode));
  };

  return (
    <Card className="rounded-3xl shadow-xs">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Ruang Kerja Teks &amp; JSON</CardTitle>
          <CardDescription>
            Semua pemrosesan berjalan lokal di memori browser Anda.
          </CardDescription>
        </div>
        <Badge variant="secondary" className="w-fit font-mono text-[11px]">
          100% Browser
        </Badge>
      </CardHeader>
      <CardContent>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col gap-6"
        >
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-muted/70 p-1">
            <TabsTrigger value="json" className="rounded-lg">
              JSON Formatter
            </TabsTrigger>
            <TabsTrigger value="codec" className="rounded-lg">
              Base64 &amp; URL
            </TabsTrigger>
            <TabsTrigger value="text" className="rounded-lg">
              Utilitas Teks
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: JSON Formatter */}
          <TabsContent value="json" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setIsMinified(false)}
                >
                  <SparklesIcon data-icon="inline-start" />
                  Rapikan JSON
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => setIsMinified(true)}
                >
                  <Minimize2Icon data-icon="inline-start" />
                  Minify
                </Button>
                <Toggle
                  size="sm"
                  variant="outline"
                  pressed={sortKeys}
                  onPressedChange={setSortKeys}
                  aria-label="Urutkan kunci JSON secara alfabetis"
                  className="rounded-xl"
                >
                  Sort Keys
                </Toggle>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                  value={[indentMode]}
                  onValueChange={(vals) => {
                    const next = vals[0] as "2" | "4" | "tab" | undefined;
                    if (next) setIndentMode(next);
                  }}
                  variant="outline"
                  size="sm"
                >
                  <ToggleGroupItem value="2">2 Spasi</ToggleGroupItem>
                  <ToggleGroupItem value="4">4 Spasi</ToggleGroupItem>
                  <ToggleGroupItem value="tab">Tab</ToggleGroupItem>
                </ToggleGroup>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="rounded-xl"
                  onClick={() => setJsonInput(SAMPLE_JSON)}
                >
                  Contoh
                </Button>
              </div>
            </div>

            {jsonError && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon className="size-4" />
                <AlertTitle>JSON Tidak Valid</AlertTitle>
                <AlertDescription className="font-mono text-xs">
                  {jsonError}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="json-input">Input JSON Mentah</Label>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setJsonInput("")}
                  >
                    <Trash2Icon data-icon="inline-start" />
                    Kosongkan
                  </Button>
                </div>
                <Textarea
                  id="json-input"
                  rows={14}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="rounded-2xl font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="json-output">Hasil Format</Label>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={!jsonOutput}
                      onClick={() => handleCopy("json", jsonOutput)}
                    >
                      {copiedId === "json" ? (
                        <CheckIcon data-icon="inline-start" />
                      ) : (
                        <CopyIcon data-icon="inline-start" />
                      )}
                      Salin
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={!jsonOutput}
                      onClick={handleDownloadJson}
                    >
                      <DownloadIcon data-icon="inline-start" />
                      .json
                    </Button>
                  </div>
                </div>
                <Textarea
                  id="json-output"
                  readOnly
                  rows={14}
                  value={jsonOutput}
                  className="rounded-2xl bg-muted/40 font-mono text-xs leading-relaxed"
                />
              </div>
            </div>

            {jsonStats && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
              >
                <Badge variant="outline" className="font-mono">
                  {jsonStats.lines} baris
                </Badge>
                <Badge variant="outline" className="font-mono">
                  {jsonStats.keys} keys
                </Badge>
                <Badge variant="outline" className="font-mono">
                  kedalaman {jsonStats.depth}
                </Badge>
                <Badge variant="outline" className="font-mono">
                  {formatBytes(jsonStats.bytes)}
                </Badge>
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Base64 & URL */}
          <TabsContent value="codec" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="rounded-xl"
                onClick={() => runCodec("b64-encode")}
              >
                Base64 Encode
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                onClick={() => runCodec("b64-decode")}
              >
                Base64 Decode
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="rounded-xl"
                onClick={() => runCodec("url-encode")}
              >
                URL Encode
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl"
                onClick={() => runCodec("url-decode")}
              >
                URL Decode
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="rounded-xl"
                disabled={!codecOutput}
                onClick={() => {
                  setCodecInput(codecOutput);
                  setCodecOutput("");
                }}
              >
                <ArrowLeftRightIcon data-icon="inline-start" />
                Tukar ke Input
              </Button>
            </div>

            {codecError && (
              <Alert variant="destructive" role="alert">
                <AlertCircleIcon className="size-4" />
                <AlertTitle>Gagal Memproses</AlertTitle>
                <AlertDescription>{codecError}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="codec-input">Input Teks</Label>
                <Textarea
                  id="codec-input"
                  rows={10}
                  value={codecInput}
                  onChange={(e) => setCodecInput(e.target.value)}
                  placeholder="Tempel teks atau string Base64 / URL di sini..."
                  className="rounded-2xl font-mono text-xs"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="codec-output">Output</Label>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={!codecOutput}
                    onClick={() => handleCopy("codec", codecOutput)}
                  >
                    {copiedId === "codec" ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    Salin
                  </Button>
                </div>
                <Textarea
                  id="codec-output"
                  readOnly
                  rows={10}
                  value={codecOutput}
                  className="rounded-2xl bg-muted/40 font-mono text-xs"
                />
              </div>
            </div>
          </TabsContent>

          {/* Tab 3: Text Utilities */}
          <TabsContent value="text" className="mt-0 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["lower", "lowercase"],
                  ["upper", "UPPERCASE"],
                  ["title", "Title Case"],
                  ["camel", "camelCase"],
                  ["snake", "snake_case"],
                  ["kebab", "kebab-case"],
                ] as const
              ).map(([mode, label]) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl font-mono text-xs"
                  onClick={() => applyTextCase(mode)}
                >
                  {label}
                </Button>
              ))}

              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="rounded-xl"
                onClick={() =>
                  setTextInput((prev) =>
                    cleanTextWhitespace(prev, {
                      trimLines: true,
                      removeEmptyLines: true,
                    })
                  )
                }
              >
                <Code2Icon data-icon="inline-start" />
                Rapikan Spasi &amp; Baris
              </Button>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="rounded-xl"
                onClick={() =>
                  setTextInput((prev) =>
                    cleanTextWhitespace(prev, { deduplicateLines: true })
                  )
                }
              >
                Hapus Baris Duplikat
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="text-utility-input">Editor Teks</Label>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={!textInput}
                    onClick={() => handleCopy("text", textInput)}
                  >
                    {copiedId === "text" ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    Salin
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    disabled={!textInput}
                    onClick={() => setTextInput("")}
                  >
                    <Trash2Icon data-icon="inline-start" />
                    Hapus
                  </Button>
                </div>
              </div>
              <Textarea
                id="text-utility-input"
                rows={12}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Ketik atau tempel teks untuk diubah formatnya..."
                className="rounded-2xl text-sm leading-relaxed"
              />
            </div>

            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
            >
              <Badge variant="outline" className="font-mono">
                {textStats.words} kata
              </Badge>
              <Badge variant="outline" className="font-mono">
                {textStats.characters} karakter
              </Badge>
              <Badge variant="outline" className="font-mono">
                {textStats.charactersNoSpaces} tanpa spasi
              </Badge>
              <Badge variant="outline" className="font-mono">
                {textStats.lines} baris
              </Badge>
              <Badge variant="outline" className="font-mono">
                {formatBytes(textStats.bytes)}
              </Badge>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
