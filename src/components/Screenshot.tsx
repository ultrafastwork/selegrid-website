/**
 * A picture of the app in the visitor's own appearance: the browser downloads
 * only the light or the dark one.
 */
export default function Screenshot(props: {
	light: string;
	dark: string;
	alt: string;
	width: number;
	height: number;
	/** Shown first on the page: load it before other pictures. */
	priority?: boolean;
	class?: string;
}) {
	return (
		<picture>
			<source srcset={props.dark} media="(prefers-color-scheme: dark)" />
			<img
				src={props.light}
				alt={props.alt}
				width={props.width}
				height={props.height}
				loading={props.priority ? "eager" : "lazy"}
				fetchpriority={props.priority ? "high" : "auto"}
				class={props.class}
			/>
		</picture>
	);
}
