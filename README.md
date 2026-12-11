<div align="center">

# Selva N | Developer Portfolio

My personal portfolio: who I am, what I build, and how to reach me.

[![Live site](https://img.shields.io/badge/Live-selva2807.netlify.app-22d3ee?style=for-the-badge&logo=netlify&logoColor=22d3ee&labelColor=0a1128)](https://selva2807.netlify.app)

<a href="https://selva2807.netlify.app"><img src="docs/preview.jpg" width="100%" alt="Screenshot of the portfolio home page" /></a>

</div>

## About

A responsive single-page portfolio built with plain **HTML, CSS and JavaScript** and no framework or build step. It covers my background as a Full Stack Developer (Laravel, PHP, JavaScript, MySQL), my experience, featured projects, education and contact details.

## Features

- **Light and dark themes** with a toggle; the choice is saved in `localStorage`
- **Animated hero** with an interactive canvas background and a typing effect
- **Interactive 3D tech sphere** on canvas, with skill cards as an accessible fallback
- **Experience timeline** and **project cards** with detail modals
- **Terminal-style section** for browsing the content as commands
- **Downloadable resume** (`selvaa.pdf`)
- **Accessibility:** skip link, ARIA labels, and support for `prefers-reduced-motion`
- **Responsive** layout for desktop, tablet and mobile

## Sections

`Hero` · `About` · `Skills` · `Experience` · `Projects` · `Terminal` · `Education` · `Contact`

## Tech stack

| | |
| --- | --- |
| Markup and styling | HTML5, CSS3 (custom properties, grid, flexbox) |
| Scripting | Vanilla JavaScript, Canvas 2D API |
| Fonts and icons | Google Fonts (Inter, Space Grotesk, JetBrains Mono), Font Awesome |
| Hosting | Netlify |

## Project structure

```text
Portfolio/
├── index.html     # page markup and content
├── style.css      # theme, layout and animations
├── script.js      # theme toggle, canvas effects, modals, terminal, reveals
├── assets/        # profile images
├── selvaa.pdf     # resume
└── docs/          # README preview image
```

## Run locally

No build step is needed. Clone the repository and open `index.html`, or serve the folder:

```bash
git clone https://github.com/selva-official/Portfolio.git
cd Portfolio
npx serve .        # or: python -m http.server 8000
```

## Contact

- **LinkedIn:** [linkedin.com/in/selva-n](https://linkedin.com/in/selva-n)
- **GitHub:** [github.com/selva-official](https://github.com/selva-official)
- **Email:** [selvaebi143@gmail.com](mailto:selvaebi143@gmail.com)
