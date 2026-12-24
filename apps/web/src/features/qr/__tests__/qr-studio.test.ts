import { describe, expect, it } from "bun:test";
import {
  buildUrlWithUtm,
  buildWhatsappUrl,
  buildWifiPayload,
  normalizeWhatsappNumber,
} from "../lib/qr-studio";

describe("QR & Link Studio helpers", () => {
  it("appends non-empty UTM parameters to URLs", () => {
    const out = buildUrlWithUtm("https://yotools.app/tools", {
      source: "instagram",
      medium: "qr",
      campaign: "launch",
      term: "",
    });
    expect(out).toBe(
      "https://yotools.app/tools?utm_source=instagram&utm_medium=qr&utm_campaign=launch"
    );
  });

  it("builds escaped Wi-Fi QR payloads", () => {
    expect(
      buildWifiPayload({
        ssid: "Cafe;Guest",
        password: "pass:123",
        encryption: "WPA",
      })
    ).toBe("WIFI:T:WPA;S:Cafe\\;Guest;P:pass\\:123;;");

    expect(
      buildWifiPayload({
        ssid: "OpenNet",
        encryption: "nopass",
      })
    ).toBe("WIFI:T:nopass;S:OpenNet;P:;;");
  });

  it("normalizes Indonesian WhatsApp numbers and encodes messages", () => {
    expect(normalizeWhatsappNumber("0812-3456-7890")).toBe("6281234567890");
    expect(buildWhatsappUrl("081234567890", "Halo YoTools!")).toBe(
      "https://wa.me/6281234567890?text=Halo%20YoTools!"
    );
  });
});
