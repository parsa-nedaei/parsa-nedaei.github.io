# CRT Digital Identity Card

A retro CRT-inspired interactive digital identity card built with vanilla HTML, CSS and JavaScript. Designed for GitHub Pages.

## Features

- 3D flip card (click, tap, Enter or Space)
- CRT scanlines, subtle noise, phosphor glow and terminal styling
- Hover and focus interactions
- Responsive layout
- Reduced-motion support
- No build step or runtime dependencies

## Personalize before publishing

Edit `index.html` and replace:

- `YOUR_USERNAME` with your GitHub username
- `YOUR_LINKEDIN` with your LinkedIn profile slug
- `YOUR_EMAIL@example.com` with your public contact email
- The Google Scholar URL with your actual profile URL

You can also change the name, academic affiliation, education and interests in the card markup.

The portrait area is currently an initials-based placeholder. To use a photo, replace the `.portrait` contents with an `<img>` and add suitable styling in `style.css`.

## Publish with GitHub Pages

1. Create a GitHub repository. For a profile-linked site, use `YOUR_USERNAME.github.io`; otherwise any repository works.
2. Upload `index.html`, `style.css`, `script.js` and this README to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for the deployment. Your site will be available at `https://YOUR_USERNAME.github.io/` for the special repository, or `https://YOUR_USERNAME.github.io/REPOSITORY/` for a project repository.

## Local preview

Open `index.html` in a browser. No server is required for this static page.

## Accessibility and privacy

The card can be flipped by keyboard, and reduced-motion preferences are respected. Only publish contact details and personal information you are comfortable making public. External profile links are placeholders until you replace them.
