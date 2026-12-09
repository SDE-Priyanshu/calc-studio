# CalC — Advanced Calculator

CalC is a focused, polished calculator for everyday arithmetic. It pairs a large live result display with a compact, reusable history panel, keyboard controls, and a dark/light theme switch.

The calculator itself is a standalone static app written with HTML5, CSS3, and vanilla JavaScript. Its source lives in `public/CalC` and has no runtime package or service dependency.

## Features

- Addition, subtraction, multiplication, division, decimals, negative values, and percentages.
- A safe arithmetic parser with normal operator precedence—no `eval()`.
- Live result preview, clear/delete controls, and friendly incomplete-expression and divide-by-zero messages.
- Keyboard and touch-friendly button input.
- The latest 10 calculations saved in browser localStorage; select an item to reuse its result.
- Dark and light themes, saved in the current browser.
- Responsive desktop, tablet, and mobile layouts with an expandable mobile history panel.
- Accessible button names, visible keyboard focus, and reduced-motion support.

## Technology stack

- **React 19** and **TanStack Start** with **TanStack Router** power the static site shell.
- **Vite 8** builds the site; **Tailwind CSS 4** styles the shell.
- **TypeScript** is used by the site shell and project tooling.
- The portable calculator in `public/CalC` is plain **HTML5, CSS3, and vanilla JavaScript ES modules** with no runtime dependencies.
- The arithmetic engine is tested with Node.js's built-in test runner.

The deployed site is a static SPA. The calculator itself has no API, authentication, database, or backend-service dependency.

## Project structure

```text
public/CalC/
├── index.html
├── style.css
├── script.js
├── calculator-engine.js
├── README.md
└── assets/
    ├── favicon.svg
    └── screenshot-desktop.png

tests/
└── calculator-engine.test.mjs
```

`calculator-engine.js` contains the parser and number formatting helpers. `script.js` handles the display, keypad, keyboard, themes, and browser-stored history.

## Run locally

Use a small local web server so the JavaScript modules load correctly. From the repository root:

```sh
cd public/CalC
python -m http.server 8000
```

Open <http://localhost:8000>. In VS Code, the Live Server extension is another option; open `public/CalC/index.html` and choose **Open with Live Server**.

The calculator folder can also be copied into a separate repository and run the same way, without this repository's preview setup.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a number |
| `+`, `-`, `*`, `/` | Add, subtract, multiply, divide |
| `.` | Decimal point |
| `%` | Percentage |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Escape` or `Delete` | Clear the current expression |

## Screenshots

![CalC calculator on desktop](public/CalC/assets/screenshot-desktop.png)

## Tests

Run the calculation-engine tests from the repository root:

```sh
node --test tests/calculator-engine.test.mjs
```

## Deploy to GitHub Pages

The GitHub Actions workflow builds and deploys this repository to
<https://sde-priyanshu.github.io/calc-studio/> on every push to `main`. In the
repository settings, set **Pages → Build and deployment → Source** to **GitHub
Actions**. The Vite base path is `/calc-studio/`; the build output is
`dist/client`, including a `404.html` SPA fallback for refreshed deep links.

## Deploy the standalone calculator to Vercel

For a standalone deployment, import the repository and set the Vercel project **Root Directory** to `public/CalC`. Choose the **Other** framework preset, leave the build command empty, and use `.` as the output directory. Alternatively, deploy from inside `public/CalC` with the Vercel CLI.

Because CalC is static, there are no secrets, environment variables, or server setup steps.
