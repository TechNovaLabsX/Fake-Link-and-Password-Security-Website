# Fake Link and Password Security Website

## Live site and project report

- [Open the live Vercel website](https://fake-link-password-security.vercel.app/)
- [Download the Word project report](./docs/Fake%20Link%20and%20Password%20Security%20Website.docx?raw=true)

Offline URL structure and password-pattern checks with normalized hostnames, URL comparison, and an on-device sample password generator.

[Open the GitHub Pages preview](https://technovalabsx.github.io/Fake-Link-and-Password-Security-Website/)

## Modules and functionality

- **Link analysis:** Parses URL structure, normalized hostname, port, and path/query indicators. It never opens the submitted URL.
- **Password analysis:** Estimates length, grapheme diversity, character categories, and repetition. It does not retain passwords.
- **Practice:** Safe examples, comparison, print/copy checklist, and Web Crypto sample generator.

## Stack and tools

- HTML5 (page structure), CSS3 (responsive design), and vanilla JavaScript (behavior).
- URL parser, Intl.Segmenter where supported, Web Crypto, and browser Clipboard API.
- GitHub for source control and GitHub Pages for this preview. No package installation or build is needed for the main frontend.

## Source files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and accessible controls |
| `style.css` | Layout, component styles, and responsive rules |
| `script.js` | Input handling, user interface logic, and feature modules |

## Functions and classes

| Key function | Responsibility |
| --- | --- |
| `inspect()` | Collects structural signals without navigating. |
| `hostView()` | Displays the parsed destination hostname. |
| `comparison()` | Compares the structures of two entered URLs. |
| `graphemes()` | Segments user-visible password characters. |
| `review()` | Evaluates local password-pattern indicators. |
| `generate()` | Creates a random sample with browser cryptography. |

**CSS classes:** `.link-host`, `.feature-grid`, `.hide-print`. **JavaScript:** the main app uses functions and browser events, not custom JavaScript classes.

<details>
<summary>Named functions in script.js</summary>

`format()`, `inspect()`, `summarize()`, `graphemes()`, `review()`, `fields()`, `list()`, `tag()`, `motion()`, `hostView()`, `clearLinkDisplay()`, `generate()`, `clearGenerated()`, `comparison()`, `parse()`, `clearCompare()`, `checklistLines()`

</details>

## Flow diagram

```mermaid
flowchart TD
    A["Select link or password tool"] --> B
    B["Validate text locally"] --> C
    C["Parse URL or calculate pattern indicators"] --> D
    D["Display explanations"] --> E
    E["Clear sensitive input"]
```

## Run locally

1. Clone this repository or use **Code → Download ZIP** and extract it.
2. Open the folder in VS Code. Serve it with a local static server (for example, VS Code Live Server or Python's built-in server if Python is installed).
3. Open the local address in a modern browser; no API key is required for the main frontend.

```bash
git clone https://github.com/TechNovaLabsX/Fake-Link-and-Password-Security-Website.git
cd Fake-Link-and-Password-Security-Website
python3 -m http.server 8000
```

For the Python command, open `http://localhost:8000`. Python serves the files only; it is not an application backend.

## How to use

1. Paste a URL or select a reserved-domain example to examine its structure.
2. Compare two URLs or review a sample password locally.
3. Use the checklist alongside normal security precautions. Never paste a password you currently use.

## Scope and data notes

A heuristic cannot certify a site as safe, inspect its reputation or network behavior, or prove a password has not been compromised.

## Example checks

| Sample | Expected output |
| --- | --- |
| `https://example.com/guide` | Host `example.com`; one path segment; no checked warning signals. This does not prove safety. |
| `http://example.com/help` | Unencrypted HTTP warning. No request is sent. |
| Compare `https://example.com/guide` and `https://example.com/help` | Host matches; path differs. |
| Fictional password sample `aaaa-bbbb-cccc` | Repeated-character warning; the input clears when reviewed. Never paste a real password. |

Run the offline synthetic checks with `node --test tests/fixtures.test.cjs`.

Developed by Mr E HEMANATHAN
