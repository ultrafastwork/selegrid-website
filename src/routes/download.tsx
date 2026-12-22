import type { RouteDefinition } from "@solidjs/router";
import { createMemo, Show } from "solid-js";
import PageMeta from "~/components/seo/PageMeta";
import { LICENSE_URL } from "~/content/site";
import { getLatestRelease } from "~/functions/releases";
import { formatMegabytes, formatReleaseDate } from "~/shared/release";

export const route = {
	preload: () => void getLatestRelease(),
} satisfies RouteDefinition;

export default function Download() {
	const release = createMemo(() => getLatestRelease());

	return (
		<div class="wrap grid gap-x-22 gap-y-14 py-12 sm:pt-18 sm:pb-24 lg:grid-cols-2">
			<PageMeta
				title="Download for Windows 11"
				description="Download the Selegrid installer for Windows 11. It needs no administrator rights, keeps itself up to date, and is free for noncommercial use."
			/>
			<div>
				<h1 class="mb-5 text-[clamp(2.625rem,5vw,4.25rem)]/none font-semibold tracking-[-0.04em]">
					Download Selegrid
				</h1>
				<p class="mb-7 max-w-[42ch] text-xl/[1.55]">
					For Windows 11 on 64-bit Intel and AMD PCs. It keeps itself up to
					date, and refuses any update that isn't signed.
				</p>
				<a
					href={release().installer.url}
					class="inline-flex min-h-14.5 items-center rounded-md bg-brand px-7 text-[1.1875rem] font-semibold text-on-brand hover:opacity-90"
				>
					Download version {release().version}
				</a>
				<dl class="mt-8 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2">
					<dt class="text-muted">Size</dt>
					<dd>{formatMegabytes(release().installer.size)}</dd>
					<dt class="text-muted">Released</dt>
					<dd>{formatReleaseDate(release().publishedAt)}</dd>
					<Show when={release().installer.sha256}>
						{(sha256) => (
							<>
								<dt class="text-muted">SHA-256</dt>
								<dd class="font-mono text-sm/[1.9] wrap-anywhere">
									{sha256()}
								</dd>
							</>
						)}
					</Show>
				</dl>
				<p class="mt-3">
					<a
						href={release().notesUrl}
						class="inline-flex min-h-11 items-center text-brand underline underline-offset-4"
					>
						What's new in {release().version}
					</a>
				</p>
			</div>
			<div>
				<h2 class="text-3xl font-semibold tracking-tight">
					After the download
				</h2>
				<ol class="list-decimal pl-6 marker:text-muted">
					<Step title="Run the installer">
						It installs for you only, so Windows asks for no administrator
						rights.
					</Step>
					<Step title="Get past SmartScreen">
						The installer isn't code-signed yet, so Windows may warn. Choose
						More info, then Run anyway.
					</Step>
					<Step title="Open a workbook">
						Right-click an .xlsx or .csv file and choose Open with. Excel stays
						the default.
					</Step>
				</ol>
				<p class="mt-8 rounded-md bg-brand-soft px-6 py-5.5 text-on-brand-soft">
					<strong>License.</strong> Free for personal and other noncommercial
					use. The source is public to read and build, but not to change or
					share. Commercial use needs a separate license from the author.{" "}
					<a href={LICENSE_URL} class="underline underline-offset-4">
						Read the license
					</a>
				</p>
			</div>
		</div>
	);
}

function Step(props: { title: string; children: string }) {
	return (
		<li class="border-b border-line py-5 pl-2">
			<h3 class="text-xl font-semibold">{props.title}</h3>
			<p class="text-muted">{props.children}</p>
		</li>
	);
}
