"""Writes every page of the site. Change the text here, then run: python tools/build.py"""
import pathlib
OUT=pathlib.Path(__file__).resolve().parent.parent
LOGO='<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12.5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="15" cy="15" r="5" fill="currentColor"/></svg>'
NAV=[('how-it-works.html','How it works'),('compare.html','Compare'),('setup.html','Set up'),('cars.html','Your car')]
BASE='https://shakakian.github.io/second-look-website/'
def page(name,title,desc,body,scripts=''):
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==name else ""}>{t}</a>' for h,t in NAV)
    full=title if name=='index.html' else f'{title} | Second Look'
    html=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{full}</title>
<meta name="description" content="{desc}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta property="og:title" content="{full}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{BASE}assets/img/share.jpg">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13243d">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="top"><div class="wrap">
<a class="brand" href="./">{LOGO}Second Look</a>
<button class="btn menu" aria-expanded="false">Menu</button>
<nav aria-label="Main">{nav}</nav>
</div></header>
<main id="main">
{body.strip()}
</main>
<footer><div class="wrap two">
<div class="stackv"><p><strong>Second Look is a backup reminder, not a certified safety device.</strong> It can miss a child, lose power or lose its connection. Never leave a child alone in a car, and always check the back seat yourself.</p>
<p>It's a working prototype. It isn't for sale yet, and the product pictures show the concept.</p></div>
<div class="stackv"><ul>{''.join(f'<li><a href="{h}">{t}</a></li>' for h,t in NAV)}<li><a href="how-it-works.html#privacy">Privacy</a></li><li><a href="https://github.com/shakakian/second-look-website/issues" rel="noopener">Ask a question</a></li></ul></div>
</div></footer>
{scripts}<script src="assets/site.js"></script>
</body>
</html>
'''
    (OUT/name).write_text(html)

def seatmap(rows,lit,circles,label):
    """A car seen from above, front at the top. lit: which seats count as watched. circles: rows the radar hangs between."""
    H=96+rows*46; out=[]
    for x,y in ((6,54),(6,H-62),(142,54),(142,H-62)): out.append(f'<rect x="{x}" y="{y}" width="12" height="38" rx="5" fill="#0b1526"/>')
    out.append(f'<rect x="12" y="6" width="136" height="{H-12}" rx="30" fill="#13243d"/><path d="M30 44Q80 28 130 44L126 58Q80 46 34 58Z" fill="#a9c8e6"/><rect x="22" y="58" width="116" height="{H-78}" rx="16" fill="#e9f1f8"/>')
    def seat(x,y,on): return f'<rect x="{x-14}" y="{y-13}" width="28" height="27" rx="7" fill="{"#e8803a" if on else "#b9c8dc"}"/><rect x="{x-14}" y="{y+8}" width="28" height="9" rx="4" fill="{"#a9561f" if on else "#8fa4be"}"/>'
    y0=80; seats=''.join(seat(x,y0,False) for x in (49,111)); n=0; ys=[]
    for i in range(1,rows):
        y=y0+i*46; ys.append(y)
        for x in (45,80,115): seats+=seat(x,y,lit=='all' or n in lit); n+=1
    rings=''.join(f'<ellipse cx="80" cy="{(ys[a]+ys[b])/2+2}" rx="58" ry="{(ys[b]-ys[a])/2+31}" fill="#2f8fe0" fill-opacity=".2" stroke="#2f8fe0" stroke-width="2.5" stroke-dasharray="6 5"/>' for a,b in circles)
    units=''.join(f'<rect x="66" y="{(ys[a]+ys[b])/2-6}" width="28" height="16" rx="8" fill="#fff" stroke="#13243d" stroke-width="3"/>' for a,b in circles)
    link=''.join(f'<path d="M80 {(ys[a]+ys[b])/2+10}V{(ys[c]+ys[d])/2-6}" stroke="#13243d" stroke-width="3" stroke-dasharray="5 4"/>' for (a,b),(c,d) in zip(circles,circles[1:]))
    return f'<svg viewBox="0 0 160 {H}" role="img" aria-label="{label}">{"".join(out)}{rings}{seats}{link}{units}</svg>'

page('index.html','Second Look: the alarm you hope you never hear','A back-seat reminder that checks the seat itself. If someone is still there when you walk away, your keys go off. No smartphone needed.','''
<section class="hero">
<picture><source media="(max-width:800px)" srcset="assets/img/hero-phone.jpg"><img src="assets/img/hero.jpg" alt="Inside a hot car, a flushed, crying baby sits strapped in a car seat under a small ceiling sensor. Through the window, a parent walks away with a key fob glowing red in one hand." width="2400" height="1300" fetchpriority="high"></picture>
<div class="copy"><div class="wrap">
<h1>The alarm you hope you never hear.</h1>
<p class="lede">Second Look checks the back seat itself. If someone is still in it when you walk away, your keys go off. If it's empty, you hear nothing.</p>
<div class="row cta"><a class="btn" href="how-it-works.html">How it works</a><a class="btn line" href="cars.html">Find your car</a></div>
<p class="plus">No smartphone. No internet. No monthly fee.</p>
</div></div>
<div class="note"><div class="wrap"><p>On an 80°F day, a parked car can pass 110°F in half an hour.<sup><a href="#s1">1</a></sup></p></div></div>
</section>

<section class="band"><div class="wrap demo">
<div><h2>Try walking away</h2><p class="lede" style="margin-top:14px">A reminder that dings at every stop is easy to tune out. This one only speaks up when it has a reason.</p></div>
<div class="stage" aria-hidden="true"><div class="reach"></div><img class="van" src="assets/img/van.webp" alt="" width="1016" height="390"><div class="rings"><i></i><i></i><i></i></div><img class="who" src="assets/img/walker.webp" alt="" width="286" height="900"></div>
<div class="controls">
<fieldset class="picks"><legend>In the back seat</legend>
<label><input type="radio" name="seat" value="child" checked><span>A child, forgotten</span></label>
<label><input type="radio" name="seat" value="taken"><span>I've got my child</span></label>
<label><input type="radio" name="seat" value="empty"><span>Nobody today</span></label></fieldset>
<div class="slide"><label for="walk">Walk away from the car</label><input id="walk" type="range" min="0" max="100" value="0"></div>
</div>
<dl class="says" aria-live="polite"><div><dt>Your keys</dt><dd id="keys">Silent</dd></div><div><dt>Phone, optional</dt><dd id="phone">Silent</dd></div><div><dt>The car</dt><dd id="car">Someone's in the seat</dd></div></dl>
</div></section>

<section class="sky">
<img class="wide" src="assets/img/parts.jpg" alt="Concept picture of the white ceiling unit, the navy key fob with a red alarm button on a ring of keys, and the app on a phone." width="1632" height="640" loading="lazy">
<div class="wrap three" style="padding-block:8px clamp(56px,8vw,104px)">
<div class="stackv"><h3>Ceiling unit</h3><p>Radar senses breathing from about 5 feet away. There's no camera, and nothing touches the car seat. It keeps watching for about 7 minutes on its own power after the car goes off.</p></div>
<div class="stackv"><h3>Key fob</h3><p>It makes one sound, and it only means one thing: go back and look. It works without a phone. A family can have two.</p></div>
<div class="stackv"><h3>App, if you want it</h3><p>Everything works without it. With an Android phone you also get an alarm on the phone, a ding when it isn't sure, and more control.</p></div>
</div></section>

<section class="band"><div class="wrap two">
<div class="stackv"><h2>Works right out of the box</h2><p class="lede">Plug it in and hold the key fob next to it. That's the whole setup.</p><p><a class="btn" href="setup.html">See the steps</a></p></div>
<ul class="plain"><li><b>No smartphone</b>The ceiling unit and your keys do the job by themselves.</li><li><b>No internet, no account</b>It never goes online. There's nothing to sign up for.</li><li><b>One button for the basics</b>Pair a fob, stop the beeping, turn the chimes on or off.</li><li><b>More if you want it</b>Add the app, or change settings from a computer with a USB cable.</li></ul>
</div></section>

<section class="band night"><div class="wrap">
<h2 style="max-width:15em">It happens to careful parents.</h2>
<div class="numbers" style="margin-top:48px">
<div><b>1,072</b><p>children have died of heatstroke in cars in the U.S. since 1998.<sup><a href="#s2">2</a></sup></p></div>
<div><b>54%</b><p>of them had been forgotten by a parent or caregiver.<sup><a href="#s2">2</a></sup></p></div>
<div><b>876</b><p>drives a year for the average American driver. Any of them can be the one with a changed routine.<sup><a href="#s3">3</a></sup></p></div>
</div></div></section>

<section class="band sand"><div class="wrap two">
<div class="stackv"><h2>Fits the car you already own</h2><p class="lede">It plugs into a 12V outlet or USB port. Every car's outlets behave differently after you park, so we looked them up: 39 models, back to 2005.</p><p><a class="btn" href="cars.html">Find your car</a></p></div>
<ul class="plain"><li><b>Nothing to wire in</b>It mounts on the ceiling lining and plugs in like a phone charger.</li><li><b>It covers rows, not one seat</b>Rear-facing, booster or just a seat belt. It watches everyone under it, wherever they sit.</li><li><b>Works if the outlet stays on</b>It can tell you've left even when the car never cuts the power.</li></ul>
</div></section>

<section class="band"><div class="wrap two">
<div class="stackv"><h2>A backup for you, not a replacement</h2><p class="lede">You're still the one who checks. Second Look is there for the day that goes wrong.</p></div>
<ul class="plain"><li><b>It's a prototype</b>It works, and we're still testing it in real cars. It isn't certified and isn't for sale.</li><li><b>One unit watches up to two rows</b>Vans can add an <a href="setup.html#extension">extension</a> for the rows behind. We're still building that part.</li><li><b>It can be wrong</b>A child who is very still, a dead fob or a blocked view can all fool it.</li></ul>
</div></section>

<section class="wrap small" style="padding-bottom:56px"><h2 style="font-size:1.2rem;letter-spacing:-.01em;margin-bottom:10px;color:var(--ink)">Sources</h2>
<p id="s1">1. McLaren, Null and Quinn, <a href="https://pubmed.ncbi.nlm.nih.gov/15995010/" rel="noopener">Pediatrics, 2005</a>: temperatures inside a parked car rise about 40°F within an hour, most of it in the first half hour.</p>
<p id="s2">2. <a href="https://www.noheatstroke.org/" rel="noopener">NoHeatStroke.org</a>, 1998 to December 21, 2026.</p>
<p id="s3">3. AAA Foundation, American Driving Survey 2025: 2.40 drives a day.</p></section>
''')

page('how-it-works.html','How it works','What the ceiling unit, the key fob and the app each do, when they make a sound, and what Second Look can and cannot do.','''
<section class="head wrap"><h1>It looks, so it doesn't have to guess.</h1><p class="lede">Most reminders go by the clock, a door or a buckle. Second Look checks whether someone is actually breathing in the back seat, then watches for you to leave.</p></section>

<section class="haze"><div class="wrap two" style="padding-block:clamp(40px,6vw,80px)">
<img class="wide" style="border-radius:28px" src="assets/img/asleep.jpg" alt="A baby asleep in a car seat, with the small ceiling sensor above." width="1600" height="1200" loading="lazy">
<ul class="plain">
<li><b>You drive</b>The ceiling unit's radar looks for the small movements of a chest breathing. It works in the dark and through clothes or a light blanket, up to about 5 feet away.</li>
<li><b>You park</b>When the car's power goes off, the unit switches to its own backup power and keeps watching for about 7 minutes. If your car's power stays on, it goes by the car standing still and your keys leaving.</li>
<li><b>You walk away</b>Your fob loses touch with the car. If someone was still in the seat, it waits about 15 seconds in case you come back, then sounds the alarm.</li>
</ul></div></section>

<section class="band"><div class="wrap"><h2>What you'll hear, and when</h2>
<p class="lede" style="margin:14px 0 30px">Your keys only ever make one sound. Everything less certain goes to your phone.</p>
<div class="scroll"><table class="stack">
<thead><tr><th scope="col">What happens</th><th scope="col">Your keys</th><th scope="col">Your phone, with the app</th><th scope="col">The car</th></tr></thead><tbody>
<tr class="us"><th scope="row">You leave with someone still in the seat</th><td data-l="Your keys">Alarm for a minute, then again every minute for half an hour</td><td data-l="Your phone">Rings until you answer, even on silent</td><td data-l="The car">Beeps after 30 seconds, if you turn that on</td></tr>
<tr><th scope="row">You drive alone and walk off</th><td data-l="Your keys">Nothing</td><td data-l="Your phone">Nothing</td><td data-l="The car">Nothing</td></tr>
<tr><th scope="row">You take your child out and leave</th><td data-l="Your keys">Nothing</td><td data-l="Your phone">Usually nothing. One ding if you were quick</td><td data-l="The car">Nothing</td></tr>
<tr><th scope="row">You're home, your child is asleep in the car, and your keys are close by</th><td data-l="Your keys">Nothing until the unit's backup power runs out, then the alarm</td><td data-l="Your phone">A ding after 5 minutes, then every 10</td><td data-l="The car">Nothing</td></tr>
<tr><th scope="row">You park with someone in the back</th><td data-l="Your keys">Nothing</td><td data-l="Your phone">Nothing</td><td data-l="The car">One soft chime, if you turn that on</td></tr>
<tr><th scope="row">A fob's battery is low</th><td data-l="Your keys">Nothing</td><td data-l="Your phone">A note to charge it</td><td data-l="The car">Two low notes when you start the car, if no phone is there to tell you</td></tr>
</tbody></table></div></div></section>

<section class="band sky"><div class="wrap two">
<div class="stackv"><h2>What's in it</h2><p class="lede">The ceiling unit and a key fob are all you need. The rest is extra.</p></div>
<div>
<details open><summary>Ceiling unit</summary><ul><li>60 GHz radar that measures breathing and distance</li><li>A motion sensor, so it knows the car is moving</li><li>Supercapacitors for backup power, so there's no lithium battery sitting in a hot car</li><li>One button: pair, silence or reset</li><li>Runs from any 12V or USB outlet that gives 1 amp</li></ul></details>
<details><summary>Extension, for vans</summary><ul><li>A second radar for the back rows, and nothing else in it</li><li>One USB-C cable to the ceiling unit carries its power and what it sees</li><li>The ceiling unit does the thinking, so there's nothing to pair or charge</li><li>Coming next. We're still building it</li></ul></details>
<details><summary>Key fob</summary><ul><li>Bluetooth, a buzzer and one button</li><li>Recharges by USB-C</li><li>Each fob has its own encrypted key, so it only listens to your car</li><li>Two per car</li></ul></details>
<details><summary>App for Android, optional</summary><ul><li>Connects by itself when your car is near</li><li>Rings, dings and shows what the radar sees</li><li>Adds and removes fobs and phones, up to four phones</li><li>Turns the car's own beep and parking chime on or off</li><li>Has a test mode, so you can hear everything before you rely on it</li></ul></details>
<details><summary>Settings page for a computer, optional</summary><ul><li>Turns the chimes on or off, adds and removes fobs, shows what the radar sees</li><li>Works over a USB cable</li><li>Save it once and it works without the internet</li></ul></details>
</div></div></section>

<section class="band" id="privacy"><div class="wrap two">
<div class="stackv"><h2>Nobody else is watching</h2></div>
<ul class="plain"><li><b>No camera and no microphone</b>The radar sees movement and distance, not faces or voices.</li><li><b>Nothing leaves your car</b>Everything stays between the unit, your fobs and your phone. There's no account and no cloud.</li><li><b>Pairing needs you there</b>New fobs and phones are only accepted after someone presses the button on the unit, or from a phone that's already paired.</li><li><b>This website</b>No cookies and no tracking.</li></ul>
</div></section>

<section class="band night"><div class="wrap two">
<div class="stackv"><h2>What it can't do</h2><p class="lede">Better to read this now than find out later.</p></div>
<ul class="plain">
<li><b>It isn't certified</b>No safety agency has tested it. It's a prototype.</li>
<li><b>It can miss someone</b>A child who is very still, a seat out of view, or a parent who leaves in the one moment the radar loses them.</li>
<li><b>It can go off by mistake</b>If one parent leaves with the keys while the other stays with the child, the keys will alarm. So will a unit that can see the driver's seat.</li>
<li><b>It doesn't help a child who climbs in later</b>It watches after a drive, not all day.</li>
<li><b>It doesn't measure heat or call for help</b></li>
</ul></div></section>
''')

page('compare.html','Compare','Bag in the back, bracelet, chime at every stop, a pad for each seat: how the usual reminders work, and where Second Look comes in.','''
<section class="head wrap"><h1>Will you put your bag in the back every time?</h1><p class="lede">Most reminders work as long as you keep up your end. At every stop, on every trip, for years.</p></section>

<section class="wrap asks">
<div><h2>The bag in the back</h2><p>Great habit. But the day it matters is the day you're late, tired or out of your routine, and that's the day you skip it.</p></div>
<div><h2>The bracelet</h2><p>It moves from the car seat to your wrist and back again. It can only remind you if you remembered it first.</p></div>
<div><h2>The chime</h2><p>It plays at every stop, with a child in the back or without. That's hundreds of times a year. Sooner or later you stop hearing it.</p></div>
</section>

<section class="band night"><div class="wrap two">
<div class="stackv"><h2>That's where Second Look comes in.</h2></div>
<div class="stackv"><p class="lede">You just carry your keys. No smartphone, no internet, no routine. It looks for itself, and at a normal stop you hear nothing.</p><p class="lede">So when it does go off, it means something.</p></div>
</div></section>

<section class="band"><div class="wrap">
<div class="two"><div class="stackv"><h2>The whole back of the car, not one seat</h2></div>
<div class="stackv"><p class="lede">A pad or a clip knows about the one seat it's in. Second Look hangs from the ceiling and watches everyone under it.</p></div></div>
<div class="maps">
<figure>'''+seatmap(3,{1},[],'A minivan from above. One seat of six in the back is covered.')+'''<figcaption><b>A pad or clip</b>One seat</figcaption></figure>
<figure>'''+seatmap(3,'all',[(0,1)],'The same minivan. One ceiling unit between two rows covers all six back seats.')+'''<figcaption><b>Second Look</b>Two rows, every seat</figcaption></figure>
<figure>'''+seatmap(5,'all',[(0,1),(2,3)],'A long van. The ceiling unit covers the first two back rows and the extension covers the last two.')+'''<figcaption><b>With the extension</b>Four rows, coming next</figcaption></figure>
</div>
<ul class="plain row3"><li><b>Any seat</b>Rear-facing, booster or just a seat belt. Move the seats around and nothing changes.</li><li><b>Any number of kids</b>Pads and clips go one per child. This is one for the car. It won't count heads. It looks for anyone still there.</li><li><b>Nothing under your child</b>Many car seat makers <a href="https://injury.research.chop.edu/node/609" rel="noopener">warn against add-ons</a> that didn't come with the seat. This one stays on the ceiling.</li></ul>
</div></section>

<section class="band sand"><div class="wrap"><h2>Side by side</h2>
<div class="scroll" style="margin-top:30px"><table class="stack">
<thead><tr><th scope="col">Kind of reminder</th><th scope="col">What you do</th><th scope="col">When it speaks up</th><th scope="col">What it covers</th><th scope="col">Once you've walked off</th></tr></thead><tbody>
<tr><th scope="row">Your bag in the back, or a bracelet</th><td data-l="What you do">Move it, every trip</td><td data-l="Speaks up">It doesn't</td><td data-l="Covers">Your memory</td><td data-l="After you leave">Nothing</td></tr>
<tr><th scope="row">Plug-in chime</th><td data-l="What you do">Listen, every time</td><td data-l="Speaks up">Every time you park</td><td data-l="Covers">It doesn't check the seats</td><td data-l="After you leave">Nothing. It's in the car</td></tr>
<tr><th scope="row">A newer car's door chime</th><td data-l="What you do">Listen, every time</td><td data-l="Speaks up">When a back door was opened before the drive</td><td data-l="Covers">Basic ones don't check the seats. A few models do</td><td data-l="After you leave">Usually nothing</td></tr>
<tr><th scope="row">Seat pad or smart clip</th><td data-l="What you do">Set up one per child</td><td data-l="Speaks up">When your phone leaves and the child hasn't</td><td data-l="Covers">One seat each</td><td data-l="After you leave">Your phone, if it's on and with you</td></tr>
<tr class="us"><th scope="row">Second Look</th><td data-l="What you do">Carry your keys</td><td data-l="Speaks up">When your keys leave and someone hasn't</td><td data-l="Covers">Up to two rows. More with the extension</td><td data-l="After you leave">Your keys. No phone needed</td></tr>
</tbody></table></div></div></section>

<section class="band"><div class="wrap"><h2>Product by product</h2><p class="lede" style="margin:14px 0 30px">From the makers' and sellers' own pages, plus news reports for SOLO, December 2026. Second Look is still a prototype.</p>
<div class="scroll"><table class="stack">
<thead><tr><th scope="col">Product</th><th scope="col">How it knows</th><th scope="col">What it covers</th><th scope="col">Who it tells</th><th scope="col">Needs a phone?</th></tr></thead><tbody>
<tr><th scope="row"><a href="https://cleverelly.com/" rel="noopener">Clever Elly</a></th><td data-l="How it knows">It doesn't check. It plays when the car is turned off</td><td data-l="Covers">No seat</td><td data-l="Who it tells">Anyone in the car</td><td data-l="Phone?">No</td></tr>
<tr><th scope="row"><a href="https://www.us.doona.com/products/sensalert" rel="noopener">Doona SensAlert</a></th><td data-l="How it knows">Pad under the child</td><td data-l="Covers">One seat</td><td data-l="Who it tells">Your phone, then calls and emergency contacts</td><td data-l="Phone?">Yes</td></tr>
<tr><th scope="row"><a href="https://www.tippyonboard.com/en/tippy-pad_/" rel="noopener">Tippy Pad</a></th><td data-l="How it knows">Pad under the child</td><td data-l="Covers">One seat</td><td data-l="Who it tells">Your phone, then texts. It also sells a key fob</td><td data-l="Phone?">Yes, or its fob</td></tr>
<tr><th scope="row"><a href="https://babyalert.info/products/epad-monitor-black" rel="noopener">SaferCHILD ElitePad</a></th><td data-l="How it knows">Pad with nine sensors</td><td data-l="Covers">One seat</td><td data-l="Who it tells">Your phone</td><td data-l="Phone?">Yes</td></tr>
<tr><th scope="row"><a href="https://babyalert.info/products/flexclip-monitor" rel="noopener">SaferCHILD FlexClip</a></th><td data-l="How it knows">Replacement chest clip</td><td data-l="Covers">One seat</td><td data-l="Who it tells">Your phone</td><td data-l="Phone?">Yes</td></tr>
<tr><th scope="row"><a href="https://play.google.com/store/apps/details?id=com.evenflo.sensorsafe" rel="noopener">SensorSafe</a> (Evenflo, Cybex)</th><td data-l="How it knows">Chest clip built into the car seat</td><td data-l="Covers">One seat</td><td data-l="Who it tells">Your phone</td><td data-l="Phone?">Yes</td></tr>
<tr><th scope="row"><a href="https://teamprotect.org/solutions/car-safety/" rel="noopener">Ride N Remind</a></th><td data-l="How it knows">Whether a back door was used</td><td data-l="Covers">The doors, not the seats</td><td data-l="Who it tells">Car horn</td><td data-l="Phone?">No. A shop installs it</td></tr>
<tr><th scope="row"><a href="https://www.voxxautomotive.com/hot-cars-act/" rel="noopener">SOLO</a> (VOXX)</th><td data-l="How it knows">Radar on the ceiling and a tag on your keys</td><td data-l="Covers">The cabin</td><td data-l="Who it tells">Horn and lights at the car. It was also shown texting contacts</td><td data-l="Phone?">No. Shown in 2018 and 2020. We couldn't find it for sale</td></tr>
<tr class="us"><th scope="row">Second Look (prototype)</th><td data-l="How it knows">Radar on the ceiling and a fob on your keys</td><td data-l="Covers">Up to two rows. More with the extension</td><td data-l="Who it tells">Your keys. Your phone and the car too, if you like</td><td data-l="Phone?">No</td></tr>
</tbody></table></div>
<p class="small" style="margin-top:20px">Product names belong to their owners. We aren't connected with any of them.</p></div></section>
''')

page('setup.html','Set up','Mount it, plug it in and hold a key fob next to it. No smartphone, internet or computer needed.','''
<section class="head wrap"><h1>Plug it in. Hold the fob near it. Done.</h1><p class="lede">You need the ceiling unit, its cable and a key fob. No smartphone, no internet, no computer. <a href="cars.html">Your car's own page</a> says where the unit goes and which outlet to use.</p></section>

<section class="wrap" style="padding-bottom:clamp(56px,8vw,100px)"><ol class="steps">
<li><h3>Mount it and plug it in</h3><div class="stackv"><p>Wipe the ceiling lining, hold the unit in place and check that nothing blocks its view of the seat. It should be 16 inches to 5 feet from your child's chest.</p><p><b>Run the cable forward along the middle of the ceiling, across the top of the windshield, and down the edge of the glass on the passenger side.</b> At the bottom, tuck it into the end of the dash by the door, then go underneath to the outlet.</p><ul class="plain" style="padding-left:0"><li><b>Stay against the glass</b>The side airbag sits inside the pillar and opens toward the door window. Never run the cable under the pillar cover, across it or down its door side.</li><li><b>Not over the dash</b>The passenger airbag comes out of the top of it.</li><li><b>Or go out the back</b>If your SUV, minivan or van has an outlet in the back, run the cable straight back instead. Go down behind the rubber seal of the back door opening. In a Highlander the side airbags stop well before it. Check yours first.</li></ul><p>Never use a seat belt slot. Look for "SRS" or "AIRBAG" on the trim before you start, and if your car is different, have a dash cam shop run it. When you're done, tug the cable: the plug should come out before the unit comes down.</p></div></li>
<li id="extension"><h3>In a van, add the extension</h3><div class="stackv"><p class="tag">Coming next. We're still building this part.</p><p>It's a second radar for the back rows. The ceiling unit does all the thinking, so there's nothing to pair or charge.</p>
<figure data-drawing="van"></figure>
<ol><li>Put it on the ceiling behind the main unit, facing straight down. In a minivan that's above the third row. In a 15 passenger van it's between the last two rows, about 6 feet back.</li><li>Run the USB-C cable along the middle of the ceiling and plug it into the main unit.</li><li>Use a cable that carries data. One that only charges won't work.</li></ol></div></li>
<li id="fob"><h3>Pair your key fobs</h3><div class="stackv"><p>A new unit blinks blue by itself. Hold a new fob next to it. The unit chimes when it's added, and that's all.</p><p>For a second fob later on, hold the unit's button for 3 seconds until it blinks blue. A fob that belonged to another car needs its own button held for 3 seconds too, away from that car.</p></div></li>
<li id="test"><h3>Test it before you trust it</h3><div class="stackv"><p>Get another adult to help. Never use a child for this.</p>
<p>Press the unit's button once. For a minute, its light shows what it sees: <strong class="dot amber">amber, someone's there</strong> <strong class="dot green">green, it's empty</strong> <strong class="dot red">red, it can't tell</strong></p>
<ol><li><strong>It sees every seat.</strong> Have them sit in each seat you use for two minutes, then press the button. Amber.</li><li><strong>It doesn't see you.</strong> Sit in front with the back empty for a minute and press it. Green.</li><li><strong>The real thing.</strong> Leave them in the back, turn the car off and walk away with your keys. About 20 seconds after you're out of range, your keys go off.</li><li><strong>The quiet thing.</strong> Do it again with nobody in the back. You hear nothing.</li></ol></div></li>
<li><h3>Choose the car's own sounds</h3><div class="stackv"><p>Your keys always sound the alarm. These two are extra, and the button turns them on and off. If you hear it play, it's on.</p><ul><li><strong>Press twice: a chime when you park.</strong> One soft chime, and only if someone is in the back. If your outlet stays on after you park, this is the one thing that needs a phone.</li><li><strong>Press three times: beeping in the car.</strong> If someone is still there 30 seconds after your keys go off, the unit beeps too. We suggest turning it on.</li></ul></div></li>
</ol></section>

<section class="band sky"><div class="wrap"><h2>One button does everything</h2><p class="lede" style="margin:14px 0 30px">The ceiling unit and the fob each have one.</p>
<div class="scroll"><table class="stack">
<thead><tr><th scope="col">What you do</th><th scope="col">On the ceiling unit</th><th scope="col">On the fob</th></tr></thead><tbody>
<tr><th scope="row">Press</th><td data-l="Ceiling unit">Stops its beeping. If it's quiet, the light shows what it sees, and it knows you're sitting with your child</td><td data-l="Fob">Stops the alarm. If it's quiet, a tiny tick says it's alive</td></tr>
<tr><th scope="row">Press twice</th><td data-l="Ceiling unit">Parking chime on or off</td><td data-l="Fob">Nothing more</td></tr>
<tr><th scope="row">Press three times</th><td data-l="Ceiling unit">Beeping in the car on or off</td><td data-l="Fob">Nothing more</td></tr>
<tr><th scope="row">Hold 3 seconds</th><td data-l="Ceiling unit">Pairing on for 2 minutes, blinking blue. Press again to stop</td><td data-l="Fob">Looks for a new car for a minute. Doesn't work next to the car it already has</td></tr>
<tr><th scope="row">While it blinks, hold 10 seconds</th><td data-l="Ceiling unit">Forgets every fob and phone, and which car it's in</td><td data-l="Fob">Forgets its car</td></tr>
</tbody></table></div></div></section>

<section class="wrap" style="padding-block:clamp(56px,8vw,100px)"><div class="stackv" style="margin-bottom:44px"><h2>Want more control?</h2><p class="lede">Everything above works on its own. These two are optional.</p></div><ol class="steps">
<li id="pair"><h3>With an Android phone</h3><div class="stackv"><p>Your phone rings too, dings when the unit isn't sure, and shows the seat, the car and your fobs.</p><ol><li>Install the app and allow Bluetooth and notifications.</li><li>Stand next to the unit and hold its button for 3 seconds, until it blinks blue.</li><li>In the app, tap <strong>Pair</strong>. When your phone asks about SECOND-LOOK-CAR, say yes.</li><li>Pick your make, model and year. The timing, the chime and how far the radar looks are set to suit your car. You can change each one later.</li></ol><p>If your outlet stays on after you park, pair your phone with the car's stereo too. The parking chime comes when the stereo goes off.</p></div></li>
<li id="computer"><h3>With a computer</h3><div class="stackv"><p>Say which car it's in, turn the sounds on or off, add and remove fobs, and see what the radar sees. It works over a USB cable in Chrome or Edge.</p><p><a class="btn" href="computer.html">Open the settings page</a></p><p>No internet at home? <a href="computer.html" download="second-look-settings.html">Save the page</a> once, somewhere that has it. The saved file does the same on any computer.</p></div></li>
</ol></section>

<section class="band"><div class="wrap two">
<div class="stackv"><h2>If something's off</h2></div>
<div>
<details><summary>My keys went off, and nobody was in the car</summary><ul><li>The radar may be able to see the driver's seat. Sit there with the back empty and press the unit's button. If the light turns amber, tilt the unit back.</li><li>If another adult stayed in the car with your child, that's expected. Press the fob's button to stop it.</li></ul></details>
<details><summary>My phone dings at every drop-off</summary><p>You're leaving within seconds of lifting your child out, before the radar is sure the seat is empty. Nothing is wrong. Waiting about 10 seconds by the car makes it silent.</p></details>
<details><summary>It says someone's there when the seat is empty</summary><p>Look for things that move: a fan or vent blowing on a jacket, a hanging toy, or a pet. Move the unit or the thing.</p></details>
<details><summary>The app can't find the car unit</summary><ul><li>Is the unit's light on? If not, try the outlet with a phone charger.</li><li>Stand next to it and hold its button for 3 seconds, then try again.</li><li>If it was paired before, open your phone's Bluetooth settings, forget the unit, and start over.</li></ul></details>
<details><summary>I lost a fob</summary><p>Remove it in the app or on the <a href="computer.html">settings page</a>. Without either, make the unit forget everything: hold its button for 3 seconds, let go, then hold it for 10 seconds. Then pair the fob you still have.</p></details>
<details><summary>We're selling the car</summary><p>Unplug the unit and take it with you. If you're giving it away, hold its button for 3 seconds, let go, then hold it for 10 seconds. It forgets everyone.</p></details>
</div></div></section>
''')

page('cars.html','Your car','Pick your make, model and year to see where Second Look goes, which outlet to use and what that outlet does after you park.','''
<section class="head wrap" style="padding-bottom:28px"><h1>Pick your car</h1><p class="lede">See where the ceiling unit goes, which outlet to use, and what that outlet does after you park.</p></section>
<section class="wrap" style="padding-bottom:clamp(56px,8vw,110px)">
<form class="picker" onsubmit="return false"><label>Make<select id="make"></select></label><label>Model<select id="model"></select></label><label>Year<select id="year"></select></label></form>
<div class="car" id="result" aria-live="polite"></div>
<noscript><p>This page needs JavaScript to show your car.</p></noscript>
</section>
<section class="band haze"><div class="wrap two">
<div class="stackv"><h2>Not on the list?</h2><p class="lede">It almost certainly still works. Find out what your outlet does in one minute.</p></div>
<ol class="stackv" style="margin:0;padding-left:1.2em"><li>Turn the car on and plug a phone into the outlet.</li><li>Turn the car off, get out and shut the door.</li><li>Watch the phone through the window for a minute.</li><li>If it stops charging, the outlet goes off with the car. If it keeps charging, the outlet has a timer or is always on. Both work.</li></ol>
</div></section>
<section class="band"><div class="wrap two">
<div class="stackv"><h2>Where this comes from</h2></div>
<div class="stackv"><p>Owner's manuals, owners' reports and our own timing with a phone and a stopwatch. Each car says which one it is. Older years are sometimes assumed from newer manuals.</p><p>Fuses and dealer settings can change what an outlet does, so yours may differ. Cable lengths are estimates. Run a string along the route before you buy one.</p><p><a href="https://github.com/shakakian/second-look-website/issues" rel="noopener">Tell us if we got yours wrong</a>.</p></div>
</div></section>
''','<script src="assets/cars.js"></script>\n')

page('404.html','Page not found','This page does not exist.','''
<section class="head wrap" style="min-height:56vh"><h1>Nobody here.</h1><p class="lede">This page doesn't exist. We checked.</p><p style="margin-top:26px"><a class="btn" href="/second-look-website/">Back to the start</a></p></section>
''')
s=(OUT/'404.html').read_text().replace('href="assets/','href="/second-look-website/assets/').replace('src="assets/','src="/second-look-website/assets/')
import re
s=re.sub(r'href="((?:how-it-works|compare|setup|cars)\.html[^"]*)"',r'href="/second-look-website/\1"',s).replace('href="./"','href="/second-look-website/"')
(OUT/'404.html').write_text(s)
# ---- The settings page for a computer: one file that also works after saving it, with no internet ----
import base64
page('computer.html','Settings from a computer','Change the ceiling unit\'s settings from a computer with a USB cable. Save the page once and it works without the internet.','''
<section class="head wrap" style="padding-bottom:28px"><h1>Settings by cable</h1><p class="lede">Say which car it's in, change the chimes and add or remove fobs from any computer. This page talks straight to the ceiling unit over a USB cable, and nothing goes online.</p></section>
<section class="wrap" style="padding-bottom:clamp(56px,8vw,110px)">
<div id="before"><ol class="stackv how"><li><strong>Take the unit out of the car, or unplug its power cable.</strong> While it's a prototype, never power it from the car and a computer at the same time.</li><li><strong>Join it to the computer</strong> with a USB-C cable that carries data.</li><li><strong>Press Connect</strong> and pick the USB device in the list. It may be called "USB JTAG/serial debug unit".</li></ol>
<p style="margin-top:28px"><button class="btn" id="connect" type="button">Connect</button></p></div>
<p id="status" role="status" class="lede" style="margin-top:18px"></p>
<div id="panel" hidden>
<div class="now"><span id="light" class="light"></span><div><h2 id="seat" tabindex="-1" aria-live="polite">Looking</h2><p id="far"></p></div></div>
<div class="group" id="thecar" style="margin-top:44px"><h3>The car it's in</h3><p id="carname" aria-live="polite"></p>
<div id="fits"><p id="carfit" class="small"></p>
<details id="picking"><summary>Choose your car</summary>
<form class="picker" onsubmit="return false"><label><span>Make</span><select id="make"></select></label><label><span id="modelname">Model</span><select id="model"></select></label><label><span id="yearname">Year</span><select id="year"></select></label></form>
<div id="plan" hidden><ul id="planlist"></ul><p><button class="btn" id="usecar" type="button">Use these settings</button></p></div></details>
<details id="tuning"><summary>Fine-tune</summary>
<label class="slide"><span>How far it looks <output id="lookv"></output></span><input type="range" id="look" min="3.5" max="6.5" step="0.5"><small>People farther from the radar than this don't count, unless it can read their breathing. Lower it if it notices people outside. Too low can miss a child, so sit in each seat and check after you change it.</small></label>
<label class="slide"><span>Alert after you leave <output id="waitv"></output></span><input type="range" id="wait" min="10" max="30" step="5"><small>Raise it if your keys go off while you're still walking around the car.</small></label>
<label class="slide"><span>Alert with no fob <output id="alonev"></output></span><input type="range" id="alone" min="2" max="15" step="1"><small>If you drove without your fob: how long the car can stand still with someone in back. Raise it if it goes off in traffic.</small></label></details>
<p style="margin-top:16px"><button class="btn line" id="suggested" type="button" hidden>Back to what we suggest</button></p></div></div>
<div class="two" style="margin-top:44px">
<div class="group"><h3>Sounds in the car</h3>
<label class="switch"><span>Beep during an alert<small>30 seconds after your keys go off, if someone is still there</small></span><input type="checkbox" role="switch" id="beep"></label>
<label class="switch"><span>Chime when I park with someone in back<small>One soft chime, and only if someone is there</small></span><input type="checkbox" role="switch" id="chime"></label>
<p style="margin-top:16px"><button class="btn line" id="play" type="button">Play the chime</button></p></div>
<div class="group"><h3>Key fobs</h3><p id="nofobs">None yet.</p><ul id="fobs" class="things"></ul>
<p style="margin-top:16px"><button class="btn" id="add" type="button">Add a fob</button></p>
<div id="adding" hidden><p>Hold the fob next to the unit. It chimes when it's added. If the fob belonged to another car, hold its button for 3 seconds first. <span id="left"></span></p><p style="margin-top:14px"><button class="btn line" id="cancel" type="button">Stop</button></p></div>
<div id="hasphones" hidden><h3 style="margin-top:36px">Phones</h3><ul id="phones" class="things"></ul></div></div>
</div>
<p class="small" style="margin-top:44px">Ceiling unit version <span id="version"></span></p><p style="margin-top:14px"><button class="btn line" id="stop" type="button">Disconnect</button></p>
</div></section>
<section class="band haze"><div class="wrap two"><div class="stackv"><h2>No internet at home?</h2></div><div class="stackv"><p>Save this page once, somewhere that has it. The saved file does everything this page does, on any computer with Chrome or Edge.</p><p><a class="btn" id="save" href="computer.html" download="second-look-settings.html">Save the page</a></p></div></div></section>
''')
p=OUT/'computer.html'; t=p.read_text(); css=(OUT/'assets/style.css').read_text()
for f in ('bricolage','instrument'): css=css.replace(f'fonts/{f}.woff2','data:font/woff2;base64,'+base64.b64encode((OUT/f'assets/fonts/{f}.woff2').read_bytes()).decode())
css+='''
.how{padding-left:1.2em;margin:0;max-width:62ch}
.now{display:flex;align-items:center;gap:26px;border-top:3px solid var(--ink);padding-top:28px}.now h2:focus{outline:0}
.light{width:64px;height:64px;border-radius:50%;background:var(--line);flex:none}.light.amber{background:#f0a020}.light.green{background:#2faa62}
.group h3{margin-bottom:8px}
.switch,.things li{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 0;border-top:1px solid var(--line);font-weight:600}
.switch{cursor:pointer}.switch small,.things small{display:block;font-weight:400;color:var(--soft);font-size:.92rem}
.switch input{appearance:none;width:58px;height:34px;border-radius:99px;background:#8496ad;position:relative;flex:none;margin:0;cursor:pointer;transition:background .15s}
.switch input::after{content:"";position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;background:#fff;transition:translate .15s}
.switch input:checked{background:var(--ink)}.switch input:checked::after{translate:24px 0}
#carname{font-weight:600;font-size:1.15rem}#picking{margin-top:18px}#picking .picker{padding:6px 0 20px}#plan ul{padding-bottom:14px}#plan p{padding-bottom:20px}
.slide{display:block;padding:12px 0 16px;max-width:62ch}.slide span{display:flex;justify-content:space-between;gap:16px;font-weight:600}.slide input{width:100%;height:32px;margin:4px 0;accent-color:var(--ink);cursor:pointer}.slide small{display:block;color:var(--soft);font-size:.92rem}
.things{list-style:none;margin:0;padding:0}.things li span{margin-right:auto}.things .btn{min-height:44px;padding:8px 16px}
.btn:disabled{opacity:.45;cursor:default}[hidden]{display:none!important}
'''
import re as _re
t=t.replace('<link rel="stylesheet" href="assets/style.css">','<style>'+css+'</style>')
t=_re.sub(r'<link rel="preload"[^>]*>\n','',t)
t=t.replace('href="assets/img/icon.svg"','href="data:image/svg+xml;base64,'+base64.b64encode((OUT/'assets/img/icon.svg').read_bytes()).decode()+'"')
t=_re.sub(r'href="((?:how-it-works|compare|setup|cars)\.html[^"]*)"',lambda m:f'href="{BASE}{m.group(1)}"',t).replace('href="./"',f'href="{BASE}"')
MENU=(OUT/'assets/site.js').read_text().split('// "Try walking away"')[0].strip()
t=t.replace('<script src="assets/site.js"></script>','<script>'+(OUT/'assets/cars.js').read_text()+'</script>\n<script>'+(OUT/'tools/computer.js').read_text()+'</script>\n<script>'+MENU+'</script>')
p.write_text(t)
