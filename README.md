# Trishit Mukherjee · Research portfolio

This folder is ready to publish as a static GitHub Pages site. No Node, package manager or server-side rendering is required.

## Preview and publish

1. Unzip the archive. From the folder containing this README and index.html, run `python3 -m http.server 8000 --bind 127.0.0.1`.
2. Open http://127.0.0.1:8000/ in a browser. Use a local server so that all SVG icons and preferences work consistently. MathJax on the project pages loads from jsDelivr and needs an internet connection.
3. Copy the **contents** of the portfolio folder to the root of your existing trishitmg.github.io checkout. Keep your existing .git directory. Include the new research/, assets/icons/ and tools/ directories.
4. Review the changes, commit and push to the branch that publishes your site. The existing project URLs remain valid. The HTML is already generated; no build step is needed to publish this ZIP.
5. Check https://trishitmg.github.io/ after the Pages deployment completes. Refresh the browser if an old stylesheet is cached.

## Navigation

- The homepage shows previews in three ways. From 900px up, a card sits beside the list: hover or focus a row to change it, and click to open the project (on a touch screen the first tap changes the card, the second opens the project). Below 900px, tapping a row opens its preview in place, and "View project" opens the page. In a narrow window with a mouse, the card follows the pointer.
- Every project page uses the same template: title block, key figure, then sections, with an "On this page" list that is generated from the section headings.
- The two category headings open research/affinities.html and research/contractive.html. The latter lists CoSTA with ViSTA, then RED-CCD. ViSTA links to its own preprint, with no separate project page.
- Each project links back to its research category. The CUDA page keeps the #aggregation, #asymmetric, #symmetric, #parallel-reduction and #benchmarks anchors.
- The color button cycles white → sepia → dark. Sound is enabled by default and is attempted on first hover; any allowed gesture unlocks it if autoplay is blocked. Use the speaker to mute it. The browser stores both preferences. Reduced-motion mode skips the circular reveal.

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

1. Create a readable HTML file under projects/ from a similar existing page (see "Project page template" below). Update the title, metadata, paper links, equations, image descriptions, citation and related links. Keep the header, breadcrumb and footer elements.
2. Put the figures in a new folder under assets/. Keep plots in PNG or SVG and link to original PDFs where available.
3. Copy an entry in the appropriate works list in tools/research.json. The slug must be the project filename without .html. Set the key, title, authors, tag, summary, art, alt and links fields. Image paths start with assets/. Use trusted HTML for the authors field. To add a text-only project, edit the empty-art fallback in figure() in tools/build.py.
4. Run `python3 tools/build.py` from the portfolio folder. It writes index.html and both research pages. In projects/ it replaces the shared header, footer, breadcrumb and marked example blocks. It leaves the scientific contents intact.
5. Review the generated pages locally and commit them along with your data, tools and figures. Direct edits to generated parts will be replaced on the next rebuild.

### Project page template

Inside `<main class="wrap paper">`, in this order:

1. The breadcrumb and the `contents:start` / `contents:end` markers. The build fills both.
2. `section.detail-hero`: eyebrow, title, authors, affiliation, one-sentence summary, external links.
3. `figure.key-figure`: the one figure that explains the paper.
4. One `<section class="part" id="...">` per topic. Start it with a plain `<h2>` and, if you like, a one-line `<p class="claim">`. Each section needs an `id`; the build adds it to the "On this page" list.

Inside a section: `div.formula` for display equations, `figure.wide-figure` for figures, `.pair` or `.trio` for figures side by side, `ul.keypoints` for short findings, and `details.fold` for longer derivations. Folded parts open on click and when printing. Equations that are too wide for a phone shrink to fit, then scroll if they still do not.

## Assets and attribution

The site uses the supplied research figures, diagrams, arXiv wordmark, and CVs. The comparisons display saved results, not live inference. The CUDA figures and table show the supplied benchmarks; the eight-contribution reduction is a conceptual example. Edit the benchmark table in projects/neural-shift-cuda.html to update the paired timing bars. The interactive example computes a serial sum and a parallel tree from the same eight values; edit reduction_demo() in tools/build.py to change the inputs.

The bundled [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2) SVG icons are by Fonticons, Inc. under CC BY 4.0. See [the license](assets/icons/LICENSE.txt). Figures and papers retain their original rights.

## Research area introductions

Edit the introductions, captions and IEEE references in `tools/areas.py`. The numbers in square brackets refer to the order in each area's reference list. Run `python3 tools/build.py` to refresh both pages. Use the optional `home` block in `tools/research.json` for shorter homepage labels, summaries or links.

`research/fields.js` draws the two examples using the current theme. The flower is the 64 × 74 crop from the Two Fields sample. The generator encodes it in `assets/fields/flower.js` so the patch comparison also works when opened locally. The spiral applies a rotation of 0.52 radians and a scale of 0.86 at each step. These illustrate the concepts, not measured model outputs. Tap, use arrow keys, or pause the animation. With reduced motion enabled both start still.

The SAND diagram comes from `edge_pair()` in `tools/build.py`; keep the edges markers on its project page. The build refreshes that diagram and the existing CUDA demo between their respective markers.

## Customize fonts

Find the typography variables in the first `:root` block of `styles.css`. These are the central settings for the site:

| Variable | Controls |
| --- | --- |
| `--font-body` | All text and controls (bundled Host Grotesk) |
| `--font-heading` | Headings on every page; defaults to the body font |
| `--font-name` | The homepage name; defaults to the heading font |
| `--mono` | Project names, venues, breadcrumbs, code and timings (bundled Geist Mono) |
| `--font-logo` | Font used in the TM monogram |
| `--given-name-weight` | Weight of Trishit (700 by default) |
| `--family-name-weight` | Weight of Mukherjee (400 by default) |

To try a font installed on your computer, change these variables, for example `--font-name: Georgia, serif;`. Visitors must also have that font installed, otherwise the browser uses the next font in the list.

### Host your own fonts (recommended)

Download a licensed web font in WOFF2 format, with both regular and bold weights, or one variable font containing both. Put it in `assets/fonts/` in the repository. Add the following at the **very top** of `styles.css`, before the existing `:root` block. This example assumes a variable font named `inter-variable.woff2` (supply your own file):

```css
@font-face {
  font-family: "Inter";
  src: url("assets/fonts/inter-variable.woff2") format("woff2");
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
}
```

Then replace the corresponding settings inside the existing `:root` block, for example:

```css
--font-body: "Inter", sans-serif;
--font-heading: var(--font-body);
--font-name: var(--font-heading);
--given-name-weight: 700;
--family-name-weight: 400;
```

For static font files, use two `@font-face` rules with the same family name, respective `src` paths, and `font-weight: 400` and `font-weight: 700` (plus any additional styles and weights you actually use). WOFF2 is compact and well supported. Font URLs in CSS are relative to `styles.css`, so the same settings work on all project pages. No JavaScript or HTML changes are needed. Commit the font files with the stylesheet and keep any required license notice.

### Use Google Fonts instead

For a quick experiment, put this at the very top of `styles.css`, before `@font-face` or any other CSS rules:

```css
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap');
```

Set `--font-body: "Manrope", sans-serif;` in `:root`. You can choose a different heading font by loading that family too, then setting `--font-heading` or `--font-name` independently. This requires internet access to Google Fonts. You can also select a font on https://fonts.google.com/ and copy its CSS import. For production, self-hosting avoids the separate request to Google.

To adjust sizes, search for `.identity h1` (name), `body` (normal text), or `h1`, `h2`, `h3` (headings) in `styles.css`. The mobile rules near the bottom further adjust the name and layout. The portfolio uses `font-synthesis: none`, so pick real weights supported by the font if you want a distinct regular and bold name.

## Theme control and audio

The compact theme button cycles light (sun) → sepia (book) → dark (moon), using the same Font Awesome icon style as the rest of the site. The circular page reveal remains; browsers without View Transition support use the same control with an immediate palette change. Reduced-motion settings disable animation.

`theme.js` tries sound on the first hover, unlocks audio on any allowed mouse, touch or keyboard gesture, and plays short sounds on interactive controls. First-time visitors may need to click or tap anywhere before sound is audible: browsers can block audio before user activation, even with sound enabled by default. The speaker button remains a persistent mute preference. To allow hover sound from the first visit, the visitor must permit autoplay for the site in their browser (when supported). See https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay.
