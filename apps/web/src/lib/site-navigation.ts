export interface NavLinkItem {
  href: string;
  label: string;
  footerLabel?: string;
}

export const SITE_NAV_LINKS: NavLinkItem[] = [
  { href: "/#tentang", label: "Tentang" },
  { href: "/tools", label: "Katalog", footerLabel: "Katalog Tools" },
  { href: "/analytics", label: "Analitik", footerLabel: "Analytics Showcase" },
  { href: "/#kategori", label: "Kategori" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/#faq", label: "FAQ" },
];
