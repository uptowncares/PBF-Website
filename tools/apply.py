#!/usr/bin/env python3
"""Applies the 2027 experience layer to the Peggy Beatrice Foundation site.
Safe to run more than once: every insert sits between PBF-PLUS markers and is replaced, never duplicated.
Usage: python3 tools/apply.py"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "frontend/public/src"
SEC = ROOT / "tools/sections"
PAGES = ["index", "about", "programs", "gallery", "contact", "donate", "volunteer", "more-info"]
DESC = {
    "index": "The Peggy Beatrice Foundation restores communities one family at a time through Serve-A-Soul, Hydrate With Heart, A Creative Wonderland and seasonal outreach in Los Angeles since 2013.",
    "about": "The mission, vision and founder of the Peggy Beatrice Foundation.",
    "programs": "Serve-A-Soul, Hydrate With Heart, A Creative Wonderland, Backpack To School, Thanksgiving Love Baskets, Christmas Joy and Evening of Elegance.",
    "gallery": "Photos and videos from the Peggy Beatrice Foundation's journey since 2013.",
    "contact": "Contact the Peggy Beatrice Foundation.",
    "donate": "Donate to the Peggy Beatrice Foundation.",
    "volunteer": "Volunteer with the Peggy Beatrice Foundation at Serve-A-Soul.",
    "more-info": "More information about the Peggy Beatrice Foundation.",
    "impact": "Our impact since 2013: the journey, the programs and what comes next.",
    "get-involved": "Volunteer, sponsor, donate supplies, host a hydration station or join the Peggy Beatrice Foundation social media team.",
}

def mark(name, html):
    return f"<!-- PBF-PLUS:{name}:START -->\n{html}\n<!-- PBF-PLUS:{name}:END -->"

def put(s, name, html, before):
    """Insert html before the anchor text, or replace an earlier insert with the same name."""
    block = mark(name, html)
    pat = re.compile(rf"<!-- PBF-PLUS:{re.escape(name)}:START -->.*?<!-- PBF-PLUS:{re.escape(name)}:END -->", re.S)
    if pat.search(s):
        return pat.sub(lambda m: block, s)
    i = s.find(before)
    assert i >= 0, f"anchor not found for {name}: {before[:40]}"
    return s[:i] + block + "\n" + s[i:]

MENU = """<div class="floating-container content-parent">
                    <a href="/impact">
                        <img src="../icons/icons8-caring-100.png" class="menu-icons" alt="">
                        Our Impact
                    </a>
                </div>
                <div class="floating-container content-parent">
                    <a href="/get-involved">
                        <img src="../icons/icons8-social-100.png" class="menu-icons" alt="">
                        Get Involved
                    </a>
                </div>"""
FOOT = """<div class="content-parent">
                    <a href="/impact">Our Impact</a>
                </div>
                <div class="content-parent">
                    <a href="/get-involved">Get Involved</a>
                </div>"""
HEAD = '<link rel="stylesheet" href="/style/plus.css">\n            <script src="/script/plus.js" defer></script>'

def chrome(s, key):
    s = put(s, "head", HEAD + f'\n            <meta name="description" content="{DESC[key]}">', "</head>")
    # menu: after the Programs entry's container
    prog = s.find('href="/programs"', s.find('id="options-container"'))
    end = s.find("</div>", prog) + len("</div>")
    if "PBF-PLUS:menu:START" not in s:
        s = s[:end] + "\n                " + mark("menu", MENU) + s[end:]
    # footer: before the Contact Info heading
    s = put(s, "foot", FOOT, '<div class="content-parent">\n                    <h4>Contact Info</h4>')
    return s

def page_from(shell, key, title, body, loader="rgba(79, 43, 255, 1)"):
    s = shell
    s = re.sub(r"<title>.*?</title>", f"<title>{title} - Peggy Beatrice Foundation</title>", s)
    start = s.find("</header>") + len("</header>")
    stop = s.find('<a title="contact us" id="quick-action"')
    s = s[:start] + "\n" + mark("body", body) + "\n            " + s[stop:]
    s = re.sub(r'(<div id="page-load" style="background-color: )[^;]+;', rf"\g<1>{loader};", s)
    return s

def main():
    sections = {p.stem: p.read_text() for p in SEC.glob("*.html")}
    raw = {k: (SRC / f"{k}.html").read_text() for k in PAGES}
    gallery_shell = raw["gallery"]
    for k, s in raw.items():
        s = chrome(s, k)
        if k == "index":
            if "PBF-PLUS:home:START" in s:
                s = put(s, "home", sections["home"], "")
            else:
                anchor = s.rfind('<div class="content-parent column-parent">', 0, s.find('class="no-fade-in-text"'))
                s = s[:anchor] + mark("home", sections["home"]) + "\n            " + s[anchor:]
        elif k == "programs":
            s = put(s, "programs", sections["programs"], '<a title="contact us" id="quick-action"')
        elif k == "gallery":
            start = s.find("</header>") + len("</header>")
            stop = s.find('<a title="contact us" id="quick-action"')
            if "PBF-PLUS:body:START" not in s:
                s = s[:start] + "\n" + mark("body", sections["gallery"]) + "\n            " + s[stop:]
            else:
                s = put(s, "body", sections["gallery"], "")
        elif k == "volunteer":
            s = s.replace("Los Angleles", "Los Angeles").replace("MM/DD/YYY)", "MM/DD/YYYY)")
        (SRC / f"{k}.html").write_text(s)
    for key, title, loader in (("impact", "Our Impact", "rgba(44, 6, 79, 1)"), ("get-involved", "Get Involved", "rgba(231, 22, 197, 1)")):
        shell = chrome(gallery_shell, key) if "PBF-PLUS:head" not in gallery_shell else gallery_shell
        s = page_from(shell, key, title, sections[key], loader)
        s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{DESC[key]}">', s)
        (SRC / f"{key}.html").write_text(s)
    print("applied to", len(PAGES) + 2, "pages")

if __name__ == "__main__":
    main()
