/** The two chevrons (public/favicon.svg). Decorative: a name stands beside it. */
export default function Logo(props: { class?: string }) {
	return (
		<svg
			viewBox="0 0 1346 1346"
			fill="currentColor"
			aria-hidden="true"
			class={["text-logo", props.class]}
		>
			<path d="M589.2 93h711.3L1117 287H667.2L302 673l44.5 47h463L625 915H269.4L40.5 673zM756.8 1253H45.5L229 1059h449.8L1044 673l-44.5-47h-463L721 431h355.6l228.9 242z" />
		</svg>
	);
}
