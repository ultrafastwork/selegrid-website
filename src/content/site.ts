// Names, links and facts about the product. The only place they are written.
// Facts come from the selegrid repository; see .agents/docs/product.md.
import { env } from "virtual:solid-env/client";

export const SITE_NAME = "Selegrid";
export const SITE_TAGLINE = "A fast, native spreadsheet for Windows 11";
export const SITE_DESCRIPTION =
	"Selegrid opens in about 0.2 seconds, scrolls a million rows at 60 fps, and opens and saves .xlsx files without silently losing anything.";

/** What a shared link shows: 1200 x 630, in public/. */
export const SHARE_IMAGE = {
	src: "/share.png",
	alt: "Selegrid: A million rows. No waiting. A native spreadsheet for Windows 11.",
};

/** Public origin, or "" when not configured (development). */
export const SITE_URL: string = env.VITE_SITE_URL ?? "";

export const REPO_URL = "https://github.com/ultrafastwork/selegrid";
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE.md`;
