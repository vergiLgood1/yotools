import {
  Code2Icon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  type LucideIcon,
  PaletteIcon,
  QrCodeIcon,
} from "lucide-react";
import {
  TOOLS_CATALOG as BASE_TOOLS_CATALOG,
  type ToolCatalogItem,
} from "@yotools/shared";

export type {
  ToolCategoryId,
  ToolCatalogItem,
  ToolStatus,
} from "@yotools/shared";
export { TOOL_CATEGORIES } from "@yotools/shared";

export interface ToolItem extends ToolCatalogItem {
  icon: LucideIcon;
}

const TOOL_ICONS: Record<string, LucideIcon> = {
  "media-downloader": DownloadIcon,
  "image-optimizer": ImageIcon,
  "pdf-toolkit": FileTextIcon,
  "qr-link-studio": QrCodeIcon,
  "text-json-formatter": Code2Icon,
  "color-unit-converter": PaletteIcon,
};

export const TOOLS_CATALOG: ToolItem[] = BASE_TOOLS_CATALOG.map((tool) => ({
  ...tool,
  icon: TOOL_ICONS[tool.id],
}));
