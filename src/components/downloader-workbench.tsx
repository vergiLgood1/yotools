"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  CheckIcon,
  ClipboardPasteIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FilmIcon,
  HistoryIcon,
  ImageIcon,
  Link2Icon,
  MusicIcon,
  PlayIcon,
  SparklesIcon,
  Trash2Icon,
  UserIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  ExtractedMedia,
  MediaFormat,
  MediaPlatform,
  MediaType,
} from "@/lib/extractors/types";
import { cn } from "@/lib/utils";

const SAMPLE_FACEBOOK_URL = "https://www.facebook.com/share/v/1AC6eT5A6u/";
const HISTORY_STORAGE_KEY = "yotools:recent-extractions:v1";

interface HistoryItem {
  url: string;
  title: string;
  platform: MediaPlatform;
  mediaKind: ExtractedMedia["mediaKind"];
  extractedAt: string;
}

const PLATFORM_LABELS: Record<MediaPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X / Twitter",
  youtube: "YouTube",
  direct: "Direct Media",
  web: "Web Media",
};

const MEDIA_KIND_LABELS: Record<ExtractedMedia["mediaKind"], string> = {
  video: "Video",
  audio: "Musik / Audio",
  photo: "Foto",
  mixed: "Video & Audio",
};

function formatDuration(seconds?: number): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function FormatTypeIcon({ type }: { type: MediaType }) {
  if (type === "video") return <FilmIcon />;
  if (type === "audio") return <MusicIcon />;
  return <ImageIcon />;
}

export function DownloaderWorkbench() {
  const [urlInput, setUrlInput] = React.useState(SAMPLE_FACEBOOK_URL);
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
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as HistoryItem[];
          if (Array.isArray(parsed)) {
            setHistory(parsed.slice(0, 6));
          }
        }
      } catch {
        // Ignore invalid localStorage state
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persistHistory = React.useCallback((item: ExtractedMedia) => {
    setHistory((prev) => {
      const next: HistoryItem[] = [
        {
          url: item.originalUrl,
          title: item.title,
          platform: item.platform,
          mediaKind: item.mediaKind,
          extractedAt: item.extractedAt,
        },
        ...prev.filter((entry) => entry.url !== item.originalUrl),
      ].slice(0, 6);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const runExtraction = React.useCallback(
    async (targetUrl: string) => {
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
        persistHistory(data);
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
    },
    [persistHistory]
  );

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

  const handleLoadSample = () => {
    setUrlInput(SAMPLE_FACEBOOK_URL);
    setValidationError(null);
    void runExtraction(SAMPLE_FACEBOOK_URL);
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

    const params = new URLSearchParams({
      url: format.url,
      filename: result.title || "yotools-media",
      ext: format.ext,
    });
    if (format.convertToMp3) {
      params.set("convert", "mp3");
    }

    const downloadEndpoint = `/api/download?${params.toString()}`;

    try {
      const res = await fetch(downloadEndpoint);
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errBody?.error || `Unduhan gagal (HTTP ${res.status}).`
        );
      }

      const contentLength = Number(res.headers.get("content-length") || "0");

      let blob: Blob;
      if (contentLength > 0 && res.body) {
        const reader = res.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            setDownloadProgress(
              Math.min(100, Math.round((received / contentLength) * 100))
            );
          }
        }
        blob = new Blob(chunks, {
          type:
            res.headers.get("content-type") ||
            format.mimeType ||
            "application/octet-stream",
        });
      } else {
        // No content-length → can't track progress; consume in one shot
        blob = await res.blob();
        setDownloadProgress(100);
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      const safeName = (result.title || "yotools-media")
        .replace(/[<>:"/\\|?*]+/g, "")
        .trim()
        .slice(0, 64);
      anchor.download = `${safeName || "yotools-media"}.${format.ext}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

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
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const videoFormats = React.useMemo(
    () => result?.formats.filter((f) => f.type === "video") ?? [],
    [result]
  );
  const audioFormats = React.useMemo(
    () => result?.formats.filter((f) => f.type === "audio") ?? [],
    [result]
  );
  const imageFormats = React.useMemo(
    () => result?.formats.filter((f) => f.type === "image") ?? [],
    [result]
  );

  const visibleFormats = React.useMemo(() => {
    if (!result) return [];
    if (activeTab === "video") return videoFormats;
    if (activeTab === "audio") return audioFormats;
    if (activeTab === "image") return imageFormats;
    return result.formats;
  }, [activeTab, audioFormats, imageFormats, result, videoFormats]);

  const primaryVideoFormat = videoFormats[0];
  const durationLabel = formatDuration(result?.durationSeconds);

  return (
    <div className="flex flex-col gap-8">
      {/* Command Deck Card */}
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Universal Extractor</Badge>
              <Badge variant="outline">Facebook</Badge>
              <Badge variant="outline">Instagram</Badge>
              <Badge variant="outline">TikTok</Badge>
              <Badge variant="outline">X / Twitter</Badge>
              <Badge variant="outline">Direct Media</Badge>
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
                    placeholder="https://www.facebook.com/share/v/1AC6eT5A6u/"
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
                    Mendukung link share Facebook (termasuk{" "}
                    <span className="font-mono text-xs">/share/v/</span> &{" "}
                    <span className="font-mono text-xs">/reel/</span>), foto,
                    dan audio.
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

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isExtracting}
                onClick={handleLoadSample}
              >
                <PlayIcon data-icon="inline-start" />
                Uji Sampel Facebook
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
          {/* Left: Preview & Metadata */}
          <Card className="lg:col-span-5 flex flex-col justify-between">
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
              <div className="relative overflow-hidden rounded-lg border bg-muted aspect-video flex items-center justify-center">
                {showVideoPreview && primaryVideoFormat ? (
                  <video
                    controls
                    autoPlay
                    playsInline
                    className="size-full object-contain bg-background"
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
                        className="absolute bottom-3 right-3 shadow-md"
                      >
                        <PlayIcon data-icon="inline-start" />
                        Putar Preview
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground p-6 text-center">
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

          {/* Right: Download Format Matrix */}
          <Card className="lg:col-span-7 flex flex-col">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">Format Tersedia</CardTitle>
                  <CardDescription>
                    Pilih kualitas video, ekstrak musik MP3/M4A, atau simpan
                    foto.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono">
                  {result.formats.length} Berkas
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col gap-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full justify-start overflow-x-auto">
                  <TabsTrigger value="all">
                    Semua ({result.formats.length})
                  </TabsTrigger>
                  <TabsTrigger value="video" disabled={videoFormats.length === 0}>
                    Video ({videoFormats.length})
                  </TabsTrigger>
                  <TabsTrigger value="audio" disabled={audioFormats.length === 0}>
                    Musik / Audio ({audioFormats.length})
                  </TabsTrigger>
                  <TabsTrigger value="image" disabled={imageFormats.length === 0}>
                    Foto ({imageFormats.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-3">
                  <div className="flex flex-col gap-2.5">
                    {visibleFormats.map((format, idx) => {
                      const isThisDownloading = downloadingId === format.id;
                      const isDisabled = downloadingId !== null;
                      return (
                        <div
                          key={format.id}
                          className={cn(
                            "flex flex-col gap-2.5 rounded-lg border p-3.5 transition-colors",
                            idx === 0 && activeTab === "all"
                              ? "border-primary/40 bg-accent/40"
                              : "bg-card hover:bg-muted/40"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-foreground">
                                <FormatTypeIcon type={format.type} />
                              </div>
                              <div className="flex flex-col gap-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-medium text-sm truncate">
                                    {format.label}
                                  </span>
                                  {idx === 0 && activeTab === "all" && (
                                    <Badge variant="default">Rekomendasi</Badge>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground font-mono">
                                  <span>{format.ext.toUpperCase()}</span>
                                  <span>·</span>
                                  <span>{format.quality}</span>
                                  {format.estimatedSizeLabel && (
                                    <>
                                      <span>·</span>
                                      <span>{format.estimatedSizeLabel}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <Button
                              type="button"
                              size="sm"
                              variant={
                                idx === 0 && activeTab === "all"
                                  ? "default"
                                  : "outline"
                              }
                              disabled={isDisabled}
                              onClick={() => handleDownloadFormat(format)}
                            >
                              {isThisDownloading ? (
                                <>
                                  <Spinner data-icon="inline-start" />
                                  {downloadProgress !== null && downloadProgress > 0
                                    ? `${downloadProgress}%`
                                    : format.convertToMp3
                                      ? "Mengonversi..."
                                      : "Mengunduh..."}
                                </>
                              ) : (
                                <>
                                  <DownloadIcon data-icon="inline-start" />
                                  Unduh
                                </>
                              )}
                            </Button>
                          </div>

                          {isThisDownloading && downloadProgress !== null && (
                            <Progress value={downloadProgress} className="h-1.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>
              </Tabs>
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
                  Instagram, TikTok, atau X — atau uji langsung dengan sampel
                  video Facebook di bawah ini.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" onClick={handleLoadSample}>
                  <PlayIcon data-icon="inline-start" />
                  Coba Sampel: facebook.com/share/v/1AC6eT5A6u/
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      )}

      {/* Recent Extractions History */}
      {history.length > 0 && (
        <div className="flex flex-col gap-3">
          <Separator />
          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <HistoryIcon className="size-4 text-muted-foreground" />
              <span>Riwayat Ekstraksi Terbaru</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearHistory}
            >
              <Trash2Icon data-icon="inline-start" />
              Hapus Riwayat
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((item) => (
              <Card
                key={item.url}
                className="cursor-pointer transition-colors hover:bg-muted/50"
                onClick={() => {
                  setUrlInput(item.url);
                  void runExtraction(item.url);
                }}
              >
                <CardHeader className="gap-1.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">
                      {PLATFORM_LABELS[item.platform]}
                    </Badge>
                    <Badge variant="secondary">
                      {MEDIA_KIND_LABELS[item.mediaKind]}
                    </Badge>
                  </div>
                  <CardTitle className="truncate text-sm">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="truncate font-mono text-xs">
                    {item.url}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
