export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface WifiConfig {
  ssid: string;
  password?: string;
  encryption: WifiEncryption;
  hidden?: boolean;
}

export function buildUrlWithUtm(rawUrl: string, utm: UtmParams): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    const entries: Array<[string, string | undefined]> = [
      ["utm_source", utm.source],
      ["utm_medium", utm.medium],
      ["utm_campaign", utm.campaign],
      ["utm_term", utm.term],
      ["utm_content", utm.content],
    ];

    for (const [key, value] of entries) {
      const clean = value?.trim();
      if (clean) {
        parsed.searchParams.set(key, clean);
      }
    }
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildWifiPayload(config: WifiConfig): string {
  const ssid = config.ssid.trim();
  if (!ssid) return "";

  const encryption = config.encryption;
  const escapedSsid = escapeWifiField(ssid);
  const escapedPass =
    encryption === "nopass" ? "" : escapeWifiField(config.password ?? "");
  const hiddenFlag = config.hidden ? "H:true;" : "";

  return `WIFI:T:${encryption};S:${escapedSsid};P:${escapedPass};${hiddenFlag};`;
}

export function normalizeWhatsappNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsappUrl(rawPhone: string, message?: string): string {
  const phone = normalizeWhatsappNumber(rawPhone);
  if (!phone) return "";

  const cleanMessage = message?.trim();
  if (!cleanMessage) {
    return `https://wa.me/${phone}`;
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(cleanMessage)}`;
}
