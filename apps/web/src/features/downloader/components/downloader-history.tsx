import { HistoryIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import {
  type HistoryItem,
  MEDIA_KIND_LABELS,
  PLATFORM_LABELS,
} from "../lib/downloader-client";

interface DownloaderHistoryProps {
  history: HistoryItem[];
  onSelectUrl: (url: string) => void;
  onClearHistory: () => void;
}

export function DownloaderHistory({
  history,
  onSelectUrl,
  onClearHistory,
}: DownloaderHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <Separator />
      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <HistoryIcon className="size-4 text-muted-foreground" />
          <span>Riwayat Ekstraksi Terbaru</span>
        </div>
        <Button type="button" variant="ghost" size="xs" onClick={onClearHistory}>
          <Trash2Icon data-icon="inline-start" />
          Hapus Riwayat
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {history.map((item) => (
          <Card
            key={item.url}
            className="cursor-pointer transition-colors hover:bg-muted/50"
            onClick={() => onSelectUrl(item.url)}
          >
            <CardHeader className="gap-1.5 py-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline">{PLATFORM_LABELS[item.platform]}</Badge>
                <Badge variant="secondary">
                  {MEDIA_KIND_LABELS[item.mediaKind]}
                </Badge>
              </div>
              <CardTitle className="truncate text-sm">{item.title}</CardTitle>
              <CardDescription className="truncate font-mono text-xs">
                {item.url}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
