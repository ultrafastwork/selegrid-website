import { describe, expect, it } from "vitest";
import { formatMegabytes } from "~/shared/release";
import { FALLBACK_RELEASE, parseGitHubRelease } from "./release-data";

const base = "https://github.com/ultrafastwork/selegrid/releases";
const answer = (installerUrl: string, name = "Selegrid-0.3.0-setup.exe") => ({
	tag_name: "v0.3.0",
	published_at: "2027-01-05T10:00:00Z",
	html_url: `${base}/tag/v0.3.0`,
	assets: [
		{
			name: "latest.json",
			size: 1,
			browser_download_url: `${base}/download/v0.3.0/latest.json`,
		},
		{
			name,
			size: 14_000_000,
			browser_download_url: installerUrl,
			digest: "sha256:abc",
		},
	],
});

describe("parseGitHubRelease", () => {
	it("picks the installer", () => {
		const url = `${base}/download/v0.3.0/Selegrid-0.3.0-setup.exe`;
		expect(parseGitHubRelease(answer(url))).toEqual({
			version: "0.3.0",
			publishedAt: "2027-01-05T10:00:00Z",
			notesUrl: `${base}/tag/v0.3.0`,
			installer: { url, size: 14_000_000, sha256: "abc" },
		});
	});

	it("refuses a download from anywhere else", () => {
		expect(
			parseGitHubRelease(answer("https://evil.example/Selegrid-setup.exe")),
		).toBeNull();
	});

	it("refuses a release without an installer, and other answers", () => {
		expect(
			parseGitHubRelease(answer(`${base}/download/x.zip`, "x.zip")),
		).toBeNull();
		expect(parseGitHubRelease({ message: "rate limited" })).toBeNull();
	});
});

it("formats the installer's size", () => {
	expect(formatMegabytes(FALLBACK_RELEASE.installer.size)).toBe("13.5 MB");
});
