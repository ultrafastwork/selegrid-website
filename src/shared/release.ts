// Reaches the browser: keep validation and fetching in src/server/.

/** What pages need to know about the newest Selegrid release. */
export interface Release {
	version: string;
	/** ISO date-time. */
	publishedAt: string;
	notesUrl: string;
	installer: { url: string; size: number; sha256: string | null };
}

const releaseDate = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "long",
	timeZone: "UTC",
});

/** "2026-12-21T11:36:54Z" → "21 December 2026". */
export const formatReleaseDate = (isoDate: string) =>
	releaseDate.format(new Date(isoDate));

/** 13525186 → "13.5 MB". */
export const formatMegabytes = (bytes: number) =>
	`${(bytes / 1_000_000).toFixed(1)} MB`;
