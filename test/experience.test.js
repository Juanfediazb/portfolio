// The experience page: two roles, told plainly, with a way to ask for more.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const html = readFileSync(path.join(PROJECT_ROOT, "experience.html"), "utf8");
const { document } = new JSDOM(html).window;

const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

describe("experience.html", () => {
  it("describes itself, and has one heading", () => {
    expect(document.documentElement.getAttribute("lang")).toBe("en");
    expect(document.title).toContain("Experience");
    expect(
      document.querySelector('meta[name="description"]')?.content.length,
    ).toBeGreaterThan(40);
    expect(document.querySelector('meta[property="og:title"]')).toBeTruthy();
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(text(document.querySelector("h1"))).toBe("Experience");
  });

  it("names the two roles and the years", () => {
    const rows = [...document.querySelectorAll("#experience .werk-row")];

    expect(rows).toHaveLength(2);
    expect(text(rows[0])).toContain("MigaLabs");
    expect(text(rows[0])).toContain("2026");
    expect(text(rows[1])).toContain("Alvatroz Partners");
    expect(text(rows[1])).toContain("2023");
  });

  it("says what the work is good at, and links to the projects", () => {
    expect(
      document.querySelectorAll("#experience .leader").length,
    ).toBeGreaterThanOrEqual(4);
    expect(document.querySelector('.more a[href="/projects"]')).toBeTruthy();
    expect(
      document.querySelector(
        '.topbar nav a[href="/experience"][aria-current="page"]',
      ),
    ).toBeTruthy();
  });

  it("has a way to act, a way back, and no dead links", () => {
    expect(
      document.querySelectorAll('a[href^="https://mail.google.com/mail/"]')
        .length,
    ).toBeGreaterThan(0);
    expect(
      document.querySelector('.topbar nav a[href="/portfolio"]'),
    ).toBeTruthy();
    expect(document.querySelector('.more a[href="/portfolio"]')).toBeTruthy();

    for (const link of document.querySelectorAll("a")) {
      expect(link.getAttribute("href"), text(link)).not.toBe("#");
    }
  });

  it("keeps the copy on the house rules", () => {
    const copy = [...document.querySelectorAll("h2, h3, p")]
      .map(text)
      .join(" ")
      .toLowerCase();

    expect(copy).not.toMatch(/\w-\w/);
    for (const cliche of [
      "elevate",
      "seamless",
      "unleash",
      "next gen",
      "game changer",
      "delve",
    ]) {
      expect(copy, cliche).not.toContain(cliche);
    }
  });

  it("loads only the bar script", () => {
    expect(
      [...document.querySelectorAll("script[src]")].map((script) =>
        script.getAttribute("src"),
      ),
    ).toEqual(["/bar.js"]);
  });
});
