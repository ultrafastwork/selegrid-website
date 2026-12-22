import { expect, test } from "vitest";
import { formatMegabytes, formatReleaseDate } from "./release";

test("sizes and dates read the same everywhere", () => {
	expect(formatMegabytes(13525186)).toBe("13.5 MB");
	expect(formatReleaseDate("2026-12-21T23:59:59Z")).toBe("21 December 2026");
});
