"use client";

import * as React from "react";
import {
  ArrowLeftRightIcon,
  CheckIcon,
  CopyIcon,
  PaletteIcon,
  RulerIcon,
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
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Separator } from "@/shared/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  convertFromPx,
  type CssUnit,
  getContrastRatio,
  getWcagCompliance,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
  rgbToOklch,
  toPxFromUnit,
} from "../lib/color-unit-tools";

const BRAND_PRESETS = [
  { label: "Warm Cream", hex: "#fffcf5" },
  { label: "Brand Yellow", hex: "#ffdb73" },
  { label: "Espresso", hex: "#431505" },
  { label: "Charcoal", hex: "#202020" },
  { label: "Soft Gold", hex: "#fff4d6" },
] as const;

const UNIT_OPTIONS: Array<{ id: CssUnit; label: string; suffix: string }> = [
  { id: "px", label: "PX", suffix: "px" },
  { id: "rem", label: "REM", suffix: "rem" },
  { id: "em", label: "EM", suffix: "em" },
  { id: "pt", label: "PT", suffix: "pt" },
  { id: "vw", label: "VW", suffix: "vw" },
  { id: "vh", label: "VH", suffix: "vh" },
  { id: "percent", label: "%", suffix: "%" },
];

const TAILWIND_SCALE = [
  { token: "1", rem: "0.25rem", px: "4px" },
  { token: "2", rem: "0.5rem", px: "8px" },
  { token: "3", rem: "0.75rem", px: "12px" },
  { token: "4", rem: "1rem", px: "16px" },
  { token: "6", rem: "1.5rem", px: "24px" },
  { token: "8", rem: "2rem", px: "32px" },
  { token: "12", rem: "3rem", px: "48px" },
  { token: "16", rem: "4rem", px: "64px" },
];

export function ColorUnitWorkbench() {
  const [activeTab, setActiveTab] = React.useState("color");

  // Color state
  const [fgHexInput, setFgHexInput] = React.useState("#431505");
  const [bgHexInput, setBgHexInput] = React.useState("#fffcf5");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Unit converter state
  const [unitInput, setUnitInput] = React.useState("16");
  const [unitType, setUnitType] = React.useState<CssUnit>("px");
  const [rootFontSize, setRootFontSize] = React.useState("16");
  const [viewportWidth, setViewportWidth] = React.useState("1440");
  const [viewportHeight, setViewportHeight] = React.useState("900");

  const fgRgb = React.useMemo(
    () => parseHexColor(fgHexInput) ?? { r: 67, g: 21, b: 5 },
    [fgHexInput]
  );
  const bgRgb = React.useMemo(
    () => parseHexColor(bgHexInput) ?? { r: 255, g: 252, b: 245 },
    [bgHexInput]
  );

  const normalizedFgHex = rgbToHex(fgRgb);
  const normalizedBgHex = rgbToHex(bgRgb);
  const hsl = React.useMemo(() => rgbToHsl(fgRgb), [fgRgb]);
  const oklch = React.useMemo(() => rgbToOklch(fgRgb), [fgRgb]);

  const colorFormats = React.useMemo(
    () => [
      { id: "hex", label: "HEX", value: normalizedFgHex },
      { id: "rgb", label: "RGB", value: `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})` },
      { id: "hsl", label: "HSL", value: `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)` },
      {
        id: "oklch",
        label: "OKLCH",
        value: `oklch(${oklch.l} ${oklch.c} ${oklch.h})`,
      },
    ],
    [fgRgb.b, fgRgb.g, fgRgb.r, hsl.h, hsl.l, hsl.s, normalizedFgHex, oklch.c, oklch.h, oklch.l]
  );

  const contrastRatio = React.useMemo(
    () => getContrastRatio(fgRgb, bgRgb),
    [bgRgb, fgRgb]
  );
  const wcag = React.useMemo(
    () => getWcagCompliance(contrastRatio),
    [contrastRatio]
  );

  const unitResults = React.useMemo(() => {
    const numeric = Number.parseFloat(unitInput);
    const ctx = {
      rootFontSize: Number.parseFloat(rootFontSize) || 16,
      viewportWidth: Number.parseFloat(viewportWidth) || 1440,
      viewportHeight: Number.parseFloat(viewportHeight) || 900,
    };
    const px = toPxFromUnit(Number.isFinite(numeric) ? numeric : 0, unitType, ctx);
    return convertFromPx(px, ctx);
  }, [rootFontSize, unitInput, unitType, viewportHeight, viewportWidth]);

  const handleCopy = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(id);
    recordToolUsage({
      toolId: "color-unit-converter",
      feature: `color:${activeTab}`,
    });
    toast.success(`Disalin: ${value}`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <Card className="rounded-3xl shadow-xs">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Konverter Warna &amp; Satuan CSS</CardTitle>
          <CardDescription>
            Konversi presisi HEX, RGB, HSL, OKLCH, cek kontras WCAG 2.2, serta
            kalkulator PX/REM/VW.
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
          <TabsList className="grid w-full max-w-sm grid-cols-2 bg-muted/70 p-1">
            <TabsTrigger value="color" className="gap-1.5 rounded-lg">
              <PaletteIcon aria-hidden="true" className="size-3.5" />
              Warna &amp; WCAG
            </TabsTrigger>
            <TabsTrigger value="units" className="gap-1.5 rounded-lg">
              <RulerIcon aria-hidden="true" className="size-3.5" />
              Satuan CSS
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Color & Contrast */}
          <TabsContent value="color" className="mt-0 flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="fg-hex-input">Warna Utama (Foreground)</Label>
                  <div className="flex items-center gap-2">
                    <input
                      aria-label="Pilih warna utama"
                      type="color"
                      value={normalizedFgHex}
                      onChange={(e) => setFgHexInput(e.target.value)}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1"
                    />
                    <Input
                      id="fg-hex-input"
                      value={fgHexInput}
                      onChange={(e) => setFgHexInput(e.target.value)}
                      placeholder="#431505"
                      className="rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {BRAND_PRESETS.map((preset) => (
                    <Button
                      key={preset.hex}
                      type="button"
                      size="xs"
                      variant="outline"
                      className="gap-1.5 rounded-lg"
                      onClick={() => setFgHexInput(preset.hex)}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full border border-border"
                        style={{ backgroundColor: preset.hex }}
                      />
                      {preset.label}
                    </Button>
                  ))}
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {colorFormats.map((fmt) => (
                    <div
                      key={fmt.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-border/80 bg-muted/30 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {fmt.label}
                        </p>
                        <p className="truncate font-mono text-xs font-medium">
                          {fmt.value}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Salin format ${fmt.label}`}
                        onClick={() => handleCopy(fmt.id, fmt.value)}
                      >
                        {copiedKey === fmt.id ? (
                          <CheckIcon className="size-3.5 text-emerald-600" />
                        ) : (
                          <CopyIcon className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contrast Checker */}
              <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-muted/20 p-5 lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold">
                      Pemeriksa Kontras WCAG 2.2
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Uji keterbacaan teks terhadap warna latar.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="rounded-lg"
                    onClick={() => {
                      setFgHexInput(normalizedBgHex);
                      setBgHexInput(normalizedFgHex);
                    }}
                  >
                    <ArrowLeftRightIcon data-icon="inline-start" />
                    Tukar
                  </Button>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="bg-hex-input">Warna Latar (Background)</Label>
                  <div className="flex items-center gap-2">
                    <input
                      aria-label="Pilih warna latar"
                      type="color"
                      value={normalizedBgHex}
                      onChange={(e) => setBgHexInput(e.target.value)}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1"
                    />
                    <Input
                      id="bg-hex-input"
                      value={bgHexInput}
                      onChange={(e) => setBgHexInput(e.target.value)}
                      placeholder="#fffcf5"
                      className="rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div
                  className="flex flex-col gap-1.5 rounded-2xl border border-border/70 p-5"
                  style={{
                    backgroundColor: normalizedBgHex,
                    color: normalizedFgHex,
                  }}
                >
                  <span className="font-mono text-xs uppercase tracking-wider opacity-80">
                    Rasio Kontras {contrastRatio}:1
                  </span>
                  <p className="text-xl font-semibold tracking-tight">
                    Contoh Judul &amp; Teks Antarmuka
                  </p>
                  <p className="text-sm">
                    Teks paragraf berukuran normal 16px untuk menguji kenyamanan
                    baca di atas latar belakang pilihan Anda.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "AA Normal (4.5:1)", pass: wcag.aaNormal },
                    { label: "AA Besar (3.0:1)", pass: wcag.aaLarge },
                    { label: "AAA Normal (7.0:1)", pass: wcag.aaaNormal },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col items-center gap-1 rounded-xl border border-border/70 bg-card p-2.5"
                    >
                      <span className="text-[11px] text-muted-foreground">
                        {item.label}
                      </span>
                      <Badge
                        variant={item.pass ? "secondary" : "outline"}
                        className={
                          item.pass
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-destructive"
                        }
                      >
                        {item.pass ? "Lulus" : "Gagal"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: CSS Unit Converter */}
          <TabsContent value="units" className="mt-0 flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="flex flex-col gap-2 md:col-span-4">
                <Label htmlFor="unit-value-input">Nilai Masukan</Label>
                <Input
                  id="unit-value-input"
                  type="number"
                  step="any"
                  value={unitInput}
                  onChange={(e) => setUnitInput(e.target.value)}
                  className="rounded-xl font-mono"
                />
              </div>

              <div className="flex flex-col gap-2 md:col-span-8">
                <Label>Satuan Sumber</Label>
                <ToggleGroup
                  value={[unitType]}
                  onValueChange={(vals) => {
                    const next = vals[0] as CssUnit | undefined;
                    if (next) setUnitType(next);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-wrap justify-start"
                >
                  {UNIT_OPTIONS.map((opt) => (
                    <ToggleGroupItem key={opt.id} value={opt.id}>
                      {opt.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="root-font-size" className="text-xs text-muted-foreground">
                  Root Font Size (px)
                </Label>
                <Input
                  id="root-font-size"
                  type="number"
                  min={1}
                  value={rootFontSize}
                  onChange={(e) => setRootFontSize(e.target.value)}
                  className="rounded-xl font-mono text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="viewport-width" className="text-xs text-muted-foreground">
                  Lebar Viewport (px)
                </Label>
                <Input
                  id="viewport-width"
                  type="number"
                  min={1}
                  value={viewportWidth}
                  onChange={(e) => setViewportWidth(e.target.value)}
                  className="rounded-xl font-mono text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="viewport-height" className="text-xs text-muted-foreground">
                  Tinggi Viewport (px)
                </Label>
                <Input
                  id="viewport-height"
                  type="number"
                  min={1}
                  value={viewportHeight}
                  onChange={(e) => setViewportHeight(e.target.value)}
                  className="rounded-xl font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {UNIT_OPTIONS.map((opt) => {
                const formatted = `${unitResults[opt.id]}${opt.suffix}`;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleCopy(`unit-${opt.id}`, formatted)}
                    className="flex flex-col items-start gap-1 rounded-2xl border border-border/80 bg-muted/30 p-3.5 text-left transition-colors hover:bg-secondary/60"
                  >
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {opt.label}
                    </span>
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {formatted}
                    </span>
                  </button>
                );
              })}
            </div>

            <Separator />

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Referensi Cepat Skala Tailwind ( klik untuk salin rem )
              </span>
              <div className="flex flex-wrap gap-2">
                {TAILWIND_SCALE.map((item) => (
                  <Button
                    key={item.token}
                    type="button"
                    size="xs"
                    variant="outline"
                    className="rounded-lg font-mono text-xs"
                    onClick={() => handleCopy(`tw-${item.token}`, item.rem)}
                  >
                    {item.token} · {item.rem} ({item.px})
                  </Button>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
