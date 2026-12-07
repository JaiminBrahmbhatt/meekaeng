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
- **Fonts**: Instrument Sans and Inter from Google Fonts.
- **Images**: web-sized photos live in `assets/images/site/`; logos in `assets/images/logo/` (`meeka-logo.svg`, `meeka-logo-white.svg`, `meeka-mark.svg`).

Light/dark mode follows the visitor's device setting and remembers their choice. All motion turns off for visitors who ask their device to reduce motion.

Page links use clean URLs (`/about`, not `/about.html`). Vercel serves them through `"cleanUrls": true` in `vercel.json`, and old `.html` addresses redirect to the clean ones. For a local preview, use a static server that supports clean URLs, such as `npx serve`.

## Getting Started

### Prerequisites
- Node.js installed on your machine.

### Installation

1. Clone the repository:
```bash
git clone [https://github.com/JaiminBrahmbhatt/meekaeng.git](https://github.com/JaiminBrahmbhatt/meekaeng.git)

```

2. Navigate to the project folder:
```bash
cd meekaeng

```


3. Install dependencies (only needed for the local dev server):
```bash
npm install

```



### Development

Run `npm run dev` for a local Vite server, or `npx serve` to preview with clean URLs (`/about` instead of `/about.html`).

## Deployment

This is a static site. To deploy:

1. **Vercel/Netlify:** Connect this repository. The build command usually `npm run build` (if configured) or leave empty for simple static hosting.
2. **GitHub Pages:** Go to Settings -> Pages and select the `main` branch as the source.

## Contributing

1. Always work on the `dev` branch for changes.
2. Create a new branch from `dev`, make changes, and create a Pull Request (PR).
3. Once approved, merge into `dev`.
