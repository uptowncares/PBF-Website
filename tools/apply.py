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
    "index": "Restoring Los Angeles communities one family at a time since 2013: 350,000+ meals through Serve-A-Soul, Hydrate With Heart, backpacks and holiday giving.",
    "about": "The mission, vision, founder and Board of Directors of the Peggy Beatrice Foundation.",
    "programs": "Serve-A-Soul, Hydrate With Heart, A Creative Wonderland, Backpack To School, Thanksgiving Love Baskets, Christmas Joy and Evening of Elegance.",
    "gallery": "Photos and videos from the Peggy Beatrice Foundation's journey since 2013.",
    "contact": "Contact the Peggy Beatrice Foundation in Los Angeles: email info@peggybeatricefoundation.org to volunteer, partner, give or ask a question.",
    "donate": "Give to the Peggy Beatrice Foundation: $75 fills a family's Thanksgiving table, $50 brings water and a hot meal. Secure giving through Stripe.",
    "volunteer": "Volunteer with the Peggy Beatrice Foundation at Serve-A-Soul.",
    "more-info": "More information about the Peggy Beatrice Foundation.",
    "impact": "Our impact since 2013: the journey, the programs and what comes next.",
    "legacy": "Meet Grandma Peggy and Grandma Bea, the two Washington, D.C. grandmothers whose open doors inspired the Peggy Beatrice Foundation.",
    "learn": "Free, interactive healthy-family lessons from the Peggy Beatrice Foundation: healthy lungs, knowing your pour, daily water and jazz-era Washington.",
    "partners": "Grant and sponsorship partnerships with the Peggy Beatrice Foundation: documented outcomes, program funding targets, theory of change and our grant packet.",
    "hydrate-with-heart": "Hydrate With Heart brings clean, branded hydration stations to Los Angeles neighbors, schools and events. Every drop creates opportunity.",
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
HEAD = '<link rel="stylesheet" href="/style/plus.css">\n            <link rel="stylesheet" href="/style/legacy.css">\n            <link rel="stylesheet" href="/style/focal.css">\n            <script src="/script/plus.js" defer></script>\n            <script src="/script/legacy.js" defer></script>'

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
OG_IMG = {"hydrate-with-heart": "/media/web/hwh-bottle.jpg", "about": "/media/board/pierre-johnson.jpg", "legacy": "/media/heritage/grandma-bea-restored-web.jpg", "learn": "/media/heritage/grandma-peggy-restored-web.jpg"}
LD = """<script type="application/ld+json">{"@context":"https://schema.org","@type":"NGO","name":"Peggy Beatrice Foundation","url":"https://peggybeatricefoundation.org","logo":"https://peggybeatricefoundation.org/media/PBF%20Vector.png","foundingDate":"2013-03-29","description":"A Los Angeles 501(c)(3) restoring communities one family at a time through Serve-A-Soul, Hydrate With Heart, Backpack To School, A Creative Wonderland and holiday giving, in honor of the founder's grandmothers, Grandma Peggy and Grandma Bea.","email":"info@peggybeatricefoundation.org","areaServed":"Los Angeles, California","nonprofitStatus":"Nonprofit501c3","sameAs":["https://www.instagram.com/peggybeatricefoundation/","https://www.facebook.com/peggybeatricefoundation","https://x.com/peggybeatrice"]}</script>"""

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
    # ---- audit fixes (accessibility, performance, SEO), safe to run repeatedly ----
    FONTS = """<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/zain/v4/syk8-y9lm7soMNXNkACV9tI.woff2">
            <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/zain/v4/sykz-y9lm7soOFbqhS23-_jHrlU.woff2">
            <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/zain/v4/sykz-y9lm7soOHLrhS23-_jHrlU.woff2">
            <link rel="stylesheet" href="/style/fonts.css">"""
    if "PBF-PLUS:fonts:START" in s:
        s = put(s, "fonts", FONTS, "")
    else:
        i = s.find("<link rel=\"stylesheet\" href=\"./style/main.css\">")
        if i < 0: i = s.find("<link rel=\"stylesheet\" href=\"/style/main.css\">")
        if i >= 0: s = s[:i] + mark("fonts", FONTS) + "\n            " + s[i:]
    if 'name="viewport"' not in s:
        s = s.replace("<head>", '<head>\n            <meta charset="utf-8">\n            <meta name="viewport" content="width=device-width, initial-scale=1">', 1)
    s = re.sub(r'<script src="https://cdnjs\.cloudflare\.com/ajax/libs/lottie-web/[^"]+"(?: defer)?></script>', '<script src="/script/menu-icon.js" defer></script>', s)
    if '<meta charset' not in s[:1200]:
        s = s.replace("<head>", '<head>\n            <meta charset="utf-8">', 1)
    s = s.replace('<a href="/programs#serve-a-soul">Learn More</a>', '<a href="/programs#serve-a-soul">Explore Serve-A-Soul</a>').replace('<a href="/programs#creative-wonderland">Learn More</a>', '<a href="/programs#creative-wonderland">Explore A Creative Wonderland</a>')
    for js in ("script.js", "home_script.js", "gallery_script.js", "about_script.js", "contact_script.js", "volunteer_script.js", "more-info_script.js", "lottie.min.js"):
        s = re.sub(r'<script src="([^"]*' + re.escape(js) + r')"></script>', r'<script src="\1" defer></script>', s)
    for net, label in (("instagram.com", "Instagram"), ("facebook.com", "Facebook"), ("x.com", "X")):
        s = re.sub(r'<a href="(https://(?:www\.)?' + re.escape(net) + r'[^"]*)" target="_blank">', rf'<a href="\1" target="_blank" rel="noopener" aria-label="Peggy Beatrice Foundation on {label} (opens in a new tab)">', s)
    s = re.sub(r'<a title="go to (instagram|facebook|twitter)" href="([^"]+)" target="_blank">', lambda m: f'<a title="go to {m.group(1)}" href="{m.group(2)}" target="_blank" rel="noopener" aria-label="Peggy Beatrice Foundation on {dict(instagram="Instagram", facebook="Facebook", twitter="X")[m.group(1)]} (opens in a new tab)">', s)
    s = re.sub(r'(<div class="content-parent input-label">\s*)([^<]+?)(\s*</div>\s*<(?:input|select|textarea))(?![^>]*aria-label)', lambda m: m.group(1) + m.group(2) + m.group(3) + f' aria-label="{m.group(2).strip().rstrip(":").strip()}"', s)
    s = re.sub(r'<a class="donation" href="([^"]+)" target="_blank">\$(\d+)</a>', r'<a class="donation" href="\1" target="_blank" rel="noopener" aria-label="Give $\2 securely with Stripe (opens in a new tab)">$\2</a>', s)
    s = s.replace('<button title="toggle navigation" id="menu-button"></button>', '<button title="toggle navigation" id="menu-button" aria-label="Open the menu"></button>')
    s = s.replace('<a title="contact us" id="quick-action" class="icon" href="./contact"></a>', '<a title="contact us" id="quick-action" class="icon" href="./contact" aria-label="Contact us"></a>')
    s = re.sub(r'(<div id="logo-container" class="content-parent">\s*)<a href="/">', r'\1<a href="/" aria-label="Peggy Beatrice Foundation home">', s)
    s = re.sub(r'<h4>(Links|Contact Info)</h4>', r'<h4 role="heading" aria-level="2">\1</h4>', s)
    # one main heading per page: later h1 elements are announced as level 2 (look unchanged)
    first = s.find("<h1")
    if first >= 0:
        head, tail = s[:first + 3], s[first + 3:]
        tail = re.sub(r'<h1(?![^>]*aria-level)', '<h1 role="heading" aria-level="2"', tail)
        s = head + tail
    # email-only footer: no phone number, and the email is a link
    s = re.sub(r'\s*<div class="content-parent">\s*<p>\(818\) - 795 - 7139</p>\s*</div>', '', s)
    s = s.replace('<p>info@peggybeatricefoundation.org</p>', '<p><a href="mailto:info@peggybeatricefoundation.org">info@peggybeatricefoundation.org</a></p>')
    # header: a real link instead of a clickable box
    s = re.sub(r'(<div id="header-actions">\s*<div>)\s*Donate\s*(</div>)', r'\1<a class="pbf-give" href="/donate">Donate</a>\2', s)
    # simpler menu: Contact lives in the chat button and footer, Donate in the header
    s = re.sub(r'\s*<div class="floating-container content-parent">\s*<a href="/(?:contact|donate)">.*?</a>\s*</div>', '', s, flags=re.S)
    # images marked lazy wait until they are near the screen (lazyImg in legacy.js)
    def _lz(m):
        tag = m.group(0)
        if "data-lazy-src" in tag or "pbf-lightbox" in tag:
            return tag
        tag = re.sub(r' src="([^"]+)"', r' src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-lazy-src="\1"', tag, count=1)
        tag = tag.replace(' srcset="', ' data-lazy-srcset="')
        return tag
    s = re.sub(r'<img [^>]*loading="lazy"[^>]*>', _lz, s)
    # video cover images load as you scroll too
    s = re.sub(r'(<video(?![^>]*data-poster)[^>]*?) poster="([^"]+)"', r'\1 data-poster="\2"', s)
    # photos below the fold load as you scroll (see lazyBg in legacy.js)
    s = re.sub(r'(class="(?:pbf-media|lg-mo|pbf-tile|pbf-thumb)[^"]*"[^>]*?)style="background-image:url\(\'([^\']+)\'\)"', r'\1data-bg="\2"', s)
    s = re.sub(r'style="background-image:url\(\'([^\']+)\'\)"((?:\s+[a-z-]+="[^"]*")*\s*class="(?:pbf-media|lg-mo|pbf-tile|pbf-thumb))', r'data-bg="\1"\2', s)
    # the first screen of every page shows at once (no fade-in wait)
    body = s.find("</header>")
    if body > 0:
        head, rest = s[:body], s[body:]
        n = [0]
        def first(m):
            n[0] += 1
            return m.group(0) if n[0] > 3 or "pbf-now" in m.group(0) else m.group(0).replace("pbf-reveal", "pbf-reveal pbf-now", 1)
        rest = re.sub(r'class="[^"]*\bpbf-reveal\b[^"]*"', first, rest)
        s = head + rest
    s = s.replace('class="menu-icons">', 'class="menu-icons" alt="">')
    s = re.sub(r'(<img src="\.\./icons/icons8-[^"]+" class="menu-icons" alt="")>', r'\1 width="100" height="100">', s)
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
                s = put(s, "give", sections["give"] + "\n" + sections["chain"].replace('id="link-arms"', 'id="link-arms-give"').replace('id="chain-h"', 'id="chain-h2"').replace('aria-labelledby="chain-h"', 'aria-labelledby="chain-h2"').replace('id="chain-t"', 'id="chain-t2"').replace('aria-labelledby="chain-t"', 'aria-labelledby="chain-t2"'), "")
            else:
                at = s.find("</header>") + len("</header>")
                s = s[:at] + "\n" + mark("give", sections["give"] + "\n" + sections["chain"].replace('id="link-arms"', 'id="link-arms-give"')) + "\n" + s[at:]
        elif k == "more-info":
            EMAIL_LINKS = """<div class="lg-live-links">
                            <a class="pbf-btn pbf-btn-main" href="mailto:info@peggybeatricefoundation.org">Email us</a>
                            <a class="pbf-btn pbf-btn-ghost" href="/contact">Send a message</a>
                        </div>"""
            SOCIAL_LINKS = """<div class="lg-live-links lg-social">
                            <a class="lg-soc" href="https://www.instagram.com/peggybeatricefoundation/" target="_blank" rel="noopener"><img src="/icons/icons8-instagram-100.png" alt="" width="100" height="100"><span>Instagram<small>@peggybeatricefoundation</small></span><span class="pbf-sr"> (opens in a new tab)</span></a>
                            <a class="lg-soc" href="https://www.facebook.com/peggybeatricefoundation" target="_blank" rel="noopener"><img src="/icons/icons8-facebook-logo-100.png" alt="" width="100" height="100"><span>Facebook<small>Peggy Beatrice Foundation</small></span><span class="pbf-sr"> (opens in a new tab)</span></a>
                            <a class="lg-soc" href="https://x.com/peggybeatrice" target="_blank" rel="noopener"><img src="/icons/icons8-x-logo-100.png" alt="" width="100" height="100"><span>X<small>@peggybeatrice</small></span><span class="pbf-sr"> (opens in a new tab)</span></a>
                        </div>"""
            s = s.replace("you can email us at <strong>info@peggybeatricefoundation.org</strong>.", 'you can email us at <a href="mailto:info@peggybeatricefoundation.org"><strong>info@peggybeatricefoundation.org</strong></a>.')
            s = s.replace("Follow us on \n                            Facebook, Twitter, and Instagram", "Follow us on \n                            Facebook, X and Instagram")
            s = put(s, "more-info-live-social", SOCIAL_LINKS, "<!--SOCIAL LINKS NEED TO BE ADDED HERE-->")
            anchor = '<div class="content-parent column-parent">\n                        <div class="content-parent">\n                            <div id="socials-icon"'
            s = put(s, "more-info-live-email", EMAIL_LINKS, anchor)
        elif k == "volunteer":
            s = s.replace("Los Angleles", "Los Angeles").replace("MM/DD/YYY)", "MM/DD/YYYY)")
        (SRC / f"{k}.html").write_text(finish(s, k))
    shell = (SRC / "gallery.html").read_text()
    for key, title, loader in (("impact", "Our Impact", "rgba(44, 6, 79, 1)"), ("get-involved", "Get Involved", "rgba(231, 22, 197, 1)"),
                               ("legacy", "Grandma Peggy and Grandma Bea", "rgba(20, 2, 42, 1)"), ("learn", "Learn with Grandma Peggy and Grandma Bea", "rgba(79, 43, 255, 1)"),
                               ("partners", "Funders and Partners", "rgba(44, 6, 79, 1)"),
                               ("hydrate-with-heart", "Hydrate With Heart", "rgba(13, 204, 255, 1)")):
        s = page_from(shell, key, title, sections["hydrate" if key == "hydrate-with-heart" else key].replace("<!-- CHAIN -->", sections["chain"]), loader)
        s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{DESC[key]}">', s)
        s = re.sub(r'<!-- PBF-PLUS:og:START -->.*?<!-- PBF-PLUS:og:END -->\n?', "", s, flags=re.S)
        (SRC / f"{key}.html").write_text(finish(s, key))
    print("applied to", len(PAGES) + 6, "pages")

if __name__ == "__main__":
    main()
