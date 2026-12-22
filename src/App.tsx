import { httpStatus } from "@solidjs/web";
import { Errored, Loading } from "solid-js";
import PageMeta from "~/components/seo/PageMeta";
import SiteFooter from "~/components/SiteFooter";
import SiteHeader from "~/components/SiteHeader";
import { Router } from "~/router";
import "./app.css";

function ErrorPage(props: { reset: () => void }) {
	// An error page must not answer 200 or be indexed.
	httpStatus(500);
	return (
		<div class="wrap grid justify-items-start gap-5 py-24">
			<PageMeta title="Something went wrong" robots="noindex" />
			<h1 class="text-title font-semibold">Something went wrong</h1>
			<p class="text-muted">This page could not be shown.</p>
			<button
				type="button"
				class="min-h-11 rounded-md bg-brand px-5 font-semibold text-on-brand"
				onClick={() => props.reset()}
			>
				Try again
			</button>
		</div>
	);
}

export default function App() {
	return (
		<Router>
			{(props) => (
				<div class="flex min-h-svh flex-col">
					<SiteHeader />
					<main id="main" tabindex="-1" class="flex-1 outline-none">
						<Errored
							fallback={(error, reset) => {
								console.error(error());
								return <ErrorPage reset={reset} />;
							}}
						>
							<Loading>{props.children}</Loading>
						</Errored>
					</main>
					<SiteFooter />
				</div>
			)}
		</Router>
	);
}
