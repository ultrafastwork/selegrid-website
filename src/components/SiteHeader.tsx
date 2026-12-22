import Logo from "~/components/Logo";
import { RELEASES_URL, REPO_URL, SITE_NAME } from "~/content/site";

const link = "flex min-h-11 items-center underline-offset-4 hover:underline";

export default function SiteHeader() {
	return (
		<header class="border-b border-line">
			<a
				href="#main"
				class="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-page focus:p-3"
			>
				Skip to content
			</a>
			{/* On a phone the links wrap below the logo and the button. */}
			<nav
				aria-label="Main"
				class="wrap flex flex-wrap items-center gap-x-5 py-3 sm:gap-x-7"
			>
				<a
					href="/"
					class="mr-auto flex min-h-11 items-center gap-2.5 text-xl font-bold"
				>
					<Logo class="size-6.5" />
					{SITE_NAME}
				</a>
				<div class="order-last flex w-full flex-wrap gap-x-5 md:order-none md:w-auto md:gap-x-7">
					<a href="/#features" class={link}>
						Features
					</a>
					<a href="/#files" class={link}>
						Your files
					</a>
					<a href={RELEASES_URL} class={link}>
						Releases
					</a>
					<a href={REPO_URL} class={link}>
						GitHub
					</a>
				</div>
				<a
					href="/download"
					class="flex min-h-11 items-center rounded-md bg-brand px-4.5 font-semibold text-on-brand hover:opacity-90"
				>
					Download
				</a>
			</nav>
		</header>
	);
}
