# Meeka Engineering Website

This is the official website codebase for Meeka Engineering. It is a multi-page static website built with plain HTML5, CSS and JavaScript, hosted on Vercel.

## Project Structure

The project consists of individual HTML files for each page located in the root directory:
- `index.html` - Home page
- `about.html` - About Us
- `service.html` - Overview of services
- `civil-structural.html`, `mechanical-piping.html`, etc. - Specific service pages

## Tech Stack

- **HTML5**: one file per page, no build step needed.
- **CSS**: `assets/css/site.css` holds the whole design system (colour tokens for light and dark mode, type, components, motion).
- **JavaScript**: `assets/js/site.js` handles the theme switch, menu, scroll effects, count-ups, project filters, case-study panel, before/after slider and the contact form (which opens a pre-filled email to Info@MeekaEng.com).
- **Fonts**: Instrument Sans and Inter, self-hosted in `assets/fonts/` (SIL Open Font License).
- **Images**: web-sized WebP photos live in `assets/images/site/`; the logo is inlined in each page's header and footer, `assets/images/logo/meeka-mark.svg` is the favicon and `Meeka-logo.svg` is the master artwork.

Light/dark mode follows the visitor's device setting and remembers their choice. All motion turns off for visitors who ask their device to reduce motion.

Page links use clean URLs (`/about`, not `/about.html`). Vercel serves them through `"cleanUrls": true` in `vercel.json`, and old `.html` addresses redirect to the clean ones. For a local preview, use a static server that supports clean URLs, such as `npx serve`.

## Getting Started

There is nothing to install or build. Clone the repository and open the folder:

```bash
git clone https://github.com/JaiminBrahmbhatt/meekaeng.git
cd meekaeng
```

To preview locally with clean URLs (`/about` instead of `/about.html`), run any static server that supports them, for example `npx serve`.

## Deployment

The site is hosted on Vercel and deploys automatically when `main` changes. `vercel.json` turns on clean URLs and sets browser caching: fonts are cached for a year, images for 30 days, CSS and JS for an hour (pages link them with a `?v=` version so updates show at once).

When you change `assets/css/site.css` or `assets/js/site.js`, also change the `?v=` value where the pages link them, so returning visitors get the new file straight away.

## Contributing

1. Always work on the `dev` branch for changes.
2. Create a new branch from `dev`, make changes, and create a Pull Request (PR).
3. Once approved, merge into `dev`.
