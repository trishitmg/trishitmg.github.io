"""Regenerate the homepage, category pages and shared navigation. Python 3.9+."""
import base64
import json
import re
from pathlib import Path
from html import escape
from textwrap import indent
from areas import areas

ROOT = Path(__file__).resolve().parent.parent
groups = json.loads((ROOT / 'tools/research.json').read_text())
email = 'mukherjeetrishit@gmail.com'
profiles = [
    ('google-scholar', 'Scholar', 'https://scholar.google.com/citations?user=BuKyttQAAAAJ&hl=en'),
    # ('orcid', 'ORCID', 'https://orcid.org/0009-0000-1849-9290'),
    ('github', 'GitHub', 'https://github.com/trishitmg'),
    ('twitter', 'Twitter', 'https://twitter.com/trishit360'),
    ('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/trishit360/'),
    ('envelope', 'Email', 'mailto:' + email)
]


def icon(name):
    return f'<i class="fa fa-{name}" aria-hidden="true"></i>'


def header(prefix=''):
    home = prefix + 'index.html'
    return f"""<header class="header">
      <div class="wrap header-inner">
        <a class="brand" href="{home}" aria-label="Trishit Mukherjee home">
          <span class="monogram">TM</span>
          <span>{"IISc · Bengaluru" if not prefix else "Trishit Mukherjee"}</span>
        </a>
        <nav class="nav" aria-label="Main navigation">
          <a href="{home}#research">Research</a>
          <a href="{home}#about">About</a>
          <a href="{prefix}assets/trishit-mukherjee-cv.pdf">CV</a>
          <a class="contact-link" href="{home}#contact">Contact</a>
          <div class="preferences">
            <button type="button" data-sound aria-pressed="true" aria-label="Sound effects">
              {icon('volume-high')}
            </button>
            <button type="button" data-theme-toggle aria-label="Switch color theme">
              {icon('sun')}
            </button>
          </div>
        </nav>
      </div>
    </header>"""


def footer():
    return """<footer class="footer">
      <div class="wrap footer-inner">
        <span>© 2026 Trishit Mukherjee</span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>"""


def page(title, description, body, prefix='', field=''):
    field_script = ''
    if field in ('affinities', 'home'):
        field_script += f'\n    <script src="{prefix}assets/fields/flower.js" defer></script>'
    if field:
        field_script += f'\n    <script src="{"research/" if field == "home" else ""}fields.js" defer></script>'
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{escape(title)}</title>
    <meta name="description" content="{escape(description)}">
    <meta property="og:title" content="{escape(title)}">
    <meta property="og:description" content="{escape(description)}">
    <meta property="og:type" content="website">
    <link rel="icon" href="{prefix}assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="{prefix}styles.css">
    <script src="{prefix}theme.js"></script>
    <script src="{prefix}site.js" defer></script>{field_script}
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
    {header(prefix)}
    <main class="wrap" id="main">
{indent(body, '      ')}
    </main>
    {footer()}
  </body>
</html>
"""


def resources(work, prefix=''):
    links = []
    for label, url in work['links'].items():
        text = escape(label)
        style = 'button'
        if label.endswith('arXiv'):
            style += ' arxiv'
            text = text.replace('arXiv', f'<img class="arxiv-logo" src="{prefix}assets/arxiv-logo.svg" alt="arXiv" width="62" height="28">')
        elif label == 'Code':
            text = icon('github') + ' Code'
        elif 'publication' in label:
            style += ' primary'
        links.append(f'<a class="{style}" href="{escape(url)}">{text}</a>')
    return '\n'.join(links)


def reduction_demo(interactive=True):
    """Eight sample contributions; site.js computes every intermediate sum."""
    if not interactive:
        return """<span class="cuda-thumbnail" aria-hidden="true">
  <span>Serial <b>7 steps</b></span>
  <i></i>
  <span>Parallel <b>3 rounds</b></span>
  <i></i>
</span>"""
    return """<div class="cuda-demo" data-reduction data-values="3 1 4 2 5 3 2 4">
  <div class="cuda-controls" hidden>
    <button type="button" class="button primary" data-run>Run both</button>
    <button type="button" class="button" data-step>Step</button>
  </div>
  <p class="cuda-status" role="status">Eight contributions. The serial loop takes seven additions in sequence; the parallel tree takes three rounds.</p>
  <div class="cuda-plots" aria-hidden="true"></div>
</div>"""


def figure(work, prefix=''):
    if work['slug'] == 'neural-shift-cuda':
        return reduction_demo(False)
    if work['art']:
        themed = ' data-themed' if work['art'].startswith('assets/nsc/') else ''
        return f"""<img{themed} src="{prefix}{work['art']}" alt="{escape(work['alt'])}">"""
    if work['slug'] == 'sand':
        return edge_pair()
    return f'<span>{escape(work["key"])}</span>'


def edge_pair():
    return """<span class="edge-pair" role="img" aria-label="Pixel j influences i more strongly than i influences j.">
  <span class="pixel">j</span>
  <span class="arrows">
    <span>W<sub>ij</sub></span>
    <span>W<sub>ji</sub></span>
  </span>
  <span class="pixel">i</span>
</span>"""


def listing(g, n):
    rows = []
    for w in g['works']:
        slug = w['slug']
        rows.append(f"""  <a class="work-row" href="projects/{slug}.html" data-work="{slug}">
    <span>{escape(w['key'])}</span>
    <span class="venue">{escape(w['tag'])}</span>
    {icon('arrow-right')}
  </a>""")
    return f"""<section class="group" id="{g['id']}">
  <h2>
    <a class="group-link" href="research/{g['id']}.html" data-work="{g['id']}">
      <!-- <span class="number">{n:02}</span> -->
      {escape(g['short'])}
      {icon('arrow-right')}
    </a>
  </h2>
{chr(10).join(rows)}
</section>"""


def field(g, caption_id='field-caption'):
    """The interactive example for one research area, drawn by research/fields.js."""
    area = areas[g['id']]
    return f"""<figure class="field" data-field="{g['id']}" hidden>
  <div class="field-bar">
    <span class="eyebrow">{area['label']}</span>
    <button type="button" data-play>Pause</button>
  </div>
  <canvas width="480" height="300" tabindex="0" aria-label="{area['alt']} Use arrow keys to move." aria-describedby="{caption_id}"></canvas>
  <figcaption id="{caption_id}">{area['caption']}</figcaption>
</figure>"""


def area_preview(g):
    """Homepage card for a research area heading."""
    return f"""<article data-preview="{g['id']}" hidden>
{indent(field(g, 'caption-' + g['id']), '  ')}
  <h2>{escape(g['title'])}</h2>
  <div class="link-row">
    <a class="open" href="research/{g['id']}.html">View research area {icon('arrow-right')}</a>
  </div>
</article>"""


def preview(w, initial):
    slug = w['slug']
    visual = (reduction_demo() if slug == 'neural-shift-cuda' else
              f'<a class="visual {slug}" href="projects/{slug}.html" tabindex="-1" aria-hidden="true">\n'
              f'{indent(figure(w), chr(32) * 2)}\n</a>')
    return f"""<article data-preview="{slug}"{'' if initial else ' hidden'}>
  <div class="meta">
    <span>{escape(w['tag'])}</span>
    <span>{escape(w['key'])}</span>
  </div>
{indent(visual, '  ')}
  <h2>{escape(w['title'])}</h2>
  <p>{escape(w['summary'])}</p>
  <div class="link-row">
    <a class="open" href="projects/{slug}.html">View project {icon('arrow-right')}</a>
{indent(resources(w), '    ')}
  </div>
</article>"""


def contents(body):
    """The "On this page" list: one link per section, in order, using the section headings."""
    parts = re.findall(r'<section class="part" id="([^"]+)">.*?<h2>(.*?)</h2>', body, flags=re.S)
    items = '\n'.join(f'    <li><a href="#{key}">{title}</a></li>' for key, title in parts)
    return f"""<nav class="contents" aria-label="On this page">
  <button type="button" aria-expanded="false">On this page</button>
  <ol>
{items}
  </ol>
</nav>"""


def homepage():
    socials = '\n'.join(f'<a href="{escape(url)}">{icon(key)} {label}</a>' for key, label, url in profiles)
    if not any(key == 'orcid' for key, _, _ in profiles):
        socials += '\n<!-- <a href="https://orcid.org/YOUR-ORCID-ID"><i class="fa fa-orcid" aria-hidden="true"></i> ORCID</a> -->'
    home_groups = [dict(g, works=[dict(w, **w.get('home', {})) for w in g['works']]) for g in groups]
    lists = '\n'.join(listing(g, i) for i, g in enumerate(home_groups, 1))
    works = [w for g in home_groups for w in g['works']]
    cards = '\n'.join([preview(w, i == 0) for i, w in enumerate(works)] + [area_preview(g) for g in groups])
    body = f"""<div class="workbench">
  <div>
    <section class="identity">
      <h1><span class="given-name">Trishit</span> <span class="family-name">Mukherjee</span></h1>
      <p class="role">Junior Research Fellow · LISA, IISc Bengaluru</p>
      <p>I study how to make image reconstruction with learned denoisers stable and provably convergent.</p>
      <nav class="profiles" aria-label="Academic and social profiles">
{indent(socials,'        ')}
      </nav>
    </section>
    <div id="research">
{indent(lists, '      ')}
    </div>
  </div>
  <aside class="preview" aria-label="Selected project">
{indent(cards,'    ')}
  </aside>
</div>
<section id="about" class="profile-section">
  <h2>About</h2>
  <div>
    <p>I work with <a href="https://sites.google.com/site/kunalnchaudhury/home">Prof. Kunal N. Chaudhury</a> at the Lab for Imaging Sciences and Algorithms, Department of Electrical Engineering, Indian Institute of Science, Bengaluru.</p>
    <p>My research combines operator theory, optimization and deep learning for inverse imaging. I also develop GPU implementations in PyTorch, C++ and CUDA.</p>
    <p>I completed my M.Tech. in Artificial Intelligence at IISc and my B.E. in Computer Science and Engineering at Jadavpur University.</p>
    <div class="link-row">
      <!-- <a class="button" href="assets/trishit-mukherjee-cv.pdf">{icon('file-lines')} One-page CV</a> -->
      <a class="button" href="assets/trishit-mukherjee-full-cv.pdf">{icon('file-lines')} Full CV</a>
    </div>
  </div>
</section>
<section id="contact" class="profile-section">
  <h2>Contact</h2>
  <div>
    <p>I welcome research discussions, collaborations and PhD opportunities in inverse problems, computational imaging and theoretically grounded computer vision.</p>
    <a class="open" href="mailto:{email}">{icon('envelope')} {email}</a>
  </div>
</section>"""
    return page('Trishit Mukherjee · Computational imaging', 'Research on learned denoisers, stable image reconstruction and GPU acceleration at IISc Bengaluru.', body, field='home')


def category(g, number):
    cards = []
    for w in g['works']:
        slug = w['slug']
        url = f'../projects/{slug}.html'
        authors = f"""    <p class="authors">{w['authors']}</p>\n""" if w['authors'] else ''
        cards.append(f"""<article class="entry" id="{slug}">
  <a class="visual {slug}" href="{url}" aria-label="Open {escape(w['key'])}">
{indent(figure(w, '../'), '    ')}
  </a>
  <div>
    <p class="eyebrow">{escape(w['key'])} · {escape(w['tag'])}</p>
    <h2><a href="{url}">{escape(w['title'])}</a></h2>
{authors}    <p>{escape(w['summary'])}</p>
    <div class="link-row">
      <a class="open" href="{url}">View project {icon('arrow-right')}</a>
{indent(resources(w, '../'), '      ')}
    </div>
  </div>
</article>""")
    area = areas[g['id']]
    refs = []
    for n, (authors, title, url, source) in enumerate(area['refs'], 1):
        refs.append(f"""    <li id="ref-{n}">
      {escape(authors) + ', ' if authors else ''}“<a href="{escape(url)}">{escape(title)}</a>,” {source}
    </li>""")

    def cite(match):
        n = int(match.group(1))
        title = area['refs'][n - 1][1]
        return f'<a class="cite" href="#ref-{n}" title="{escape(title)}">[{n}]</a>'

    paragraphs = '\n'.join('      <p>' + re.sub(r'\[(\d+)\]', cite, escape(p)) + '</p>'
                           for p in area['paragraphs'])
    other = groups[1-number]
    body = f"""<p class="breadcrumbs">
  <a href="../index.html#research">Research</a> / {escape(g['short'])}
</p>
<section class="detail-hero">
  <h1>{escape(g['title'])}</h1>
  <div class="area-intro">
    <div>
      <h2>{escape(area['question'])}</h2>
{paragraphs}
    </div>
{indent(field(g), '    ')}
  </div>
</section>
{chr(10).join(cards)}
<section class="references" id="references">
  <h2>References</h2>
  <ol>
{chr(10).join(refs)}
  </ol>
</section>
<div class="related">
  <a href="{other['id']}.html">{escape(other['short'])} →</a>
</div>"""
    return page(g['short']+' · Trishit Mukherjee', g['intro'], body, '../', g['id'])


if __name__ == '__main__':
    (ROOT / 'research').mkdir(exist_ok=True)
    # The small embedded copy permits canvas pixel reads without a web server.
    flower = ROOT / 'assets/fields/flower.png'
    data = base64.b64encode(flower.read_bytes()).decode('ascii')
    flower.with_suffix('.js').write_text(f'// Generated from flower.png by tools/build.py.\nwindow.fieldPhoto = "data:image/png;base64,{data}";\n')
    for number, group in enumerate(groups):
        for work in group['works']:
            project = ROOT / 'projects' / (work['slug'] + '.html')
            body = project.read_text()
            crumb = f"""<p class="breadcrumbs">
        <a href="../index.html#research">Research</a> /
        <a href="../research/{group['id']}.html">{escape(group['short'])}</a> /
        {escape(work['key'])}
      </p>"""
            for tag, replacement in [('header', header('../')), ('footer', footer()), ('p class="breadcrumbs"', crumb)]:
                body = re.sub(f'<{tag}[^>]*>.*?</{tag.split()[0]}>', lambda _: replacement, body, count=1, flags=re.S)
            block = '<!-- contents:start -->\n' + indent(contents(body), '      ') + '\n      <!-- contents:end -->'
            body = re.sub(r'<!-- contents:start -->.*?<!-- contents:end -->', lambda _: block, body, flags=re.S)
            if work['slug'] == 'sand':
                block = '<!-- edges:start -->\n' + indent(edge_pair(), '        ') + '\n        <!-- edges:end -->'
                body = re.sub(r'<!-- edges:start -->.*?<!-- edges:end -->', lambda _: block, body, flags=re.S)
            if work['slug'] == 'neural-shift-cuda':
                block = '<!-- reduction:start -->\n' + indent(reduction_demo(), '          ') + '\n          <!-- reduction:end -->'
                body = re.sub(r'<!-- reduction:start -->.*?<!-- reduction:end -->', lambda _: block, body, flags=re.S)
            project.write_text(body)
        (ROOT / 'research' / (group['id'] + '.html')).write_text(category(group, number))
    (ROOT / 'index.html').write_text(homepage())

