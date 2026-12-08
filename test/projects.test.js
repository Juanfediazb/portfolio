// The projects page: each thing I built says what it is and how it works.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const html = readFileSync(path.join(PROJECT_ROOT, "projects.html"), "utf8");
const { document } = new JSDOM(html).window;

const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

describe("projects.html", () => {
  it("describes itself, and has one heading", () => {
    expect(document.documentElement.getAttribute("lang")).toBe("en");
    expect(document.title).toContain("Projects");
    expect(
      document.querySelector('meta[name="description"]')?.content.length,
    ).toBeGreaterThan(40);
    expect(document.querySelector('meta[property="og:title"]')).toBeTruthy();
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(text(document.querySelector("h1"))).toBe("Projects");
  });

  it("shows four things I built, each with a title and a description", () => {
    const projects = [...document.querySelectorAll("#projects .project")];

    expect(projects).toHaveLength(4);
    for (const project of projects) {
      expect(text(project.querySelector("h3")).length).toBeGreaterThan(2);
      expect(text(project.querySelector("p")).length).toBeGreaterThan(20);
      expect(text(project.querySelector(".detail")).length).toBeGreaterThan(30);
    }
  });

  it("links to the coursework and marks the current page", () => {
    expect(document.querySelector('.more a[href="/education"]')).toBeTruthy();
    expect(
      document.querySelector(
        '.topbar nav a[href="/projects"][aria-current="page"]',
      ),
    ).toBeTruthy();
    expect(document.querySelector('.more a[href="/portfolio"]')).toBeTruthy();
  });

  it("has a way to get in touch and no dead links", () => {
    expect(
      document.querySelectorAll('a[href^="https://mail.google.com/mail/"]')
        .length,
    ).toBeGreaterThan(0);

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
