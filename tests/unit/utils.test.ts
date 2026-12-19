import { describe, expect, it } from "vitest";
import { slugify, videoEmbed, publicHttpUrl, formatDate } from "@/lib/utils";
import { escapeHtml, emailTemplate } from "@/lib/email/templates";
describe("safe presentation helpers", () => {
  it("produces clean slugs", () => {
    expect(slugify(" Élan & Light — A Story ")).toBe("elan-light-a-story");
  });
  it("restricts embeds to recognized providers and valid identifiers", () => {
    expect(videoEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbed("https://vimeo.com/12345678")).toBe(
      "https://player.vimeo.com/video/12345678",
    );
    expect(videoEmbed("https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(videoEmbed("javascript:alert(1)")).toBeNull();
  });
  it("escapes user content in transactional email", () => {
    expect(escapeHtml('<script>"x"</script>')).toBe("&lt;script&gt;&quot;x&quot;&lt;/script&gt;");
    expect(emailTemplate("Hello", "<img src=x onerror=alert(1)>")).not.toContain("<img");
  });
  it("uses deterministic UTC dates and rejects non-web links", () => {
    expect(formatDate("2026-12-09T00:00:00Z")).toContain("2026");
    expect(publicHttpUrl("javascript:alert(1)")).toBe("");
  });
});
