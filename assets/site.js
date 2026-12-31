// Menu on small screens
{
  const b = document.querySelector(".menu"), nav = document.querySelector(".top nav");
  b?.addEventListener("click", () => b.setAttribute("aria-expanded", nav.classList.toggle("open")));
}

// "Try walking away" on the home page
{
  const demo = document.querySelector(".demo");
  if (demo) {
    const $ = (s) => demo.querySelector(s);
    const stage = $(".stage"), who = $(".who"), rings = $(".rings"), slider = $("#walk"), says = { keys: $("#keys"), phone: $("#phone"), car: $("#car") };
    const REACH = 42; // where the keys lose the car, on the 0-100 slider
    let timer = 0, state = "";
    const seat = () => demo.querySelector("input[name=seat]:checked").value;
    const say = (k, text, loud) => { says[k].textContent = text; says[k].parentElement.classList.toggle("loud", !!loud); };
    const place = () => {
      const x = +slider.value / 100, w = stage.clientWidth, start = w * 0.4, end = w - who.clientWidth - 14;
      const left = start + (end - start) * x;
      who.style.left = left + "px";
      rings.style.left = left + who.clientWidth * 0.84 + "px";
      rings.style.top = who.offsetTop + who.clientHeight * 0.556 + "px";
    };
    const settle = (s) => {
      state = s;
      stage.classList.toggle("alarm", s === "alarm");
      if (s === "near") {
        say("keys", "Silent"); say("phone", "Silent");
        say("car", { child: "Someone's in the seat", taken: "The seat is empty", empty: "The seat is empty" }[seat()]);
      } else if (s === "wait") {
        say("keys", "Waiting 15 seconds"); say("phone", "Waiting"); say("car", "Out of reach");
      } else if (s === "alarm") {
        say("keys", "Alarm", true); say("phone", "Rings", true); say("car", "Beeps too, if you turn that on");
      } else if (s === "ask") {
        say("keys", "Silent"); say("phone", "One ding, or nothing"); say("car", "Silent");
      } else {
        say("keys", "Silent"); say("phone", "Silent"); say("car", "Silent");
      }
    };
    const update = () => {
      place();
      const away = +slider.value > REACH;
      if (!away) { clearTimeout(timer); timer = 0; if (state !== "near") settle("near"); return; }
      if (state !== "near") return;
      if (seat() !== "child") { settle(seat() === "taken" ? "ask" : "quiet"); return; }
      settle("wait");
      timer = setTimeout(() => settle("alarm"), 1800);
    };
    slider.addEventListener("input", update);
    demo.querySelectorAll("input[name=seat]").forEach((r) => r.addEventListener("change", () => { clearTimeout(timer); state = ""; settle("near"); update(); }));
    addEventListener("resize", place);
    who.complete ? place() : who.addEventListener("load", place);
    settle("near");
    place();
  }
}

// Pick your car
{
  const form = document.querySelector(".picker");
  if (form && typeof CARS !== "undefined") {
    const make = form.querySelector("#make"), model = form.querySelector("#model"), year = form.querySelector("#year"), out = document.querySelector("#result");
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const fill = (el, first, items) => { el.innerHTML = `<option value="">${first}</option>` + items.map((i) => `<option>${esc(i)}</option>`).join(""); el.disabled = !items.length; };
    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const years = (m) => { const r = m[1], all = []; for (let y = r[r.length - 1][1]; y >= r[0][0]; y--) all.push(y); return all; };

    let choice = null;  // whether to show the extension, once someone has said so
    const show = () => {
      if (!make.value || !model.value || !year.value) {
        out.innerHTML = `<figure>${drawing(make.value && model.value ? CARS[make.value][model.value][0] : "mini", !make.value || !model.value || !!(EXT[CARS[make.value][model.value][0]] || {}).usual)}<figcaption class="small">Choose your ${!make.value ? "make" : !model.value ? "model" : "year"} to see yours.</figcaption></figure>`;
        return;
      }
      const [kind, rows] = CARS[make.value][model.value], y = +year.value;
      const [, , does, plug, sure, link, extra] = rows.find((r) => y >= r[0] && y <= r[1]) || [0, 0, "test", "Test it first", "none", ""];
      const x = EXT[kind], ext = !!x && (choice === null ? x.usual : choice);
      const k = { ...KIND[kind], ...(ext ? x : {}) }, [title, why] = DOES[does], name = `${y} ${make.value} ${model.value.replace(/ \(.*\)/, "")}`;
      const test = does === "test" || sure === "guess" || sure === "clash" || /^Test/.test(plug);
      out.innerHTML = `
        <h2 tabindex="-1">${esc(name)}</h2>
        ${x ? `<fieldset class="picks"><legend>What are you putting in?</legend>
          <label><input type="radio" name="ext" value="1"${ext ? " checked" : ""}><span>With the extension</span></label>
          <label><input type="radio" name="ext" value=""${ext ? "" : " checked"}><span>Main unit only</span></label></fieldset>` : ""}
        <figure>${drawing(kind, ext)}<figcaption class="small">A typical ${k.name}, cut away. Blue is what the radar sees. ${ext ? "The dashed lines are the cables. The extension is coming next, and we're still building it." : "The dashed line is the cable."}</figcaption></figure>
        <dl class="facts">
          <div><dt>After you park, the outlet</dt><dd>${title}</dd></div>
          <div><dt>Plug in here</dt><dd>${esc(plug)}</dd></div>
          <div><dt>${ext ? "Main unit" : "Ceiling unit"}</dt><dd>${k.where || { sedan: "Over the back seat", suv2: "Over the back seat", van: "Between two rows" }[kind] || "Between rows 2 and 3"}</dd></div>
          ${ext ? `<div><dt>Extension</dt><dd>${k.where2}</dd></div>` : ""}
          <div><dt>Power cable</dt><dd>${k.cable}</dd></div>
        </dl>
        <p style="margin-top:22px">${why}${ext && (does === "cut" || does === "door") ? " With the extension, expect closer to 4 minutes." : ""}${extra ? " " + esc(extra) : ""}</p>
        <p class="small" style="margin-top:10px">How we know: ${SURE[sure]}${link ? `. <a href="${esc(link)}" rel="noopener">See the source</a>` : ""}.</p>
        <ol class="steps" style="margin-top:44px">
          ${test ? `<li><h3>Test the outlet first</h3><p>We're not sure enough about this one. With the car on, plug a phone into the outlet. Turn the car off, get out, shut the door and watch through the window for a minute. If the phone stops charging, it goes off with the car. Second Look works either way, but it's good to know which you have.</p></li>` : ""}
          <li><h3>Put up the ${ext ? "main" : "ceiling"} unit</h3><div class="stackv"><p>${k.spot}</p><p>${k.watch}</p></div></li>
          ${ext ? `<li><h3>Add the extension</h3><div class="stackv"><p>${k.spot2}</p><p>Join the two with a USB-C cable along the middle of the ceiling, ${k.link}. Use one that carries data, not a charge-only cable. There's nothing to pair: the main unit does the thinking for both.</p></div></li>` : ""}
          <li><h3>Run the ${ext ? "power " : ""}cable</h3><div class="stackv"><p>${k.cable} Run it forward along the middle of the ceiling, across the top of the windshield, and down the edge of the glass on the passenger side. Tape it along the route before you tuck it in.</p>
            <p class="warn"><strong>Stay away from airbags.</strong> Most cars have curtain airbags along the edges of the ceiling and inside the front pillars. Keep the cable against the glass, never under the pillar cover or across it. <a href="setup.html">Setup</a> shows how. If you're not sure, have a dash cam shop run it.</p></div></li>
          <li><h3>Plug it in</h3><p>${esc(plug)}. ${/USB port$/.test(plug) && !/12V/.test(plug) ? "" : "Use a 12V-to-USB plug that gives at least 2 amps. "}The unit starts by itself.</p></li>
          <li><h3>Check what it sees</h3><ul><li>Sit in ${k.seats}, one at a time, for two minutes. Then press the unit's button: its light should turn amber.</li><li>Sit in the driver's seat with the back empty and press it again. It should turn green. If it doesn't, tilt the unit back or move it a few inches.</li><li>Never test by leaving a child alone in the car.</li></ul></li>
        </ol>
        <p><a class="btn" href="setup.html#fob">Next: pair your keys</a></p>`;
      out.querySelectorAll("input[name=ext]").forEach((i) => i.addEventListener("change", () => {
        choice = i.value === "1";
        show();
        out.querySelector("input[name=ext]:checked").focus();
      }));
      history.replaceState(null, "", `#${slug(make.value)}/${slug(model.value)}/${y}`);
    };
    make.addEventListener("change", () => { fill(model, "Model", make.value ? Object.keys(CARS[make.value]) : []); fill(year, "Year", []); show(); });
    model.addEventListener("change", () => { fill(year, "Year", model.value ? years(CARS[make.value][model.value]) : []); show(); });
    year.addEventListener("change", show);
    fill(make, "Make", Object.keys(CARS)); fill(model, "Model", []); fill(year, "Year", []);
    show();

    // A link such as cars.html#honda/odyssey/2019 opens that car.
    const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split("/");
    const mk = Object.keys(CARS).find((m) => slug(m) === a);
    if (mk) {
      make.value = mk; make.dispatchEvent(new Event("change"));
      const md = Object.keys(CARS[mk]).find((m) => slug(m) === b);
      if (md) { model.value = md; model.dispatchEvent(new Event("change")); if (c) { year.value = c; show(); } }
    }
  }
}

// A cut-away side view: body, rows of seats, the ceiling unit, what it sees and the cable.
// ext: also draw the extension, a second radar that hangs off the first.
function drawing(kind, ext) {
  const T = {
    sedan: { d: "M78 272Q62 270 66 240Q70 214 104 206L236 188Q306 116 384 106L556 106Q640 112 706 182L806 194Q836 200 836 232L836 262Q836 272 824 272Z", c: "M262 190Q318 130 388 122L552 122Q620 128 676 186L690 246L262 246Z", w: [206, 700], roof: 122, rows: [388, 560], kids: [1], unit: 540, dash: [282, 206] },
    suv2: { d: "M78 272Q60 270 66 238Q70 206 106 198L240 180Q292 98 356 90L738 90Q782 94 806 170Q832 182 832 216L832 262Q832 272 820 272Z", c: "M264 184Q310 116 362 106L732 106Q764 110 786 178L794 246L264 246Z", w: [208, 700], roof: 106, rows: [384, 566], kids: [1], unit: 546, dash: [284, 204] },
    suv3: { d: "M72 272Q54 270 60 238Q64 206 100 198L226 180Q278 98 342 88L776 88Q814 92 836 168Q856 180 856 214L856 262Q856 272 844 272Z", c: "M250 184Q296 114 350 104L770 104Q798 108 816 176L822 246L250 246Z", w: [196, 716], roof: 104, rows: [352, 508, 652], kids: [1, 2], unit: 566, dash: [270, 204] },
    mini: { d: "M70 272Q52 270 60 236Q68 208 108 196L196 170Q272 90 360 82L782 82Q820 86 842 164Q858 178 858 214L858 262Q858 272 846 272Z", c: "M224 178Q286 108 366 98L776 98Q804 102 822 172L828 246L224 246Z", w: [186, 726], roof: 98, rows: [346, 508, 656], kids: [1, 2], unit: 568, dash: [246, 202] },
    big: { d: "M66 272Q50 270 54 230Q56 196 82 190L226 178Q266 90 322 84L816 84Q848 86 856 160L864 262Q864 272 852 272Z", c: "M250 182Q284 108 330 100L808 100Q832 102 838 168L844 246L250 246Z", w: [182, 730], roof: 100, rows: [346, 510, 676], kids: [1, 2], unit: 576, dash: [270, 202] },
    van: { d: "M56 272Q44 270 46 232Q50 198 86 184L142 168Q192 60 256 50L834 50Q864 52 866 84L874 262Q874 272 862 272Z", c: "M170 172Q214 74 264 66L826 66Q848 68 850 96L856 246L170 246Z", w: [160, 744], roof: 66, rows: [280, 408, 524, 640, 756], kids: [1, 2], unit: 446, dash: [192, 196] },
  }[kind];
  const two = ext && { mini: [496, 644], suv3: [498, 642], big: [500, 666], van: [454, 688] }[kind];
  if (two) { T.unit = two[0]; T.kids = T.rows.map((_, i) => i).slice(1); }
  const units = two || [T.unit];
  const floor = 246, seat = (x) => `<g fill="#6f86a6"><rect x="${x - 34}" y="${floor - 46}" width="58" height="20" rx="9"/><rect x="${x - 26}" y="${floor - 30}" width="38" height="30" rx="5" fill="#5b7192"/><rect x="${x + 8}" y="${floor - 112}" width="22" height="84" rx="10" transform="rotate(7 ${x + 19} ${floor - 40})"/></g>`;
  const kid = (x) => `<g><path d="M${x - 34} ${floor - 40}q-8-10 2-14l28-6 0-38q0-12 12-12h8q10 0 10 10v52q0 14-14 14h-36q-6 0-10-6z" fill="#13243d"/><circle cx="${x - 2}" cy="${floor - 92}" r="15" fill="#f2b390"/><path d="M${x - 16} ${floor - 76}h20v26h-34q-6-8 2-12l10-3z" fill="#f4c84f"/></g>`;
  const chest = floor - 68, u = T.unit, drop = chest - T.roof - 12, half = two && kind !== "van" ? 84 : Math.min(118, drop * 1.7 + 14);
  const [dx, dy] = T.dash, first = T.c.match(/Q\d+ \d+ (\d+) (\d+)/);
  const cable = `M${u - 30} ${T.roof + 6}L${+first[1] + 14} ${+first[2] + 5}Q${+first[1] - 28} ${+first[2] + 8} ${dx + 34} ${dy - 26}L${dx} ${dy}`;
  T.top = +T.d.match(/Q\d+ \d+ \d+ (\d+)L/g).map((q) => q.match(/(\d+)L/)[1]).reduce((a, b) => Math.min(a, b));
  const y0 = two ? Math.min(24, T.top - 46) : 24;
  return `<svg viewBox="30 ${y0} 860 ${324 - y0}" role="img" aria-label="Side view: the ${two ? "main unit and the extension behind it, joined by a cable," : "ceiling unit"} above the back seats, with the power cable running forward along the ceiling to an outlet at the dash">
    <defs><linearGradient id="see" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8fe0" stop-opacity=".62"/><stop offset="1" stop-color="#2f8fe0" stop-opacity=".12"/></linearGradient><clipPath id="cab"><path d="${T.c}"/></clipPath></defs>
    <rect x="30" y="300" width="860" height="6" rx="3" fill="#c9d4e1"/>
    <path d="${T.d}" fill="#13243d"/><path d="${T.c}" fill="#e9f1f8"/>
    <g clip-path="url(#cab)">${T.rows.map(seat).join("")}${T.kids.map((i) => kid(T.rows[i])).join("")}${units.map((c) => `<path d="M${c - 20} ${T.roof + 14}L${c - half} ${floor - 26}H${c + half}L${c + 20} ${T.roof + 14}Z" fill="url(#see)"/>`).join("")}</g>
    ${T.w.map((x) => `<circle cx="${x}" cy="266" r="38" fill="#0b1526"/><circle cx="${x}" cy="266" r="19" fill="#b9c8dc"/>`).join("")}
    <path d="${cable}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path class="flow" d="${cable}" fill="none" stroke="#e8803a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${two ? `<path d="M${u + 30} ${T.roof + 7}H${two[1] - 24}" stroke="#fff" stroke-width="8"/><path class="flow" d="M${u + 30} ${T.roof + 7}H${two[1] - 24}" stroke="#2f8fe0" stroke-width="5" stroke-linecap="round"/>
    <rect x="${two[1] - 22}" y="${T.roof - 1}" width="44" height="16" rx="8" fill="#fff" stroke="#13243d" stroke-width="3"/>
    ${[["Main unit", u], ["Extension", two[1]]].map(([t, x]) => `<text x="${x}" y="${T.top - 14}" text-anchor="middle" font-family="Instrument,sans-serif" font-weight="600" font-size="27" fill="#13243d">${t}</text>`).join("")}` : ""}
    <circle cx="${dx}" cy="${dy}" r="13" fill="#e8803a" stroke="#fff" stroke-width="3"/><path d="M${dx - 4} ${dy - 5}v5M${dx + 4} ${dy - 5}v5M${dx - 6} ${dy + 1}h12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <rect x="${u - 28}" y="${T.roof - 2}" width="56" height="18" rx="9" fill="#fff" stroke="#13243d" stroke-width="3"/><circle cx="${u + 16}" cy="${T.roof + 7}" r="3.2" fill="#2f8fe0"/>
  </svg>`;
}

// A drawing on any other page: <figure data-drawing="van"></figure>
document.querySelectorAll("[data-drawing]").forEach((f) => { f.innerHTML = drawing(f.dataset.drawing, true); });
