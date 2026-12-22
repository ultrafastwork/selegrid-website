// The home page's lists. Sources: .agents/docs/product.md.

export const SHORTCUTS = [
	{ keys: "F4", does: "Lock a reference, or repeat the last action" },
	{ keys: "Ctrl + 1", does: "Format Cells" },
	{ keys: "Alt H B A", does: "All borders, through the ribbon" },
	{ keys: "Alt W F F", does: "Freeze panes" },
	{ keys: "Ctrl + ;", does: "Today's date" },
	{ keys: "Alt + F1", does: "A chart from the selection" },
] as const;

export const FEATURES = [
	{
		name: "Formulas",
		text: "497 functions, with XLOOKUP, FILTER, LET and LAMBDA. Recalculated off the UI thread.",
	},
	{
		name: "Formatting",
		text: "Number formats, borders, merges, cell styles and the format painter.",
	},
	{
		name: "Data tools",
		text: "Sort, AutoFilter, conditional formatting and data validation.",
	},
	{
		name: "Charts and pictures",
		text: "Column, bar, line, pie and scatter charts. PNG, JPEG, GIF, SVG and WebP.",
	},
	{
		name: "Copy and paste",
		text: "Both ways with Excel, with Paste Special and Excel's fill series.",
	},
	{
		name: "Print and PDF",
		text: "Page setup, preview, headers and footers, export to PDF.",
	},
] as const;
