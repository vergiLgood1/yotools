"use client";

import * as React from "react";
import QRCode from "qrcode";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  Link2Icon,
  MessageCircleIcon,
  QrCodeIcon,
  WifiIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Textarea } from "@/shared/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildUrlWithUtm,
  buildWhatsappUrl,
  buildWifiPayload,
  type WifiEncryption,
} from "../lib/qr-studio";

type QrMode = "url" | "wifi" | "whatsapp";
type QrEcLevel = "L" | "M" | "Q" | "H";

const COLOR_PRESETS = [
  { id: "espresso", label: "Espresso", fg: "#431505", bg: "#fffcf5" },
  { id: "classic", label: "Klasik", fg: "#202020", bg: "#ffffff" },
  { id: "amber", label: "Warm Gold", fg: "#202020", bg: "#fff4d6" },
  { id: "midnight", label: "Gelap", fg: "#fffcf5", bg: "#1c1916" },
] as const;

export function QrStudioWorkbench() {
  const [mode, setMode] = React.useState<QrMode>("url");

  // URL + UTM state
  const [rawUrl, setRawUrl] = React.useState("https://yotools.app");
  const [utmSource, setUtmSource] = React.useState("");
  const [utmMedium, setUtmMedium] = React.useState("");
  const [utmCampaign, setUtmCampaign] = React.useState("");

  // Wi-Fi state
  const [wifiSsid, setWifiSsid] = React.useState("");
  const [wifiPassword, setWifiPassword] = React.useState("");
  const [wifiEncryption, setWifiEncryption] =
    React.useState<WifiEncryption>("WPA");

  // WhatsApp state
  const [waPhone, setWaPhone] = React.useState("");
  const [waMessage, setWaMessage] = React.useState(
    "Halo, saya ingin bertanya tentang..."
  );

  // Appearance state
  const [fgColor, setFgColor] = React.useState("#431505");
  const [bgColor, setBgColor] = React.useState("#fffcf5");
  const [ecLevel, setEcLevel] = React.useState<QrEcLevel>("M");
  const [exportSize, setExportSize] = React.useState<"512" | "1024">("512");

  // Generated output
  const [previewDataUrl, setPreviewDataUrl] = React.useState<string>("");
  const [svgMarkup, setSvgMarkup] = React.useState<string>("");
  const [copiedPayload, setCopiedPayload] = React.useState(false);

  const payload = React.useMemo(() => {
    if (mode === "url") {
      return buildUrlWithUtm(rawUrl, {
        source: utmSource,
        medium: utmMedium,
        campaign: utmCampaign,
      });
    }
    if (mode === "wifi") {
      return buildWifiPayload({
        ssid: wifiSsid,
        password: wifiPassword,
        encryption: wifiEncryption,
      });
    }
    return buildWhatsappUrl(waPhone, waMessage);
  }, [
    mode,
    rawUrl,
    utmSource,
    utmMedium,
    utmCampaign,
    wifiSsid,
    wifiPassword,
    wifiEncryption,
    waPhone,
    waMessage,
  ]);

  React.useEffect(() => {
    let active = true;
    if (!payload) {
      return;
    }

    async function renderQr() {
      try {
        const size = Number(exportSize);
        const [pngUrl, svg] = await Promise.all([
          QRCode.toDataURL(payload, {
            width: size,
            margin: 2,
            errorCorrectionLevel: ecLevel,
            color: { dark: fgColor, light: bgColor },
          }),
          QRCode.toString(payload, {
            type: "svg",
            margin: 2,
            errorCorrectionLevel: ecLevel,
            color: { dark: fgColor, light: bgColor },
          }),
        ]);
        if (active) {
          setPreviewDataUrl(pngUrl);
          setSvgMarkup(svg);
        }
      } catch {
        if (active) {
          setPreviewDataUrl("");
          setSvgMarkup("");
        }
      }
    }

    renderQr();
    return () => {
      active = false;
    };
  }, [payload, fgColor, bgColor, ecLevel, exportSize]);

  const effectivePreviewDataUrl = payload ? previewDataUrl : "";
  const effectiveSvgMarkup = payload ? svgMarkup : "";

  const handleCopyPayload = async () => {
    if (!payload) return;
    await navigator.clipboard.writeText(payload);
    setCopiedPayload(true);
    recordToolUsage({ toolId: "qr-link-studio", feature: `qr:${mode}` });
    toast.success("Tautan / payload berhasil disalin.");
    setTimeout(() => setCopiedPayload(false), 1800);
  };

  const handleDownloadPng = () => {
    if (!effectivePreviewDataUrl) return;
    const link = document.createElement("a");
    link.href = effectivePreviewDataUrl;
    link.download = `yotools-qr-${mode}-${exportSize}px.png`;
    link.click();
    recordToolUsage({ toolId: "qr-link-studio", feature: `qr:${mode}` });
    toast.success("QR PNG berhasil diunduh.");
  };

  const handleDownloadSvg = () => {
    if (!effectiveSvgMarkup) return;
    const blob = new Blob([effectiveSvgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `yotools-qr-${mode}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    recordToolUsage({ toolId: "qr-link-studio", feature: `qr:${mode}` });
    toast.success("QR SVG berhasil diunduh.");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Builder Form */}
      <Card className="rounded-3xl shadow-xs lg:col-span-7">
        <CardHeader>
          <CardTitle className="text-lg">Konfigurasi QR &amp; Tautan</CardTitle>
          <CardDescription>
            Semua QR code dibuat 100% di browser tanpa mengirim data ke server.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Tabs
            value={mode}
            onValueChange={(val) => setMode(val as QrMode)}
            className="flex flex-col gap-5"
          >
            <TabsList className="grid w-full grid-cols-3 bg-muted/70 p-1">
              <TabsTrigger value="url" className="gap-1.5 rounded-lg">
                <Link2Icon aria-hidden="true" className="size-3.5" />
                URL &amp; UTM
              </TabsTrigger>
              <TabsTrigger value="wifi" className="gap-1.5 rounded-lg">
                <WifiIcon aria-hidden="true" className="size-3.5" />
                Wi-Fi
              </TabsTrigger>
              <TabsTrigger value="whatsapp" className="gap-1.5 rounded-lg">
                <MessageCircleIcon aria-hidden="true" className="size-3.5" />
                WhatsApp
              </TabsTrigger>
            </TabsList>

            <TabsContent value="url" className="mt-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="qr-url-input">URL Tujuan atau Teks</Label>
                <Input
                  id="qr-url-input"
                  value={rawUrl}
                  onChange={(e) => setRawUrl(e.target.value)}
                  placeholder="https://contoh.com/promo"
                  className="rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="utm-source" className="text-xs text-muted-foreground">
                    utm_source (opsional)
                  </Label>
                  <Input
                    id="utm-source"
                    value={utmSource}
                    onChange={(e) => setUtmSource(e.target.value)}
                    placeholder="instagram"
                    className="rounded-xl text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="utm-medium" className="text-xs text-muted-foreground">
                    utm_medium (opsional)
                  </Label>
                  <Input
                    id="utm-medium"
                    value={utmMedium}
                    onChange={(e) => setUtmMedium(e.target.value)}
                    placeholder="qr_poster"
                    className="rounded-xl text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="utm-campaign" className="text-xs text-muted-foreground">
                    utm_campaign (opsional)
                  </Label>
                  <Input
                    id="utm-campaign"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                    placeholder="ramadan_sale"
                    className="rounded-xl text-sm"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="wifi" className="mt-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="wifi-ssid">Nama Jaringan (SSID)</Label>
                <Input
                  id="wifi-ssid"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="YoTools-Guest"
                  className="rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Keamanan</Label>
                  <ToggleGroup
                    value={[wifiEncryption]}
                    onValueChange={(vals) => {
                      const next = vals[0] as WifiEncryption | undefined;
                      if (next) setWifiEncryption(next);
                    }}
                    variant="outline"
                    size="sm"
                    className="justify-start"
                  >
                    <ToggleGroupItem value="WPA">WPA/WPA2</ToggleGroupItem>
                    <ToggleGroupItem value="WEP">WEP</ToggleGroupItem>
                    <ToggleGroupItem value="nopass">Terbuka</ToggleGroupItem>
                  </ToggleGroup>
                </div>

                {wifiEncryption !== "nopass" && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="wifi-pass">Kata Sandi Wi-Fi</Label>
                    <Input
                      id="wifi-pass"
                      type="text"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="Masukkan sandi..."
                      className="rounded-xl"
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="whatsapp" className="mt-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="wa-phone">Nomor WhatsApp</Label>
                <Input
                  id="wa-phone"
                  type="tel"
                  inputMode="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="081234567890 atau 6281234567890"
                  className="rounded-xl"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="wa-msg">Pesan Pembuka Otomatis (opsional)</Label>
                <Textarea
                  id="wa-msg"
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Halo, saya ingin bertanya tentang..."
                  className="rounded-xl"
                />
              </div>
            </TabsContent>
          </Tabs>

          <Separator />

          {/* Style & Export Settings */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">Palet Warna QR</span>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    size="xs"
                    variant={
                      fgColor === preset.fg && bgColor === preset.bg
                        ? "default"
                        : "outline"
                    }
                    className="rounded-lg"
                    onClick={() => {
                      setFgColor(preset.fg);
                      setBgColor(preset.bg);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qr-fg-color" className="text-xs text-muted-foreground">
                  Warna Modul
                </Label>
                <div className="flex items-center gap-2 rounded-xl border border-input bg-background px-2.5 py-1.5">
                  <input
                    id="qr-fg-color"
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs uppercase">{fgColor}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qr-bg-color" className="text-xs text-muted-foreground">
                  Latar Belakang
                </Label>
                <div className="flex items-center gap-2 rounded-xl border border-input bg-background px-2.5 py-1.5">
                  <input
                    id="qr-bg-color"
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs uppercase">{bgColor}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-muted-foreground">
                  Koreksi Error
                </Label>
                <ToggleGroup
                  value={[ecLevel]}
                  onValueChange={(vals) => {
                    const next = vals[0] as QrEcLevel | undefined;
                    if (next) setEcLevel(next);
                  }}
                  variant="outline"
                  size="sm"
                >
                  {(["L", "M", "Q", "H"] as const).map((lvl) => (
                    <ToggleGroupItem key={lvl} value={lvl}>
                      {lvl}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-muted-foreground">
                  Ukuran PNG
                </Label>
                <ToggleGroup
                  value={[exportSize]}
                  onValueChange={(vals) => {
                    const next = vals[0] as "512" | "1024" | undefined;
                    if (next) setExportSize(next);
                  }}
                  variant="outline"
                  size="sm"
                >
                  <ToggleGroupItem value="512">512px</ToggleGroupItem>
                  <ToggleGroupItem value="1024">1024px</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Right: Live Preview & Export */}
      <Card className="rounded-3xl shadow-xs lg:col-span-5">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Pratinjau &amp; Ekspor</CardTitle>
            <CardDescription>Siap cetak dalam PNG &amp; vektor SVG.</CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono text-[11px]">
            100% Browser
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {effectivePreviewDataUrl ? (
            <div className="flex flex-col items-center gap-4">
              <div
                className="flex aspect-square w-full max-w-[260px] items-center justify-center rounded-2xl border border-border/80 p-4 shadow-xs"
                style={{ backgroundColor: bgColor }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={effectivePreviewDataUrl}
                  alt="Pratinjau QR Code"
                  className="size-full rounded-lg object-contain"
                />
              </div>

              <div className="flex w-full items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
                <code className="flex-1 truncate font-mono text-xs text-muted-foreground">
                  {payload}
                </code>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Salin payload QR"
                  onClick={handleCopyPayload}
                >
                  {copiedPayload ? (
                    <CheckIcon className="size-3.5 text-emerald-600" />
                  ) : (
                    <CopyIcon className="size-3.5" />
                  )}
                </Button>
                {payload.startsWith("https://") && (
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    render={
                      <a
                        href={payload}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Buka tautan hasil di tab baru"
                      />
                    }
                    nativeButton={false}
                  >
                    <ExternalLinkIcon className="size-3.5" />
                  </Button>
                )}
              </div>

              <div className="grid w-full grid-cols-2 gap-3">
                <Button
                  type="button"
                  className="rounded-xl"
                  onClick={handleDownloadPng}
                >
                  <DownloadIcon data-icon="inline-start" />
                  Unduh PNG
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl"
                  onClick={handleDownloadSvg}
                >
                  <DownloadIcon data-icon="inline-start" />
                  Unduh SVG
                </Button>
              </div>
            </div>
          ) : (
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <QrCodeIcon />
                </EmptyMedia>
                <EmptyTitle>Belum ada data QR</EmptyTitle>
                <EmptyDescription>
                  Lengkapi kolom di sebelah kiri untuk melihat pratinjau QR code.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
