"""Builds /privacy/, /terms/ and /contact/ for marymarii.com. Run from the repo root: python3 legal/make_legal.py"""
import os
UPDATED = "11 December 2026"
EMAIL = "info@marymarii.com"
PAGES = {
"privacy": ("Privacy policy", "How MaryMarii handles your information", f"""
<p>MaryMarii (MaryMariiArt) is run by Blissena OÜ in Estonia. We collect as little as we can. This page explains what we use and why.</p>
<h2>The kids' magic camera pages</h2>
<p>The pages your child scans (the magic camera, the bingo caller and the treasure hunt finish) collect nothing. No tracking, no cookies, no ads, no sign-up. The camera image stays on your phone and is never uploaded.</p>
<h2>Visit counts</h2>
<p>We count visits to our main site and shop pages with GoatCounter, which does not use cookies and does not track you across other sites. It tells us things like which pages are visited and from which country, without identifying you. We also count how often the free pages form, downloads and Buy buttons are used, never who used them.</p>
<h2>Ad measurement (Meta Pixel)</h2>
<p>Only if you click <b>Yes</b> in our cookie banner, we load the Meta Pixel so we can see which of our Facebook and Instagram ads bring visitors. If you choose <b>No</b>, it never loads. You can change your choice any time with <a href="#" onclick="mmConsent();return false">Cookie settings</a>. Your choice is saved in your browser. After a Yes, Meta is told which of our pages you open, and that you opened the free pages form, asked for the pages, clicked a download, a bundle link or a Buy button. It is never told your email address or anything you type.</p>
<p>The checkout is on Payhip's own website, which has our Meta Pixel too, to count started checkouts and orders. Your choice here does not carry over to Payhip; see <a href="https://payhip.com/privacy">Payhip's privacy policy</a>.</p>
<h2>Email</h2>
<p>If you ask for the free pages, we use your email address to send them. We only send you news and offers if you tick the box to say yes, and every email has an unsubscribe link. Emails are sent with MailerLite.</p>
<h2>Buying</h2>
<p>Checkout and file delivery are handled by Payhip. Card payments are processed by Stripe and PayPal payments by PayPal. We receive your name, email address, country and what you bought, so we can deliver your files and help if something goes wrong. We never see or store your card details. If you buy on Etsy, Etsy's own privacy policy applies.</p>
<h2>Hosting</h2>
<p>The site is hosted on GitHub Pages, which may keep standard technical logs (such as IP addresses) for security.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct or delete the information we hold about you, or object to how we use it. Email <a href="mailto:{EMAIL}">{EMAIL}</a> and we'll reply within 30 days. You can also complain to the Estonian Data Protection Inspectorate (Andmekaitse Inspektsioon) or your local data protection authority.</p>
"""),
"terms": ("Terms of sale", "Downloads, refunds and how you can use the pages", f"""
<p>These terms apply when you buy printable pages on marymarii.com. The seller is Blissena OÜ (MaryMariiArt), Estonia. Payment and file delivery are handled by Payhip.</p>
<h2>What you get</h2>
<p>Every pack is a digital download: PDF files to print at home, in A4 and US Letter sizes. Nothing is shipped. Your download link appears right after paying and is also emailed to you. Prices are shown in euros and include VAT where it applies.</p>
<h2>How you can use them</h2>
<p>You can print the pages as many times as you like for your own family, and for your own classroom or homeschool group. Please don't share, resell or upload the files, and don't sell printed copies.</p>
<h2>The magic camera</h2>
<p>The animations open in your phone's web browser when you scan the code. No app is needed. They work on most phones from the last few years with a camera and an up-to-date browser.</p>
<h2>Refunds</h2>
<p>Because the files are delivered straight away, the 14-day right of withdrawal for online purchases ends once you start the download. But if a file doesn't open, a page is missing, or the magic camera doesn't work for you, email <a href="mailto:{EMAIL}">{EMAIL}</a> and we'll fix it or give you a full refund.</p>
<h2>Questions</h2>
<p>Email <a href="mailto:{EMAIL}">{EMAIL}</a>. We usually reply within one working day.</p>
"""),
"contact": ("Contact", "Get in touch with MaryMarii", f"""
<p>We're a small family business in Estonia. Questions about an order, the magic camera or using the pages in your classroom? Just email us.</p>
<p class="big"><a href="mailto:{EMAIL}">{EMAIL}</a></p>
<p>We usually reply within one working day.</p>
<h2>Company</h2>
<p>MaryMariiArt is run by Blissena OÜ, Estonia.</p>

"""),
}
CSS = """@font-face{font-family:Gluten;font-weight:800;font-display:swap;src:url(../fonts/gluten-latin-800-normal.woff2) format("woff2")}
@font-face{font-family:Atkinson;font-weight:400;font-display:swap;src:url(../fonts/atkinson-hyperlegible-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:Atkinson;font-weight:700;font-display:swap;src:url(../fonts/atkinson-hyperlegible-latin-700-normal.woff2) format("woff2")}
:root{--ink:#1C2541;--muted:#55617A;--line:#DCE4F2;--red:#FF5A3C}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:400 18px/1.65 Atkinson,system-ui,sans-serif}
a{color:inherit}.wrap{max-width:760px;margin:0 auto;padding:0 24px}
header{border-bottom:1px solid var(--line)}header .wrap{max-width:1100px;display:flex;align-items:center;justify-content:space-between;height:76px}
header img{height:40px;width:auto;display:block}header nav a{text-decoration:none;margin-left:22px;font-size:16px}
header nav a.shop{background:var(--red);color:#fff;padding:9px 18px;border-radius:999px;font-weight:700}
main{padding:48px 0 72px}h1{font:800 clamp(38px,6vw,58px)/1 Gluten,cursive;margin:0 0 10px}
.sub{color:var(--muted);margin:0 0 30px}h2{font:800 24px/1.2 Gluten,cursive;margin:34px 0 8px}
p{margin:0 0 14px}.big{font-size:24px;font-weight:700}.upd{color:var(--muted);font-size:15px;margin-top:36px}
footer{background:var(--ink);color:#dfe6f3;font-size:15px;padding:28px 0}footer .wrap{max-width:1100px;display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:space-between}
footer nav a{margin-right:16px}
@media(max-width:620px){header nav a:not(.shop){display:none}}"""
def page(slug, title, sub, body):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · MaryMarii</title><meta name="description" content="{sub}.">
<link rel="canonical" href="https://marymarii.com/{slug}/"><link rel="icon" href="../favicon.svg">
<style>{CSS}</style>
<script src="../consent.js" defer></script>
</head><body>
<header><div class="wrap"><a href="../" aria-label="MaryMarii home"><img src="../brand/lockup-ink.png" alt="MaryMarii" width="186" height="56"></a>
<nav><a href="../#how">How it works</a><a href="../#free">Free page</a><a class="shop" href="../shop/">Shop</a></nav></div></header>
<main><div class="wrap"><h1>{title}</h1><p class="sub">{sub}.</p>{body}<p class="upd">Last updated {"29 December 2026" if slug == "privacy" else UPDATED}.</p></div></main>
<footer><div class="wrap"><span>© 2026 MaryMariiArt · Blissena OÜ, Estonia</span>
<nav><a href="../privacy/">Privacy</a><a href="../terms/">Terms of sale</a><a href="../contact/">Contact</a></nav></div></footer>
</body></html>
"""
for slug,(t,sub,body) in PAGES.items():
    os.makedirs(slug, exist_ok=True)
    open(f"{slug}/index.html","w").write(page(slug,t,sub,body))
print("ok")
