# Feiyang Yang 杨飞洋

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
preceding video ends. CPAC shows each figure for 8.1 seconds.
The two IEEE galleries display a figure for 6.4 and
7.6 seconds respectively. Playback pauses outside the viewport, when the tab is hidden or
while a dialog is open. Reduced motion and data saver default to manual play.
Swipe or use the dots or arrow keys to choose a slide. Expand it to watch a video with
native controls or click a figure to zoom. Navigation inside the expanded
gallery is manual. Theme selection is stored locally. No analytics or
third-party embeds are used.

Before deploying, check keyboard navigation, touch, both themes, publication
filters, media playback and copying citations and the email address.

## Software videos

Select the finished exports and run the commands below from this checkout.
The optional importer requires Python 3 and FFmpeg with libx264 and libwebp.

```sh
python3 scripts/import_promo.py harbor "/path/to/Harbor demo.mov"
python3 scripts/import_promo.py margin "/path/to/Margin demo.mp4"
python3 scripts/check.py
```

Each import replaces the app's icon in its row with a muted preview. The
script writes a web MP4 and WebP frame to `assets/` and updates `index.html`.
Use `--poster-time 00:00:04.5` to choose a frame. Original files stay local.
Check both clips, including their audio, before committing. The importer
does not publish the changes. The expanded player has native audio controls.

## Sources and maintenance

- [Feiyang Yang’s Google Scholar profile](https://scholar.google.com/citations?user=Va3lIYUAAAAJ&hl=en)
  is linked alongside Email and GitHub.
- Keep the published order in author lists and BibTeX. Contribution markers
  belong only on the displayed bylines. PriDex groups the two pairs of
  equal contributors as co-first and co-second, followed by Feiyang as third.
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
- CPAC’s author order and acceptance were verified in the AAAI 2027 author console.
  The BibTeX records the accepted paper. Update both `assets/cpac.bib` and the
  citation in `index.html` when the proceedings assign a DOI and page numbers.
  The venue links to [AAAI 2027](https://aaai.org/conference/aaai/aaai-27/).
  The article anchor is `#cpac`. Older bookmarks still redirect to it.
  The gallery opens with the robot tasks (Figure 3), followed by the method
  (Figure 2), stamping example (Figure 1), action errors (Figure 4) and
  attention maps (Figure 5). The results dialog uses Tables 1 and 2. The
  original manuscript and private review links are excluded from this site.
- The existing decorative mechanical hand in the introduction is a generated
  illustration. No publication uses a generated illustration.
- [Software](https://felixyangucas.com/#software) follows Publications. The
  [Harbor](https://github.com/yangfeiyang-123/Harbor) download points directly to
  the official Apple silicon DMG. When upgrading, verify the release checksum
  and update the version, file size, installation guide and download URL together.
  Harbor’s icon and license are in `assets/`. Margin currently links to email
  for download inquiries.
- Inter and Source Serif 4 are hosted locally, with SIL Open Font Licenses in
  `assets/fonts/`. The small
  `name.woff2` file is a Noto Serif CJK SC subset for 杨飞洋.

## Deployment

Keep `CNAME` unchanged. Pushing to `main` triggers GitHub Pages and the
`Verify published website` workflow. Check both workflows for the exact
commit. The verifier compares the deployed page, CSS, JavaScript, fonts,
images and video to this checkout over HTTPS and HTTP with retries for
CDN propagation. HTTPS verification is required.
