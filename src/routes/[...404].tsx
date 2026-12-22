import type { RouteDefinition } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";
import PageMeta from "~/components/seo/PageMeta";

export const route = {
	// In preload, so the status is set before the response head goes out.
	preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
	return (
		<div class="wrap grid gap-5 py-24">
			<PageMeta title="Page not found" robots="noindex" />
			<h1 class="text-title font-semibold">Page not found</h1>
			<p>
				<a href="/" class="text-brand underline underline-offset-4">
					Go to the home page
				</a>
			</p>
		</div>
	);
}
