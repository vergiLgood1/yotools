import { describe, expect, it } from "bun:test";
import {
  buildOptimizedFilename,
  calculateScaledDimensions,
} from "../image-optimizer";

describe("Image Optimizer helpers", () => {
  it("scales dimensions proportionally within maxDimension", () => {
    expect(calculateScaledDimensions(4000, 2000, 1280)).toEqual({
      width: 1280,
      height: 640,
    });
    expect(calculateScaledDimensions(800, 600, 1280)).toEqual({
      width: 800,
      height: 600,
    });
    expect(calculateScaledDimensions(1920, 1080, 0)).toEqual({
      width: 1920,
      height: 1080,
    });
  });

  it("builds output filenames with target extension", () => {
    expect(buildOptimizedFilename("photo.png", "image/webp")).toBe(
      "photo-optimized.webp"
    );
    expect(buildOptimizedFilename("banner.jpeg", "image/jpeg")).toBe(
      "banner-optimized.jpg"
    );
  });
});
