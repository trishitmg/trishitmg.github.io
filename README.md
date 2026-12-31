# Trishit Mukherjee · Research portfolio

This folder is ready to publish as a static GitHub Pages site. No Node, package manager or server-side rendering is required.

## Preview and publish

1. Unzip the archive. From the folder containing this README and index.html, run `python3 -m http.server 8000 --bind 127.0.0.1`.
2. Open http://127.0.0.1:8000/ in a browser. Use a local server so that all SVG icons and preferences work consistently. MathJax on the project pages loads from jsDelivr and needs an internet connection.
3. Copy the **contents** of the portfolio folder to the root of your existing trishitmg.github.io checkout. Keep your existing .git directory. Include the new research/, assets/icons/ and tools/ directories.
4. Review the changes, commit and push to the branch that publishes your site. The existing project URLs remain valid. The HTML is already generated; no build step is needed to publish this ZIP.
5. Check https://trishitmg.github.io/ after the Pages deployment completes. Refresh the browser if an old stylesheet is cached.

## Navigation

- The homepage combines a compact list and a single live preview. Hover or focus a row to see the preview. Click or tap the name to open the full project directly.
- The two category headings open research/affinities.html and research/contractive.html. The latter lists CoSTA with ViSTA, then RED-CCD. ViSTA links to its own preprint, with no separate project page.
- Each project links back to its research category. The CUDA page keeps the #aggregation, #asymmetric, #symmetric, #parallel-reduction and #benchmarks anchors.
- The color button cycles white → sepia → dark. Sound is enabled by default after the browser allows audio playback. Use the speaker to mute it. The browser stores both preferences. Reduced-motion mode skips the circular reveal.

## Edit the site

| Change | Where to edit |
| --- | --- |
| Project order, short summaries, preview image paths and resource links | tools/research.json, then rebuild |
| Intro, profiles, email, about, common navigation and footer | tools/build.py, then rebuild |
| Paper text, equations, comparisons, author details and citations | projects/*.html, inside the main element below the breadcrumbs |
| Light, sepia and dark colors, typography, breakpoints | styles.css |
| Theme transitions, remembered preferences, sound effects | theme.js |
| Preview selection, image comparisons, zoom, citation copy, reduction rounds | site.js |
| One-page and full CV | Replace the two same-named PDF files in assets/ |

### Add a project

1. Create a readable HTML file under projects/ from a similar existing page. Update the title, metadata, paper links, equations, image descriptions, citation and related links. Keep the header, breadcrumb and footer elements.
2. Put the figures in a new folder under assets/. Keep plots in PNG or SVG and link to original PDFs where available.
3. Copy an entry in the appropriate works list in tools/research.json. The slug must be the project filename without .html. Set the key, title, authors, tag, summary, art, alt and links fields. Image paths start with assets/. Use trusted HTML for the authors field. To add a text-only project, edit the empty-art fallback in figure() in tools/build.py.
4. Run `python3 tools/build.py` from the portfolio folder. It writes index.html and both research pages. In projects/ it replaces only the shared header, footer and breadcrumb. It leaves the scientific contents intact.
5. Review the generated pages locally and commit them along with your data, tools and figures. Direct edits to generated parts will be replaced on the next rebuild.

## Assets and attribution

The site uses the supplied research figures, diagrams, arXiv wordmark, and CVs. The comparisons display saved results, not live inference. The CUDA figures and table show the supplied benchmarks; the eight-contribution reduction is a conceptual example. Update the table and all three SVG theme versions together when adding measurements.

The bundled [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2) SVG icons are by Fonticons, Inc. under CC BY 4.0. See [the license](assets/icons/LICENSE.txt). Figures and papers retain their original rights.
