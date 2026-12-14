# Personal Portfolio Template

A modern, responsive, zero-build developer portfolio template combining the strongest sections and design patterns from both reference portfolios:

- **Zero build step required** — open `index.html` directly in a browser or serve with VS Code Live Server.
- **Single-file customization** — update [`data/portfolio-config.js`](data/portfolio-config.js) to populate your name, bio, skills, services, education, projects, certifications, and contact settings.
- **Dark / Light Mode + 3 Accent Themes** (`violet-amber`, `cyan-emerald`, `indigo-rose`) persisted in `localStorage`.
- **Interactive Features**:
  - Multi-role typing animation in the hero section
  - Category filter tabs for Projects (`All`, `Full-Stack`, `Frontend`, `UI/UX`, or any custom categories you add)
  - Certificate preview modal + online verification links
  - One-click email copy button + spam-protected contact form (`mailto`, `web3forms`, or `google-sheets`)

## Folder Structure

```text
portfolio-template/
├── index.html                  # Semantic page layout
├── data/
│   └── portfolio-config.js     # <-- Edit ONLY this file with your details
├── assets/
│   ├── css/
│   │   └── style.css           # Design system, responsive grids, themes
│   ├── img/                    # Optional: place your photo, project screenshots & certs here
│   └── js/
│       └── main.js             # Dynamic renderer & interactive UI logic
└── README.md
```

## Quick Start

1. Open `index.html` in your browser (or launch via VS Code Live Server).
2. Share your personal details (name, bio, education, skills, projects, certifications, links, and resume/photo) when ready, and `data/portfolio-config.js` can be populated automatically.
