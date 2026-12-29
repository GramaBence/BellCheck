# BellCheck

Catch missing dialogue, changed placeholders and broken formatting in game localization CSVs. BellCheck runs locally in a browser. No accounts, external scripts or file uploads.

## Try it in a minute

Download the ZIP, extract it, and open **index.html** alongside **check.js**. Click **Try sample**. The English, Hungarian and Spanish demo contains three intentional errors.

| Key | What to fix | Suggested replacement |
| --- | --- | --- |
| hud.health | Wrong Spanish health variable | `Vida: {0}` |
| quest.reward | Blank Spanish reward | `¡Bien hecho, {name}!` |
| boss.phase | Unclosed Hungarian bold tag | `<b>Második fázis</b>` |

Apply each edit, export the CSV and open the exported file again. Expect zero issues and 10/10 filled cells. Only applied edits survive a refresh of the issue list. Export before closing the page.

## Check your own game

Export a Unity Localization string table to UTF-8 CSV. Keep a backup. Open the file, check the key and reference language, and tick only the columns that contain translated text. Use a line limit if needed. Export a corrected copy, diff it and test in a copy of the project before importing. No dialogue needs to go on GitHub.

Use one unique header per column. Comma, semicolon and tab delimiters are inferred from the header. Quoted newlines and double quotes are supported. IDs remain strings. Choose Key for new Unity entries because multiple unsaved IDs can be zero. Export normalizes quoting and record separators and drops blank records. Record numbers count the header as 1, not physical lines. Browser input is limited to 10 MB. Do not open untrusted CSVs in a spreadsheet that executes formulas. Data is preserved literally.

Checks simple named and numbered braces, basic %s/%d/%f tokens, common rich text tag names and nesting, duplicate keys, empty cells and optional Unicode code point line limits. The checker cannot assess grammar, glyph widths, timing, complex Smart Strings, plural rules or every TextMesh Pro tag. Treat warnings as review suggestions. A clean report does not guarantee a correct localization.

## Publish the tool

Put the contents of this folder at the root of a public GitHub repository. Enable Pages from the main branch root. Keep private CSVs out of the repository. No build step is needed.

## Automation

Node 18 or newer, no dependencies. Run from this directory.

    node test.js
    node smoke.js
    node cli.js demo.csv
    node cli.js demo.csv 'English(en)' 'Hungarian(hu)'

The CLI prints JSON. Exit 0 means no findings, 1 means findings (expected with demo.csv), and 2 means invalid input. If you specify the source header, specify at least one target. The CLI uses automatic key detection. The smoke test uses DOM doubles, not a browser.

## Contribute

Report issues with a tiny fictional CSV, expected result and actual result. Add regression cases to test.js. MIT licensed.
