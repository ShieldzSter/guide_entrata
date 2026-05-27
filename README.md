# Entrata End-User Guide

Static HTML5 end-user guide for Entrata training. The guide is designed for GitHub Pages and can be hosted from the repository root without a build step.

## Files

- `index.html` - the full guide content.
- `styles.css` - layout, responsive design, print styles, and theme styles.
- `app.js` - navigation sorting, section linking, search, workflow hotspots, tabs, video panels, theme toggle, and print controls.
- `assets/` - synthetic diagrams, sanitized training screenshots, facilities images, animated examples, and local training videos.
- `.nojekyll` - prevents GitHub Pages from running Jekyll processing.
- `404.html` - redirects unmatched GitHub Pages routes back to the guide.

## GitHub Pages

1. Upload these files to a GitHub repository.
2. In GitHub, open **Settings > Pages**.
3. Set **Source** to deploy from the default branch and choose the repository root.
4. Save and wait for GitHub Pages to publish the site.

## Notes

Entrata is configurable by company, property, module, and user role. Review the guide against your internal policies before publishing it as an official procedure.

Several included MP4 files are training assets. Each individual video is under GitHub's 100 MB per-file limit, but the full package is media-heavy. If GitHub upload or page loading becomes slow, host larger MP4 files externally and update the video links in `index.html`.
