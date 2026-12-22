import "server-only";
import * as v from "valibot";
import type { Release } from "~/shared/release";

/**
 * The release shown when GitHub does not answer. A real release, so the
 * download still works; raise it now and then (an old one keeps itself up to
 * date after installing).
 */
export const FALLBACK_RELEASE: Release = {
	version: "0.2.0",
	publishedAt: "2026-12-21T11:36:54Z",
	notesUrl: "https://github.com/ultrafastwork/selegrid/releases/tag/v0.2.0",
	installer: {
		url: "https://github.com/ultrafastwork/selegrid/releases/download/v0.2.0/Selegrid-0.2.0-setup.exe",
		size: 13525186,
		sha256: "2d334ba093db4629e0f9e794ce00c0106813c1d84b5a19c864d027a4d28457a7",
	},
};

const GitHubRelease = v.object({
	tag_name: v.pipe(v.string(), v.regex(/^v\d+\.\d+\.\d+/)),
	published_at: v.string(),
	html_url: v.string(),
	assets: v.array(
		v.object({
			name: v.string(),
			size: v.number(),
			browser_download_url: v.string(),
			digest: v.nullish(v.string()),
		}),
	),
});

const RELEASE_URL_PREFIX =
	"https://github.com/ultrafastwork/selegrid/releases/";

/** Reads GitHub's "latest release" answer; null when it isn't usable. */
export function parseGitHubRelease(data: unknown): Release | null {
	const result = v.safeParse(GitHubRelease, data);
	if (!result.success) return null;
	const release = result.output;
	const installer = release.assets.find((asset) =>
		/^Selegrid-.+-setup\.exe$/.test(asset.name),
	);
	if (!installer) return null;
	// The site only ever links to downloads of our own repository.
	if (!installer.browser_download_url.startsWith(RELEASE_URL_PREFIX))
		return null;
	if (!release.html_url.startsWith(RELEASE_URL_PREFIX)) return null;
	return {
		version: release.tag_name.slice(1),
		publishedAt: release.published_at,
		notesUrl: release.html_url,
		installer: {
			url: installer.browser_download_url,
			size: installer.size,
			sha256: installer.digest?.startsWith("sha256:")
				? installer.digest.slice("sha256:".length)
				: null,
		},
	};
}
