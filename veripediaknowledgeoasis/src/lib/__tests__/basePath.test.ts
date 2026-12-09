import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BASE_PATH } from "@/basePath";

describe("BASE_PATH", () => {
  it("is a single leading-slash segment with no trailing slash", () => {
    expect(BASE_PATH).toMatch(/^\/[a-z0-9-]+$/);
  });

  it("matches the paths hardcoded in public/.htaccess", () => {
    const htaccess = readFileSync(new URL("../../../public/.htaccess", import.meta.url), "utf8");
    expect(htaccess).toContain(`RewriteBase ${BASE_PATH}/`);
    expect(htaccess).toContain(`ErrorDocument 404 ${BASE_PATH}/404.html`);
  });
});
