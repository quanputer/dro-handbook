#!/usr/bin/env python3
"""Generate route-driven site artifacts from deploy/routes.json and validate metadata/links.

Outputs (committed to the repo so static hosting serves them without a build step):
  - sitemap.xml     : canonical 200 indexable pages on the primary host only
  - robots.txt      : preserves Cloudflare content-signal header and adds Sitemap:
  - _redirects      : 301 canonicalisation of legacy .html and trailing-slash paths

Usage: python3 build.py [--check-only]
"""
import json, os, re, sys, html

ROOT = os.path.dirname(os.path.abspath(__file__))
ROUTES = json.load(open(os.path.join(ROOT, 'deploy/routes.json'), encoding='utf-8'))
SITE = ROUTES['site']
PAGES = ROUTES['pages']

CONTENT_SIGNALS = """# As a condition of accessing this website, you agree to abide by the following
# content signals:

# (a)  If a content-signal = yes, you may collect content for the corresponding
#      use.
# (b)  If a content-signal = no, you may not collect content for the
#      corresponding use.
# (c)  If the website operator does not include a content signal for a
#      corresponding use, the website operator neither grants nor restricts
#      permission via content signal with respect to the corresponding use.

# The content signals and their meanings are:

# search:   building a search index and providing search results (e.g., returning
#           hyperlinks and short excerpts from your website's contents). Search does not
#           include providing AI-generated search summaries.
# ai-input: inputting content into one or more AI models (e.g., retrieval
#           augmented generation, grounding, or other real-time taking of content for
#           generative AI search answers).
# ai-train: training or fine-tuning AI models.

# ANY RESTRICTIONS EXPRESSED VIA CONTENT SIGNALS ARE EXPRESS RESERVATIONS OF
# RIGHTS UNDER ARTICLE 4 OF THE EUROPEAN UNION DIRECTIVE 2019/790 ON COPYRIGHT
# AND RELATED RIGHTS IN THE DIGITAL SINGLE MARKET.
"""


def sitemap_xml():
    urls = []
    for p in PAGES:
        for lang in ('en', 'zh'):
            urls.append(SITE + p[lang]['path'])
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    lines += ['  <url><loc>' + html.escape(u) + '</loc></url>' for u in urls]
    lines.append('</urlset>')
    return '\n'.join(lines) + '\n'


def robots_txt():
    return CONTENT_SIGNALS + '\nSitemap: ' + SITE + '/sitemap.xml\n'


def redirects_txt():
    lines = ['# Canonicalise legacy HTML and trailing-slash paths in one permanent hop.',
             '# Host-level alias redirects (www, five subdomains, workers.dev) are configured',
             '# in Cloudflare Redirect Rules / DNS; see deploy/redirect-rules.md.']
    seen = set()
    for r in ROUTES['legacy_redirects']:
        rule = f"{r['from']}  {r['to']}  {r['status']}"
        if rule not in seen:
            seen.add(rule)
            lines.append(rule)
    for p in PAGES:
        for lang in ('en', 'zh'):
            path, filename = p[lang]['path'], p[lang]['file']
            html_path = '/' + filename
            if html_path != path:
                rule = f'{html_path}  {path}  301'
                if rule not in seen:
                    seen.add(rule)
                    lines.append(rule)
            if path != '/' and not path.endswith('/'):
                rule = f'{path}/  {path}  301'
                if rule not in seen:
                    seen.add(rule)
                    lines.append(rule)
    return '\n'.join(lines) + '\n'


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def validate():
    errors = []
    canonical_paths = {}
    for p in PAGES:
        for lang in ('en', 'zh'):
            loc = p[lang]
            canonical_paths[loc['path']] = loc['file']
            path = os.path.join(ROOT, loc['file'])
            if not os.path.isfile(path):
                errors.append(f'missing file: {loc["file"]}')
                continue
            s = read(loc['file'])
            expected_lang = 'en' if lang == 'en' else 'zh-CN'
            en_path, zh_path = p['en']['path'], p['zh']['path']
            checks = [
                (f'<html lang="{expected_lang}">', 'html lang'),
                ('<title>' + html.escape(loc['title']) + '</title>', 'title'),
                ('<meta name="description" content="' + html.escape(loc['description']) + '">', 'description'),
                ('<link rel="canonical" href="' + SITE + loc['path'] + '">', 'canonical'),
                ('<link rel="alternate" hreflang="en" href="' + SITE + en_path + '">', 'hreflang en'),
                ('<link rel="alternate" hreflang="zh-CN" href="' + SITE + zh_path + '">', 'hreflang zh-CN'),
                ('<link rel="alternate" hreflang="x-default" href="' + SITE + en_path + '">', 'hreflang x-default'),
            ]
            for needle, label in checks:
                if needle not in s:
                    errors.append(f'{loc["file"]}: mismatch {label}')
            if len(re.findall(r'<link[^>]+rel="canonical"', s)) != 1:
                errors.append(f'{loc["file"]}: must have exactly one canonical')
            # language switch must point at counterpart canonical paths
            if f'href="{en_path}" lang="en"' not in s or f'href="{zh_path}" lang="zh-CN"' not in s:
                errors.append(f'{loc["file"]}: language switch does not use canonical paths')
    # internal links: root-relative hrefs must map to a route or a static file
    static_files = set()
    for dirpath, _, files in os.walk(ROOT):
        if '.git' in dirpath.split(os.sep):
            continue
        for fn in files:
            rel = '/' + os.path.relpath(os.path.join(dirpath, fn), ROOT)
            static_files.add(rel)
    for p in PAGES:
        for lang in ('en', 'zh'):
            loc = p[lang]
            s = read(loc['file'])
            for href in re.findall(r'href="(/[^"#?]*)"', s):
                if href in canonical_paths or href in static_files or (href + '.html') in static_files or os.path.join(href.lstrip('/'), 'index.html') in static_files:
                    continue
                errors.append(f'{loc["file"]}: unresolved internal href {href}')
    return errors, canonical_paths


def main():
    check_only = '--check-only' in sys.argv
    if not check_only:
        for name, content in [('sitemap.xml', sitemap_xml()), ('robots.txt', robots_txt()), ('_redirects', redirects_txt())]:
            with open(os.path.join(ROOT, name), 'w', encoding='utf-8') as f:
                f.write(content)
            print('generated', name)
    errors, canonical_paths = validate()
    if errors:
        print('VALIDATION FAILED:')
        for e in errors:
            print(' -', e)
        sys.exit(1)
    print(f'VALIDATION OK: {len(canonical_paths)} canonical pages, routes.json ↔ head/links consistent')


if __name__ == '__main__':
    main()
