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

The introductory links reveal the relevant publication even if it was
filtered out. Both navigation and publication filters have a sliding glass
indicator inspired by [Liquid Glass UI](https://liquidglass.onemorethink.dev/).
Drag the selected indicator, tap any label or use the keyboard. The
illustration's cube rotates on drag, click or arrow keys. The system motion
preference disables automatic movement and animated transitions.

Without JavaScript, links open the papers, PriDex demo, cover figures,
methods and citations directly. With scripting enabled, native dialogs show the gallery,
study overviews and copyable BibTeX. Each inline gallery has independent controls.
PriDex plays muted in view, showing each figure for 5.2 seconds after the
preceding video ends. The two IEEE galleries display a figure for 6.4 and
7.6 seconds respectively. Playback pauses outside the viewport, when the tab is hidden or
while a dialog is open. Reduced motion and data saver default to manual play.
Swipe or use the dots or arrow keys to choose a slide. Expand it to watch a video with
native controls or click a figure to zoom. Navigation inside the expanded
gallery is manual. Theme selection is stored locally. No analytics or
third-party embeds are used.

Before deploying, check keyboard navigation, touch, both themes, publication
filters, media playback and copying citations and the email address.

## Sources and maintenance

- [Feiyang Yang’s Google Scholar profile](https://scholar.google.com/citations?user=Va3lIYUAAAAJ&hl=en)
  is linked alongside Email and GitHub.
- PriDex title, authors and citation follow [arXiv:2611.21908](https://arxiv.org/abs/2611.21908).
  The real-robot clips are from [Yanghong Liu and the PriDex team](https://yanghong-liu.github.io/pridex.html#task-demos).
  [Pouring](https://yanghong-liu.github.io/assets/pridex-pouring.mp4),
  [plate cleaning](https://yanghong-liu.github.io/assets/pridex-cleaning.mp4)
  and [sweeping](https://yanghong-liu.github.io/assets/pridex-sweeping.mp4)
  are encoded at 960×540 without audio, retaining the original 3× speed.
  The posters are frames from those clips.
- The [PriDex source files](https://arxiv.org/src/2611.21908v1) contain
  `teaser_v3.pdf`, `Bimanual_Pipeline_Final.pdf` and `Four_Tasks_Compressed.pdf`.
  The gallery uses these as Figures 1, 2 and 3, rendered using the original
  PDF crop boxes at 2400 px wide and encoded as WebP. New media should come
  directly from the respective paper or authors' project.
- The IEEE papers use the records for [TBME 2026](https://doi.org/10.1109/TBME.2026.3651379)
  and [EMBC 2025](https://doi.org/10.1109/EMBC58623.2025.11254328).
  Figures were exported from PDFs supplied by Feiyang. The source PDFs are not hosted.
  - Han et al., TBME, © 2026 IEEE. Figures 7, 2, 5 and 8 show learned net slices,
    the control policy, sensor placement and joint trajectories.
  - Tian et al., EMBC, © 2025 IEEE. Figures 2, 1, 3 and 4 show the glove,
    backhand strokes, network and finger contributions. The 99.46% result
    follows the [abstract](https://pubmed.ncbi.nlm.nih.gov/41336695/) and
    Section III-C. The conclusion gives a different number. The data link
    is the public repository cited in Section II.
- Feiyang supplied the title of CPAC, first author Xinpan Meng and venue.
  The badge links to [AAAI 2027](https://aaai.org/conference/aaai/aaai-27/).
  The article anchor is `#cpac`. Older bookmarks still redirect to it.
- The existing decorative mechanical hand in the introduction is a generated
  illustration. No publication uses a generated illustration.
- The previous Software section is preserved in Git at `3c8d22e`. Its [Harbor](https://github.com/yangfeiyang-123/Harbor)
  icon and license are still in `assets/`. Inter and Source Serif 4 are hosted
  locally, with SIL Open Font Licenses in `assets/fonts/`.

## Deployment

Keep `CNAME` unchanged. Pushing to `main` triggers GitHub Pages and the
`Verify published website` workflow. Check both workflows for the exact
commit. The verifier compares the deployed page, CSS, JavaScript, fonts,
images and video to this checkout over HTTPS and HTTP with retries for
CDN propagation. HTTPS verification is required.
