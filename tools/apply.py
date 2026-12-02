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
    "about": "The mission, vision, founder and Board of Directors of the Peggy Beatrice Foundation.",
    "programs": "Serve-A-Soul, Hydrate With Heart, A Creative Wonderland, Backpack To School, Thanksgiving Love Baskets, Christmas Joy and Evening of Elegance.",
    "gallery": "Photos and videos from the Peggy Beatrice Foundation's journey since 2013.",
    "contact": "Contact the Peggy Beatrice Foundation.",
    "donate": "Donate to the Peggy Beatrice Foundation.",
    "volunteer": "Volunteer with the Peggy Beatrice Foundation at Serve-A-Soul.",
    "more-info": "More information about the Peggy Beatrice Foundation.",
    "impact": "Our impact since 2013: the journey, the programs and what comes next.",
    "legacy": "Meet Grandma Peggy and Grandma Bea, the two Washington, D.C. grandmothers whose open doors inspired the Peggy Beatrice Foundation.",
    "learn": "Free, interactive healthy-family lessons from the Peggy Beatrice Foundation: healthy lungs, knowing your pour, daily water and the jazz-era Washington our grandmothers knew.",
    "partners": "Grant and sponsorship partnerships with the Peggy Beatrice Foundation: documented outcomes, program funding targets, theory of change and our grant packet.",
    "hydrate-with-heart": "Hydrate With Heart: clean, branded hydration stations that fuel wellness, spark conversation and fund the Peggy Beatrice Foundation's mission. Every drop creates opportunity.",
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
                    <a href="/legacy">
                        <img src="../icons/icons8-caring-100.png" class="menu-icons" alt="">
                        Our Story
                    </a>
                </div>
                <div class="floating-container content-parent">
                    <a href="/hydrate-with-heart">
                        <img src="../icons/icons8-caring-100.png" class="menu-icons" alt="">
                        Hydrate With Heart
                    </a>
                </div>
                <div class="floating-container content-parent">
                    <a href="/learn">
                        <img src="../icons/icons8-talk-100.png" class="menu-icons" alt="">
                        Learn
                    </a>
                </div>
                <div class="floating-container content-parent">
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
                </div>
                <div class="content-parent">
                    <a href="/legacy">Our Story</a>
                </div>
                <div class="content-parent">
                    <a href="/learn">Learn</a>
                </div>
                <div class="content-parent">
                    <a href="/partners">Funders and Partners</a>
                </div>
                <div class="content-parent">
                    <a href="/hydrate-with-heart">Hydrate With Heart</a>
                </div>
                <div class="content-parent">
                    <a href="/about#board">Board of Directors</a>
                </div>"""
HEAD = '<link rel="stylesheet" href="/style/plus.css">\n            <link rel="stylesheet" href="/style/legacy.css">\n            <script src="/script/plus.js" defer></script>\n            <script src="/script/legacy.js" defer></script>'

def chrome(s, key):
    s = put(s, "head", HEAD + f'\n            <meta name="description" content="{DESC[key]}">', "</head>")
    # menu: after the Programs entry's container
    prog = s.find('href="/programs"', s.find('id="options-container"'))
    end = s.find("</div>", prog) + len("</div>")
    if "PBF-PLUS:menu:START" not in s:
        s = s[:end] + "\n                " + mark("menu", MENU) + s[end:]
    else:
        s = put(s, "menu", MENU, "")
    # footer: before the Contact Info heading
    s = put(s, "foot", FOOT, '<div class="content-parent">\n                    <h4>Contact Info</h4>')
    return s

SITE = "https://peggybeatricefoundation.org"
OG_IMG = {"hydrate-with-heart": "/media/web/hydration-stations.jpg", "about": "/media/board/pierre-johnson.jpg", "legacy": "/media/heritage/grandma-bea-restored-web.jpg", "learn": "/media/heritage/grandma-peggy-restored-web.jpg"}
LD = """<script type="application/ld+json">{"@context":"https://schema.org","@type":"NGO","name":"Peggy Beatrice Foundation","url":"https://peggybeatricefoundation.org","logo":"https://peggybeatricefoundation.org/media/PBF%20Vector.png","foundingDate":"2013-03-29","description":"A Los Angeles 501(c)(3) restoring communities one family at a time through Serve-A-Soul, Hydrate With Heart, Backpack To School, A Creative Wonderland and holiday giving, in honor of the founder's grandmothers Peggy and Beatrice.","telephone":"+1-818-795-7139","email":"info@peggybeatricefoundation.org","areaServed":"Los Angeles, California","nonprofitStatus":"Nonprofit501c3","sameAs":["https://www.instagram.com/peggybeatricefoundation/","https://www.facebook.com/peggybeatricefoundation","https://x.com/peggybeatrice"]}</script>"""

def finish(s, key):
    """Social sharing tags, structured data and small audit fixes, on every page."""
    title = re.search(r"<title>(.*?)</title>", s, re.S).group(1).strip()
    path = "/" if key == "index" else "/" + key
    img = SITE + OG_IMG.get(key, "/media/web/team-portrait.jpg")
    og = "\n            ".join([
        f'<meta property="og:type" content="website">', f'<meta property="og:site_name" content="Peggy Beatrice Foundation">',
        f'<meta property="og:title" content="{title}">', f'<meta property="og:description" content="{DESC[key]}">',
        f'<meta property="og:url" content="{SITE}{path}">', f'<meta property="og:image" content="{img}">',
        '<meta name="twitter:card" content="summary_large_image">', f'<link rel="canonical" href="{SITE}{path}">'] + ([LD] if key == "index" else []))
    s = put(s, "og", og, "</head>")
    s = s.replace('class="menu-icons">', 'class="menu-icons" alt="">')
    s = s.replace('href="/favicon-16x16.png"', 'href="/favicon/favicon-16x16.png"')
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
        elif k == "about":
            s = put(s, "board", sections["board"], '<a title="contact us" id="quick-action"')
        elif k == "donate":
            if "PBF-PLUS:give:START" in s:
                s = put(s, "give", sections["give"], "")
            else:
                at = s.find("</header>") + len("</header>")
                s = s[:at] + "\n" + mark("give", sections["give"]) + "\n" + s[at:]
        elif k == "volunteer":
            s = s.replace("Los Angleles", "Los Angeles").replace("MM/DD/YYY)", "MM/DD/YYYY)")
        (SRC / f"{k}.html").write_text(finish(s, k))
    shell = (SRC / "gallery.html").read_text()
    for key, title, loader in (("impact", "Our Impact", "rgba(44, 6, 79, 1)"), ("get-involved", "Get Involved", "rgba(231, 22, 197, 1)"),
                               ("legacy", "Our Grandmothers, Peggy and Beatrice", "rgba(20, 2, 42, 1)"), ("learn", "Learn with Peggy and Bea", "rgba(79, 43, 255, 1)"),
                               ("partners", "Funders and Partners", "rgba(44, 6, 79, 1)"),
                               ("hydrate-with-heart", "Hydrate With Heart", "rgba(13, 204, 255, 1)")):
        s = page_from(shell, key, title, sections["hydrate" if key == "hydrate-with-heart" else key], loader)
        s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{DESC[key]}">', s)
        s = re.sub(r'<!-- PBF-PLUS:og:START -->.*?<!-- PBF-PLUS:og:END -->\n?', "", s, flags=re.S)
        (SRC / f"{key}.html").write_text(finish(s, key))
    print("applied to", len(PAGES) + 6, "pages")

if __name__ == "__main__":
    main()
