import type { RouteDefinition } from "@solidjs/router";
import { createMemo, For } from "solid-js";
import appDark from "~/assets/app-dark.webp";
import appLight from "~/assets/app-light.webp";
import saveWarningDark from "~/assets/save-warning-dark.webp";
import saveWarningLight from "~/assets/save-warning-light.webp";
import Screenshot from "~/components/Screenshot";
import JsonLd from "~/components/seo/JsonLd";
import PageMeta from "~/components/seo/PageMeta";
import { FEATURES, SHORTCUTS } from "~/content/home";
import { LICENSE_URL, SITE_DESCRIPTION, SITE_NAME } from "~/content/site";
import { getLatestRelease } from "~/functions/releases";
import { formatMegabytes } from "~/shared/release";

export const route = {
	preload: () => void getLatestRelease(),
} satisfies RouteDefinition;

export default function Home() {
	const release = createMemo(() => getLatestRelease());

	return (
		<>
			<PageMeta />
			<JsonLd
				data={{
					"@context": "https://schema.org",
					"@type": "SoftwareApplication",
					name: SITE_NAME,
					description: SITE_DESCRIPTION,
					applicationCategory: "BusinessApplication",
					operatingSystem: "Windows 11",
					softwareVersion: release().version,
					downloadUrl: release().installer.url,
					license: LICENSE_URL,
				}}
			/>

			<section class="sheet-lines pt-12 pb-14 sm:pt-18">
				<div class="wrap">
					<h1 class="text-display font-semibold">
						A million rows. <br />
						No waiting.
					</h1>
					<div class="mt-7 mb-11 flex flex-wrap items-end justify-between gap-7">
						<p class="max-w-[50ch] bg-page text-xl/[1.55]">
							Selegrid is a native spreadsheet for Windows 11. It opens in about
							0.2 seconds, works with the shortcuts you know from Excel, and
							warns you before a save would lose anything.
						</p>
						<div class="grid gap-2">
							<a
								href="/download"
								class="flex min-h-13.5 items-center justify-center rounded-md bg-brand px-6.5 text-lg font-semibold text-on-brand hover:opacity-90"
							>
								Download for Windows
							</a>
							<p class="bg-page text-sm text-muted">
								Version {release().version}, free for noncommercial use
							</p>
						</div>
					</div>
					{/* On a phone: the left part, large enough to read. */}
					<div class="overflow-hidden rounded-[9px] border border-line shadow-window">
						<Screenshot
							priority
							light={appLight}
							dark={appDark}
							width={1240}
							height={720}
							alt="Selegrid with a workbook of orders open: the ribbon, a formula, totals by region and a column chart."
							class="h-120 w-auto max-w-none md:h-auto md:w-full"
						/>
					</div>
					<p class="mt-3 text-sm text-muted">
						<span class="bg-page box-decoration-clone">
							Selegrid with a workbook of sample data.
						</span>
					</p>
				</div>
			</section>

			<section aria-label="Speed" class="bg-band text-on-band">
				<div class="wrap">
					<dl class="grid grid-cols-2 border-l border-band-line lg:grid-cols-4">
						<Fact value="~0.2 s" label="to open" />
						<Fact value="60 fps" label="over a million rows" />
						<Fact value="~2 s" label="to read a 50 MB workbook" />
						<Fact
							value={formatMegabytes(release().installer.size)}
							label="installer"
						/>
					</dl>
				</div>
			</section>

			<section class="bg-brand-soft py-16 sm:py-22">
				<div class="wrap grid gap-x-20 gap-y-10 lg:grid-cols-2">
					<div>
						<h2 class="mb-4 text-title font-semibold">
							Your hands already know it
						</h2>
						<p class="max-w-[44ch] text-lg/[1.55]">
							The ribbon, the key tips, the fill handle and the paste rules
							follow Excel, and are checked against the installed Excel.
						</p>
					</div>
					<dl class="border-t border-brand-soft-line">
						<For each={SHORTCUTS}>
							{(shortcut) => (
								<div class="grid grid-cols-[minmax(6.5rem,1fr)_2fr] gap-4 border-b border-brand-soft-line py-3">
									<dt>
										<kbd class="font-sans font-bold">{shortcut.keys}</kbd>
									</dt>
									<dd>{shortcut.does}</dd>
								</div>
							)}
						</For>
					</dl>
				</div>
			</section>

			<section id="files" class="py-16 sm:py-22">
				<div class="wrap grid items-center gap-x-20 gap-y-12 lg:grid-cols-2">
					<div class="lg:order-last">
						<h2 class="mb-4 text-title font-semibold">
							Nothing disappears quietly
						</h2>
						<p class="mb-3.5 max-w-[46ch] text-lg/[1.55]">
							Selegrid opens and saves .xlsx and .csv. Parts it can't edit yet,
							such as shapes and sparklines, stay in the file as they were.
						</p>
						<p class="max-w-[46ch] text-muted">
							Some things still can't be kept: macros, PivotTables and mixed
							formatting inside one cell. You see them listed before the file is
							written.
						</p>
					</div>
					<Screenshot
						light={saveWarningLight}
						dark={saveWarningDark}
						width={480}
						height={300}
						alt="Selegrid's warning before saving: Budget.xlsx has PivotTables and text with mixed formatting that saving would leave out. Buttons: Save Anyway and Cancel."
						class="w-full rounded-[9px] border border-line shadow-window"
					/>
				</div>
			</section>

			<section id="features" class="pt-4 pb-20 sm:pb-24">
				<div class="wrap">
					<h2 class="mb-7 text-title font-semibold">What it does today</h2>
					<ul class="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
						<For each={FEATURES}>
							{(feature) => (
								<li class="border-r border-b border-line px-6 pt-5.5 pb-6.5">
									<h3 class="mb-1.5 text-xl font-semibold">{feature.name}</h3>
									<p class="text-muted">{feature.text}</p>
								</li>
							)}
						</For>
					</ul>
				</div>
			</section>

			<section class="bg-action py-16 text-on-action sm:py-20">
				<div class="wrap flex flex-wrap items-center justify-between gap-8">
					<div>
						<h2 class="mb-2.5 text-title font-semibold">
							Open your own workbook in it
						</h2>
						<p class="max-w-[54ch] text-lg/[1.55]">
							Selegrid is in early development and usable day to day. It
							installs next to Excel and leaves Excel as your default.
						</p>
					</div>
					<a
						href="/download"
						class="flex min-h-13.5 items-center rounded-md bg-action-button px-6.5 text-lg font-semibold text-on-action-button outline-on-action hover:opacity-90"
					>
						Download for Windows
					</a>
				</div>
			</section>
		</>
	);
}

function Fact(props: { value: string; label: string }) {
	return (
		<div class="flex flex-col-reverse justify-end border-r border-band-line px-4 py-5.5 sm:px-6">
			<dt class="text-band-muted">{props.label}</dt>
			<dd class="text-[2rem]/[1.1] font-semibold tracking-tight sm:text-[2.5rem]/[1.1]">
				{props.value}
			</dd>
		</div>
	);
}
