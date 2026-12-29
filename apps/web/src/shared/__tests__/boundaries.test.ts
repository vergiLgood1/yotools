import { describe, expect, it } from "bun:test";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dir, "../../../../..");

function scanFiles(pattern: string, exclude?: (relativePath: string) => boolean): string[] {
  const glob = new Bun.Glob(pattern);
  const files: string[] = [];
  for (const relativePath of glob.scanSync({ cwd: repoRoot })) {
    if (exclude?.(relativePath)) continue;
    files.push(relativePath);
  }
  return files.sort();
}

async function readFiles(files: string[]): Promise<Array<{ path: string; content: string }>> {
  return Promise.all(
    files.map(async (filePath) => ({
      path: filePath,
      content: await Bun.file(path.join(repoRoot, filePath)).text(),
    }))
  );
}

describe("workspace package boundaries", () => {
  it("keeps server-only dependencies out of client code", async () => {
    const files = await readFiles(
      scanFiles("apps/web/src/**/*.{ts,tsx}", (filePath) =>
        filePath.endsWith("/shared/__tests__/boundaries.test.ts") ||
        filePath.startsWith("apps/web/src/server/")
      )
    );
    const forbiddenImports = /@yotools\/extractors|@upstash\/redis/;
    const fromRegex = new RegExp(
      `from\\s+["'](?:${forbiddenImports.source})["']`
    );
    const dynamicImportRegex = new RegExp(
      `import\\(\\s*["'](?:${forbiddenImports.source})["']\\s*\\)`
    );
    const offenders = files.filter(
      ({ content }) =>
        fromRegex.test(content) || dynamicImportRegex.test(content)
    );
    expect(offenders).toEqual([]);
  });

  it("keeps packages/shared free of UI and runtime-specific dependencies", async () => {
    const files = await readFiles(scanFiles("packages/shared/src/**/*.ts"));
    const forbidden =
      /from\s+["']node:|from\s+["']react["']|from\s+["']lucide-react["']|\bBun\./;
    const offenders = files.filter(({ content }) => forbidden.test(content));
    expect(offenders).toEqual([]);
  });

  it("keeps PDF code out of server API routes", async () => {
    const files = await readFiles([
      ...scanFiles("apps/web/src/server/**/*.ts"),
      ...scanFiles("apps/web/src/app/**/route.ts"),
    ]);
    const offenders = files.filter(({ content }) =>
      /from\s+["']@yotools\/pdf["']/.test(content) ||
      /import\(\s*["']@yotools\/pdf["']\s*\)/.test(content)
    );
    expect(offenders).toEqual([]);
  });
});
