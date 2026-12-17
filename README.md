# Shubham Kumar · Portfolio

[Open the portfolio](https://nothing0g.github.io/analyst/) · [Browse all nine projects](https://nothing0g.github.io/analyst/projects/)

This repository serves a static site from the root of the main branch on GitHub Pages. All page assets use relative links so the site can run under the /analyst/ project path.

## Local preview

Run `python -m http.server 8000` from the repository root, then open http://localhost:8000/. The checked-in HTML and vendor files work without a build.

## Updating the site

- Edit the project list in `projects/index.html`. Its order determines the Previous and Next links and the project picker.
- Run `npm ci` and `npm run build` to refresh the local GSAP files and regenerate the dock. Commit the generated pages together with any source changes.
- Check the hero, search, navigation and report controls at mobile and desktop widths in both themes. Keep the reduced-motion path usable.

The site uses vanilla JavaScript with GSAP, Lenis, Three.js and Vanta Fog. The font and library notices are included in the assets and vendor directories. The React integration is a development option and is not loaded by the website.

