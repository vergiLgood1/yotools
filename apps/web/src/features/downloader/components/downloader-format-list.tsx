import {
  DownloadIcon,
  FilmIcon,
  ImageIcon,
  MusicIcon,
} from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { Spinner } from "@/shared/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import type { MediaFormat, MediaType } from "@yotools/contracts";
import { cn } from "@/shared/lib/utils";

function FormatTypeIcon({ type }: { type: MediaType }) {
  if (type === "video") return <FilmIcon />;
  if (type === "audio") return <MusicIcon />;
  return <ImageIcon />;
}

interface DownloaderFormatListProps {
  formats: MediaFormat[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  downloadingId: string | null;
  downloadProgress: number | null;
  onDownload: (format: MediaFormat) => void;
}

export function DownloaderFormatList({
  formats,
  activeTab,
  onTabChange,
  downloadingId,
  downloadProgress,
  onDownload,
}: DownloaderFormatListProps) {
  const videoCount = formats.filter((f) => f.type === "video").length;
  const audioCount = formats.filter((f) => f.type === "audio").length;
  const imageCount = formats.filter((f) => f.type === "image").length;

  const filteredFormats =
    activeTab === "all"
      ? formats
      : formats.filter((f) => f.type === activeTab);

  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="all">Semua ({formats.length})</TabsTrigger>
        {videoCount > 0 && (
          <TabsTrigger value="video">Video ({videoCount})</TabsTrigger>
        )}
        {audioCount > 0 && (
          <TabsTrigger value="audio">Musik / Audio ({audioCount})</TabsTrigger>
        )}
        {imageCount > 0 && (
          <TabsTrigger value="image">Foto ({imageCount})</TabsTrigger>
        )}
      </TabsList>

      <TabsContent value={activeTab} className="pt-3">
        <div className="flex flex-col gap-2.5">
          {filteredFormats.map((format, idx) => {
            const isThisDownloading = downloadingId === format.id;
            const isDisabled = Boolean(downloadingId);

            return (
              <div
                key={format.id}
                className={cn(
                  "flex flex-col gap-2 rounded-xl border p-3.5 transition-colors",
                  isThisDownloading
                    ? "border-primary/50 bg-accent/40"
                    : "hover:bg-muted/40"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground [&>svg]:size-4">
                      <FormatTypeIcon type={format.type} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-medium truncate">
                          {format.label}
                        </span>
                        {idx === 0 && activeTab === "all" && (
                          <Badge variant="default">Rekomendasi</Badge>
                        )}
                        {format.convertToMp3 && (
                          <Badge variant="secondary">FFmpeg</Badge>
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
                      idx === 0 && activeTab === "all" ? "default" : "outline"
                    }
                    disabled={isDisabled}
                    onClick={() => onDownload(format)}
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
  );
}
