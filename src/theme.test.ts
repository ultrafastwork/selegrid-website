import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

// Light and dark are decided by the tokens in app.css alone.
const src = import.meta.dirname;
const components = readdirSync(src, { recursive: true, encoding: "utf8" })
	.filter((file) => file.endsWith(".tsx"))
	.map((file) => ({ file, text: readFileSync(join(src, file), "utf8") }));

const filesWith = (pattern: RegExp) =>
	components.filter(({ text }) => pattern.test(text)).map(({ file }) => file);

describe("theme", () => {
	test("components are found", () => {
		expect(components.length).toBeGreaterThan(5);
	});

	test("no dark: classes", () => {
		// "dark: string" is a prop; a class has no space after the colon.
		const darkClass = /\bdark:[^\s]/;
		expect(darkClass.test('class="dark:bg-page"')).toBe(true);
		expect(filesWith(darkClass)).toEqual([]);
	});

	test("no raw colors, or Tailwind's own palette", () => {
		// Document.tsx: <meta name="theme-color"> cannot read a CSS variable.
		expect(
			filesWith(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(/i).filter(
				(file) => file !== "Document.tsx",
			),
		).toEqual([]);
		expect(
			filesWith(
				/\b(?:bg|text|border|fill|stroke|accent|outline)-(?:white|black|[a-z]+-\d{2,3})\b/,
			),
		).toEqual([]);
	});

	test("every token has a light and a dark value, or is the same in both", () => {
		const css = readFileSync(join(src, "app.css"), "utf8");
		const root = css.slice(css.indexOf(":root {"), css.indexOf("@theme"));
		const single = [...root.matchAll(/^\t(--[\w-]+): (?!light-dark\()/gm)].map(
			(match) => match[1],
		);
		expect(single).toEqual(["--logo", "--on-band", "--band-muted"]);
	});
});
