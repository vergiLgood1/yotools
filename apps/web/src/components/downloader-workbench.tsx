"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  CheckIcon,
  ClipboardPasteIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  FilmIcon,
  Link2Icon,
  PlayIcon,
  SparklesIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { DownloaderFormatList } from "@/components/downloader-format-list";
import { DownloaderHistory } from "@/components/downloader-history";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Spinner } from "@/shared/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import {
  clearExtractionHistory,
  downloadMediaToDevice,
  formatDuration,
  type HistoryItem,
  loadExtractionHistory,
  MEDIA_KIND_LABELS,
  PLATFORM_LABELS,
  saveExtractionHistory,
} from "@/lib/downloader-client";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import type { ExtractedMedia, MediaFormat } from "@yotools/contracts";

const SUPPORTED_BADGES = [
  "Facebook",
  "Instagram",
  "TikTok",
  "X / Twitter",
  "Direct Media",
];

export function DownloaderWorkbench() {
  const [urlInput, setUrlInput] = React.useState("");
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isExtracting, setIsExtracting] = React.useState(false);
  const [result, setResult] = React.useState<ExtractedMedia | null>(null);
  const [activeTab, setActiveTab] = React.useState<string>("all");
  const [showVideoPreview, setShowVideoPreview] = React.useState(false);
  const [copiedUrl, setCopiedUrl] = React.useState(false);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = React.useState<number | null>(
    null
  );
  const [history, setHistory] = React.useState<HistoryItem[]>([]);

  React.useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setHistory(loadExtractionHistory());
    });
    return () => {
      active = false;
    };
  }, []);

  const runExtraction = React.useCallback(async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setValidationError("Tempel tautan media sosial terlebih dahulu.");
      return;
    }

    try {
      new URL(trimmed);
    } catch {
      setValidationError(
        "URL tidak valid. Pastikan diawali https:// atau http://"
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsExtracting(true);
    setShowVideoPreview(false);
    setActiveTab("all");

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = (await res.json()) as ExtractedMedia & { error?: string };

      if (!res.ok) {
        throw new Error(
          data.error || "Gagal mengekstrak media dari tautan tersebut."
        );
      }

      setResult(data);
      setHistory((prev) => saveExtractionHistory(prev, data));
      recordToolUsage({
        toolId: "media-downloader",
        itemsProcessed: Math.max(1, data.formats.length),
        feature: `platform:${data.platform}`,
      });
      toast.success("Media berhasil diekstrak", {
        description: `${data.formats.length} opsi unduhan tersedia dari ${PLATFORM_LABELS[data.platform]}.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses URL.";
      setApiError(msg);
      setResult(null);
      toast.error("Ekstraksi gagal", { description: msg });
    } finally {
      setIsExtracting(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runExtraction(urlInput);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setUrlInput(text.trim());
        setValidationError(null);
        toast.info("URL ditempel dari clipboard");
      } else {
        toast.warning("Clipboard kosong");
      }
    } catch {
      toast.error("Izin clipboard ditolak browser. Tempel manual dengan Ctrl+V.");
    }
  };

  const handleCopyResolvedUrl = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.resolvedUrl);
      setCopiedUrl(true);
      toast.success("Tautan disalin");
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      toast.error("Gagal menyalin tautan");
    }
  };

  const handleDownloadFormat = async (format: MediaFormat) => {
    if (!result || downloadingId) return;

    setDownloadingId(format.id);
    setDownloadProgress(0);

    try {
      await downloadMediaToDevice(format, result.title, setDownloadProgress);
      toast.success(`Mengunduh ${format.label}`, {
        description: `Format ${format.ext.toUpperCase()} (${format.quality})`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal mengunduh berkas media.";
      toast.error("Unduhan gagal", { description: msg });
    } finally {
      setDownloadingId(null);
      setDownloadProgress(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    clearExtractionHistory();
  };

  const primaryVideoFormat = result?.formats.find((f) => f.type === "video");
  const durationLabel = formatDuration(result?.durationSeconds);

  return (
    <div className="flex flex-col gap-8">
      {/* Command Deck Card */}
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Universal Extractor</Badge>
              {SUPPORTED_BADGES.map((label) => (
                <Badge key={label} variant="outline">
                  {label}
                </Badge>
              ))}
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              VIDEO · AUDIO · FOTO
            </span>
          </div>
          <CardTitle className="text-xl sm:text-2xl">
            Tempel Tautan Sosial Media
          </CardTitle>
          <CardDescription>
            Masukkan URL postingan, Reels, video, musik, atau foto publik untuk
            mendapatkan opsi unduhan langsung.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field data-invalid={Boolean(validationError)}>
                <FieldLabel htmlFor="media-url-input">Tautan Media</FieldLabel>
                <InputGroup className="h-11">
                  <InputGroupAddon align="inline-start">
                    <Link2Icon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="media-url-input"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="https://..."
                    value={urlInput}
                    aria-invalid={Boolean(validationError)}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    className="font-mono text-xs sm:text-sm"
                  />
                  <InputGroupAddon align="inline-end">
                    {urlInput && (
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <InputGroupButton
                              size="icon-xs"
                              aria-label="Hapus URL"
                              onClick={() => {
                                setUrlInput("");
                                setValidationError(null);
                              }}
                            />
                          }
                        >
                          <XIcon />
                        </TooltipTrigger>
                        <TooltipContent>Bersihkan input</TooltipContent>
                      </Tooltip>
                    )}
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <InputGroupButton
                            size="xs"
                            variant="secondary"
                            onClick={handlePasteClipboard}
                          />
                        }
                      >
                        <ClipboardPasteIcon />
                        Tempel
                      </TooltipTrigger>
                      <TooltipContent>Ambil URL dari clipboard</TooltipContent>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroup>
                {validationError ? (
                  <FieldError>{validationError}</FieldError>
                ) : (
                  <FieldDescription>
                    Mendukung link video, foto, &amp; audio dari Facebook (
                    <span className="font-mono text-xs">/share/v/</span>,{" "}
                    <span className="font-mono text-xs">/reel/</span>), Instagram,
                    TikTok, X, atau tautan media langsung.
                  </FieldDescription>
                )}
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                size="lg"
                disabled={isExtracting}
                className="min-w-44"
              >
                {isExtracting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Mengekstrak...
                  </>
                ) : (
                  <>
                    <SparklesIcon data-icon="inline-start" />
                    Ekstrak Media
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {apiError && !isExtracting && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Ekstraksi Tidak Berhasil</AlertTitle>
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Loading Skeleton */}
      {isExtracting && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-7">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Result Stage */}
      {!isExtracting && result && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="flex flex-col justify-between lg:col-span-5">
            <CardHeader className="gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{PLATFORM_LABELS[result.platform]}</Badge>
                <Badge variant="secondary">
                  {MEDIA_KIND_LABELS[result.mediaKind]}
                </Badge>
                {durationLabel && (
                  <Badge variant="outline" className="font-mono">
                    <ClockIcon />
                    {durationLabel}
                  </Badge>
                )}
              </div>
              <CardTitle className="line-clamp-2 text-lg leading-snug">
                {result.title}
              </CardTitle>
              {result.author && (
                <CardDescription className="flex items-center gap-1.5">
                  <UserIcon className="size-3.5 shrink-0" />
                  <span className="truncate">{result.author}</span>
                </CardDescription>
              )}
            </CardHeader>

            <CardContent className="flex flex-col gap-3">
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border bg-muted">
                {showVideoPreview && primaryVideoFormat ? (
                  <video
                    controls
                    autoPlay
                    playsInline
                    className="size-full bg-background object-contain"
                    src={`/api/download?url=${encodeURIComponent(primaryVideoFormat.url)}&filename=preview&ext=${primaryVideoFormat.ext}`}
                  />
                ) : result.thumbnailUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/thumbnail?url=${encodeURIComponent(result.thumbnailUrl)}`}
                      alt={result.title}
                      className="size-full object-cover"
                    />
                    {primaryVideoFormat && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setShowVideoPreview(true)}
                        className="absolute right-3 bottom-3 shadow-md"
                      >
                        <PlayIcon data-icon="inline-start" />
                        Putar Preview
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 p-6 text-center text-muted-foreground">
                    <FilmIcon className="size-8" />
                    <span className="text-xs">
                      Preview visual tidak tersedia untuk media ini
                    </span>
                  </div>
                )}
              </div>

              {result.description && (
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {result.description}
                </p>
              )}
            </CardContent>

            <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyResolvedUrl}
              >
                {copiedUrl ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copiedUrl ? "Tersalin" : "Salin URL Asli"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                render={
                  <a
                    href={result.resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                nativeButton={false}
              >
                Buka Sumber
                <ExternalLinkIcon data-icon="inline-end" />
              </Button>
            </CardFooter>
          </Card>

          <Card className="flex flex-col lg:col-span-7">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">Format Tersedia</CardTitle>
                  <CardDescription>
                    Pilih kualitas video, trek audio, atau foto yang ingin
                    diunduh ke perangkat Anda.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono">
                  {result.formats.length} opsi
                </Badge>
              </div>
            </CardHeader>

            <CardContent>
              <DownloaderFormatList
                formats={result.formats}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                downloadingId={downloadingId}
                downloadProgress={downloadProgress}
                onDownload={handleDownloadFormat}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Initial Empty State */}
      {!isExtracting && !result && !apiError && (
        <Card className="border-dashed">
          <CardContent className="py-6">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SparklesIcon />
                </EmptyMedia>
                <EmptyTitle>Siap Mengekstrak Media Sosial</EmptyTitle>
                <EmptyDescription>
                  Tempel tautan video, musik, atau foto dari Facebook,
                  Instagram, TikTok, atau X untuk mulai mengekstrak media.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePasteClipboard}
                >
                  <ClipboardPasteIcon data-icon="inline-start" />
                  Tempel dari Clipboard
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      )}

      {/* Recent Extractions History */}
      <DownloaderHistory
        history={history}
        onSelectUrl={(url) => {
          setUrlInput(url);
          void runExtraction(url);
        }}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}
