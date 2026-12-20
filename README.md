# Agent Patterns — the beginner's field guide to multi-agent AI

A static website that teaches multi-agent AI from zero to production: what a multi-agent system is,
**36 design patterns** (each with an animated step-by-step diagram, a concrete example, how context is
shared, when to use / avoid it, pitfalls, communication protocol, how it is evaluated, and where it is
used in the real world), golden rules, protocols (MCP · A2A · ACP · AG-UI), failure modes and a glossary.

No build step and no dependencies — plain HTML, CSS and JavaScript.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Publish on GitHub Pages
1. Push this folder to a repository (e.g. `multi-agent-patterns`) on `main`.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` validates the data and deploys the site to
   `https://<user>.github.io/<repo>/`.

## Structure
| Path | What |
|---|---|
| `index.html` | App shell |
| `assets/css/style.css` | Design system (dark/light themes, animations) |
| `assets/js/diagram.js` | Animated SVG diagram engine (step player, message particles) |
| `assets/js/app.js` | Router, pages, search (⌘K), progress tracking, hero animation, decision wizard |
| `assets/js/data/content.js` | Families, chapters, golden rules, protocols, failures, glossary |
| `assets/js/data/patterns-*.js` | The 36 patterns as data (shape documented in `_sample.js`) |
| `tools/validate.mjs` | Data validator (`node tools/validate.mjs assets/js/data/patterns-*.js`) |

## Adding or editing a pattern
Edit the entry in `assets/js/data/patterns-*.js` following `_sample.js`, then run the validator.
