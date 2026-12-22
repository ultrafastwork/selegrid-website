# Screenshots of the app

`src/assets/` holds real pictures of the installed Selegrid, each in light and dark. Retake both of a pair together.

| Files | Shows | Window |
| --- | --- | --- |
| `app-{light,dark}.webp` | Orders.xlsx: 4,999 invented orders, `SUMIF` totals by region, a column chart, G7 selected | `1240x720` |
| `save-warning-{light,dark}.webp` | The question before a save: Budget.xlsx with a PivotTable and mixed formatting in A8. Cropped to 480 x 300 around the dialog | `760x520` |

- **Sample data only.** Never open the owner's files, and check that no copy of the app is running first.
- Start the app with the appearance and the size, without changing Windows' theme:

  ```powershell
  $env:SG_APPEARANCE = "dark"   # or "light"
  & "$env:LOCALAPPDATA\Programs\Selegrid\Selegrid.exe" --window-size 1240x720 C:\path\Orders.xlsx
  ```

- Capture that window alone (`PrintWindow` with flag 2), cut off the 1 px frame, and save as lossless WebP.
- Save the sample files with Excel: Selegrid doesn't show a chart written by openpyxl.
- The save warning opens from the Save button; choose Cancel afterwards.
