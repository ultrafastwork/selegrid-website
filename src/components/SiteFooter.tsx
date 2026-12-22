import { LICENSE_URL, RELEASES_URL, REPO_URL, SITE_NAME } from "~/content/site";

const link =
	"flex min-h-11 items-center underline underline-offset-4 hover:text-on-band";

export default function SiteFooter() {
	return (
		<footer class="bg-band text-band-muted">
			<div class="wrap flex flex-wrap gap-x-18 gap-y-7 py-11">
				<div class="max-w-[46ch] flex-[1_1_20rem]">
					<p class="mb-2 font-bold text-on-band">{SITE_NAME}</p>
					<p>
						Named after Selene, Greek for moon, and the grid. Free for personal
						and other noncommercial use. Excel is a trademark of Microsoft,
						which has no part in this project.
					</p>
				</div>
				<ul class="grid grid-cols-2 content-start gap-x-14">
					<li>
						<a href="/download" class={link}>
							Download
						</a>
					</li>
					<li>
						<a href={REPO_URL} class={link}>
							Source code
						</a>
					</li>
					<li>
						<a href={RELEASES_URL} class={link}>
							Release notes
						</a>
					</li>
					<li>
						<a href={LICENSE_URL} class={link}>
							License
						</a>
					</li>
				</ul>
			</div>
		</footer>
	);
}
