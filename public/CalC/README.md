# CalC — Advanced Calculator

A premium, responsive calculator built with plain HTML, CSS, and vanilla JavaScript. The calculator is dependency-free and safe to copy into its own folder or repository.

## Features

- Four arithmetic operations, decimals, negative numbers, percentages, precedence, and chained calculations.
- Live result preview, clear/delete, and friendly error handling.
- A safe parser with no `eval()`.
- Keyboard support, dark/light themes, and touch-friendly controls.
- The latest 10 calculations persist in localStorage and can be reused or cleared.
- Responsive history panel and accessible controls.

## Technologies

HTML5, CSS3, vanilla JavaScript ES modules, and Node.js built-in tests. No third-party runtime libraries, APIs, authentication, or backend services.

## Project structure

```text
CalC/
├── index.html
├── style.css
├── script.js
├── calculator-engine.js
├── README.md
└── assets/
    ├── favicon.svg
    └── screenshot-desktop.png
```

`calculator-engine.js` keeps arithmetic parsing separate from `script.js`, which handles the interface and browser storage.

## Run locally

From this folder, run a local server:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also use VS Code Live Server. JavaScript modules do not load reliably when opening the HTML file directly with a `file://` URL.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a number |
| `+`, `-`, `*`, `/` | Arithmetic operators |
| `.` | Decimal point |
| `%` | Percentage |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Escape` or `Delete` | Clear the expression |

## Screenshots

![CalC calculator on desktop](assets/screenshot-desktop.png)

## Tests

From the repository root, run `node --test tests/calculator-engine.test.mjs`.

## Deploy to Vercel

Import the repository, set the project **Root Directory** to `public/CalC`, choose the **Other** framework preset, leave the build command empty, and set the output directory to `.`. You can also deploy this folder with the Vercel CLI. No server, credentials, or environment variables are required.
