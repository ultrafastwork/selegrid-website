# Product facts

What Selegrid is and what the website may say about it. Checked against the selegrid repository on 2026-12-22 (v0.2.0). Recheck a fact in its source before a page depends on it.

**Selegrid** is a fast, native spreadsheet editor for Windows 11, written in Rust with an NSH (Native Shell) UI and the IronCalc formula engine. The name is *Selene* (Greek for moon) + *grid*. Status: early development, usable day to day.

## Claims

| Claim | Say | Source |
| --- | --- | --- |
| Startup | "about 0.2 seconds" to the first frame. Measured 190 to 325 ms on the owner's PC | `README.md`, `.agents/plans/progress.md` |
| Scrolling | A million rows at 60 fps | `README.md` |
| Opening | A 50 MB workbook in about 2 seconds | `README.md`, `progress.md` |
| Functions | 497, including XLOOKUP, FILTER, LET, LAMBDA. Missing, among others: AGGREGATE, GROUPBY, PIVOTBY, WEBSERVICE | `.agents/docs/engine-gaps.md` |
| Recalculation | Off the UI thread | `README.md` |
| Formatting | Fonts, fills, borders, merges, number formats, cell styles, format painter | `README.md` |
| Data | Sort, AutoFilter, conditional formatting, data validation | `README.md` |
| Copy, paste, fill | Both ways with Excel, Paste Special, fill handle, Excel's fill series | `README.md` |
| Printing | Page setup, preview, headers and footers, export to PDF | `README.md`, `progress.md` |
| Shortcuts | F4 (lock a reference, repeat), Ctrl+1, Ctrl+;, Alt+F1; key tips Alt H B A, Alt W F F | `progress.md` |
| Excel habits | Ribbon and key tips as Excel's; checked against the installed Excel | `README.md`, `progress.md` |
| Files | Opens and saves `.xlsx` and `.csv`. Saved files open in Excel without repairs | `README.md` |
| Kept untouched | Shapes and sparklines | `README.md` |
| **Not kept**, with a warning before saving | Macros, PivotTables, mixed formatting inside one cell, data connections | `crates/sg-io/src/keep.rs` |
| Charts | Column, bar, line, pie, scatter | `README.md` |
| Pictures | PNG, JPEG, GIF, SVG, WebP | `progress.md`, M9 |
| Updates | Checked daily, installed on quit, signed; can be turned off | `README.md` |
| Installer | Current user only, no administrator rights, Excel stays the default. Not code-signed: SmartScreen may warn | `README.md` |
| System | Windows 11, x86_64 | `README.md` |

`README.md` lists links to other workbooks as kept, while `keep.rs` has a case that reports them as lost. Leave them out until the owner settles it.

## Not to say

- "Open source". It is **source-available**, PolyForm Strict 1.0.0: read, build and run for personal and other noncommercial use; no changes, new works or shared copies; commercial use needs a separate license.
- "Free" without "for noncommercial use".
- Anything that suggests Microsoft's involvement. "Excel" is used only to describe compatibility.
- Comparisons of speed with Excel or others: none has been measured for publication.

## Identity

- Logo: `installer/icon.svg` there, `public/favicon.svg` here. Green #3BCB8A.
- Colors: `crates/sg-app/src/colors.rs` there, `src/app.css` here.
