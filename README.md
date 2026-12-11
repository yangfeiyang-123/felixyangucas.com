# Feiyang Yang’s academic homepage

[felixyangucas.com](https://felixyangucas.com/) is served from the root of
`yangfeiyang-123/felixyangucas.com` on GitHub Pages.

## Preview and check

```sh
python3 scripts/check.py
node --check script.js
python3 -m http.server 3000 --bind 127.0.0.1
```

Open http://127.0.0.1:3000. There is no build step or runtime dependency.
Edit the English content in `index.html`, layout in `styles.css`, and behavior in
`script.js`. Keep the existing section and project IDs for incoming links.

## Interaction and accessibility

The introductory links open the relevant research rows, including when a
filter has hidden one of them. The navigation, all research entries, paper,
video and BibTeX links work without JavaScript. With JavaScript, the video
and citation use native dialogs with keyboard dismissal. The video only
plays on request. The page follows the system color scheme until the reader
makes a local theme choice. Reduced motion disables animated transitions,
scrolling and the cube rotation. No analytics or third-party embeds are used.

Before deploying, check keyboard navigation, small screens, both themes,
project filtering, media playback and copying the citation and email address.

## Sources and maintenance

- The Scholar link searches for Feiyang Yang and the paper title. Replace it
  with a verified author profile URL and update the accessible name when available.
- PriDex title, authors and citation follow [arXiv:2611.21908](https://arxiv.org/abs/2611.21908).
  The pouring demonstration is from [Yanghong Liu and the PriDex team](https://yanghong-liu.github.io/pridex.html#task-demos).
  The [public clip](https://yanghong-liu.github.io/assets/pridex-pouring.mp4) is
  encoded at 960×540 without audio, retaining the original 3× playback speed.
  The poster is a frame from the same demonstration.
- MuscleMimic is ongoing work on motion learning. The
  [public simulation repository](https://github.com/yangfeiyang-123/badminton_racket_court_shuttlecock)
  covers badminton physics. The [G1 tools](https://github.com/yangfeiyang-123/humanoide_to_msk)
  cover motion reconstruction and retargeting. Neither entry claims a trained
  full-court badminton player.
- The mechanical hand and the other three research thumbnails are generated
  illustrations. The three thumbnails share `assets/research.webp`, with
  top, center and bottom crops in CSS. They depict concepts, not results.
  The earlier SVG diagrams remain available at their original paths.
- [Harbor](https://github.com/yangfeiyang-123/Harbor) supplies its app icon.
  See `assets/Harbor-LICENSE.txt`. Inter and Source Serif 4 are self-hosted
  Latin subsets from Fontsource, with SIL Open Font Licenses in `assets/fonts/`.

## Deployment

Keep `CNAME` unchanged. Pushing to `main` triggers GitHub Pages and the
`Verify published website` workflow. Check both workflows for the exact
commit. The verifier compares the deployed page, CSS, JavaScript, fonts,
images and video to this checkout over HTTPS and HTTP with retries for
CDN propagation. HTTPS verification is required.
