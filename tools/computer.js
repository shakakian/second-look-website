"use strict";
{
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const can = "serial" in navigator;
  let port = null, reader = null, writer = null, waiting = null, queue = Promise.resolve(), shown = -1, live = false;

  const say = (text) => { $("status").textContent = text; };
  const view = (on) => { $("before").hidden = on; $("panel").hidden = !on; };

  if (!can) {
    $("connect").disabled = true;
    say("This needs Chrome or Edge on a computer. Other browsers and phones can't talk to the cable.");
  }

  // The unit also prints notes for people. Its answers are the lines that start with {.
  async function listen() {
    const text = new TextDecoder();
    let rest = "";
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        rest += text.decode(value, { stream: true });
        const lines = rest.split(/\r?\n/);
        rest = lines.pop().slice(-2000);
        for (const line of lines) {
          if (!line.startsWith("{") || !waiting) continue;
          let answer;
          try { answer = JSON.parse(line); } catch { continue; }
          const w = waiting;
          waiting = null;
          w(answer);
        }
      }
    } catch { /* unplugged */ }
    closed();
  }

  // One question at a time, because the answers don't say which question they belong to.
  function ask(command, patience = 1500) {
    const turn = queue.then(async () => {
      if (!writer) return null;
      const answer = new Promise((r) => { waiting = r; });
      await writer.write(new TextEncoder().encode(JSON.stringify(command) + "\n"));
      const got = await Promise.race([answer, wait(patience).then(() => null)]);
      if (!got) waiting = null;
      return got;
    }).catch(() => null);
    queue = turn;
    return turn;
  }

  async function connect() {
    try {
      port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x303a }] });
    } catch {
      say("Nothing was picked. If the list was empty, check that the cable carries data and not only power.");
      return;
    }
    try {
      await port.open({ baudRate: 115200 });
    } catch {
      say("Another program is using the unit. Close it, or unplug the cable and plug it back in.");
      return;
    }
    reader = port.readable.getReader();
    writer = port.writable.getWriter();
    listen();
    $("connect").disabled = true;
    say("Connecting");
    let hello = null;
    for (let i = 0; i < 8 && !hello && writer; i++) hello = await ask({ cmd: "ping" }, 1200);  // it may be starting up
    if (!hello || !hello.fw) {
      say(hello ? "This unit has older software. It needs version 2.1 or newer." : "The unit didn't answer. Unplug the cable, plug it back in and try again.");
      await disconnect();
      return;
    }
    $("version").textContent = hello.fw;
    say("");
    live = true;
    shown = -1;
    view(true);
    $("seat").focus();
    while (live) {
      await refresh();
      await wait(700);
    }
  }

  async function disconnect() {
    live = false;
    const p = port;
    try { await reader?.cancel(); } catch { /* gone */ }
    try { reader?.releaseLock(); writer?.releaseLock(); } catch { /* gone */ }
    reader = writer = port = null;
    try { await p?.close(); } catch { /* gone */ }
    $("connect").disabled = !can;
  }

  function closed() {
    if (!live) return;
    disconnect();
    view(false);
    say("The unit was unplugged.");
  }

  async function refresh() {
    const now = await ask({ cmd: "now" });
    if (!now || !now.occ) return;
    const seat = !now.rok ? ["The radar isn't answering", "none"] : { OCCUPIED: ["Someone's there", "amber"], EMPTY: ["It's empty", "green"] }[now.occ] || ["Not sure yet", "none"];
    if ($("seat").textContent !== seat[0]) $("seat").textContent = seat[0];
    $("light").className = "light " + seat[1];
    $("far").textContent = now.occ === "OCCUPIED" && now.d > 0 ? `${(now.d * 3.281).toFixed(1)} feet away` : "";
    $("adding").hidden = !(now.pair > 0);
    $("add").hidden = now.pair > 0;
    $("left").textContent = now.pair > 0 && now.pair < 1000 ? `${now.pair} seconds left.` : "";
    fobs.forEach((f) => {
      const row = $("fob" + f.id);
      if (!row) return;
      const here = now["f" + f.id] === 1, mv = now[`f${f.id}mv`];
      row.querySelector("small").textContent = !here ? "Not here" : mv > 0 ? `Here, battery ${mv < 3450 ? "low. Charge it" : "fine"}` : "Here";
      row.querySelector(".beep").disabled = !here;
    });
    if (now.cv !== shown && await describe()) shown = now.cv;
  }

  // ---- The car it's in. The list of cars and what to set for each is assets/cars.js, the same as in the app. ----
  const NONE = "My car isn't listed";
  const OUTLETS = { cut: ["Goes off with the car", "outlet goes off"], on: ["Stays on", "outlet stays on"], test: ["I don't know yet", "outlet not tested"] };
  const minutes = (n) => `${n} minute${n === 1 ? "" : "s"}`, half = (cm) => Math.round(cm / 15.24) / 2, cm = (feet) => Math.round(feet * 30.48);
  const other = (kind, does) => ({ name: `${KIND[kind].name[0].toUpperCase()}${KIND[kind].name.slice(1)} (${OUTLETS[does][1]})`, kind, plug: "", does,
    ...settingsFor(kind, does, "", does === "test" ? "none" : "tested") });
  function listed(make, model, year) {
    const [kind, rows] = CARS[make][model];
    const [, , does, plug, sure] = rows.find((r) => year >= r[0] && year <= r[1]) || [0, 0, "test", "Test it first", "none"];
    return { name: `${year} ${make} ${model.replace(/ \(.*\)/, "")}`, kind, does, plug: /^Test/.test(plug) ? "" : plug, ...settingsFor(kind, does, plug, sure) };
  }
  const yearsOf = (make, model) => { const r = CARS[make][model][1], all = []; for (let y = r[r.length - 1][1]; y >= r[0][0]; y--) all.push(y); return all; };
  function find(name) {
    for (const k in KIND) for (const d in OUTLETS) if (other(k, d).name === name) return other(k, d);
    for (const mk in CARS) for (const md in CARS[mk]) for (const y of yearsOf(mk, md)) {
      const c = listed(mk, md, y);
      if (c.name === name) return c;
    }
    return null;
  }
  const fill = (el, first, items) => {
    el.replaceChildren(...[["", first], ...items].map(([value, text]) => Object.assign(document.createElement("option"), { value, textContent: text })));
    el.disabled = !items.length;
  };
  const same = (list) => list.map((x) => [x, x]);
  function picked() {
    const [a, b, c] = ["make", "model", "year"].map((id) => $(id).value);
    return !a || !b || !c ? null : a === NONE ? other(b, c) : listed(a, b, +c);
  }
  function plan() {
    const c = picked();
    $("plan").hidden = !c;
    if (!c) return;
    $("planlist").replaceChildren(...[`Looks as far as ${half(c.look)} feet`, `Alerts ${c.wait} seconds after you leave`, `With no fob, alerts after ${minutes(c.alone / 60)} of standing still`,
      c.chime ? "One soft chime when you park with someone in back" : ["on", "timer"].includes(c.does) ? "Leaves the parking chime as it is. This outlet stays on, so the chime needs a phone" : "Leaves the parking chime as it is until you know what the outlet does",
      `Goes here: ${KIND[c.kind].spot}`, ...(c.plug ? [`Plug it in here: ${c.plug}.`] : [])]
      .map((t) => Object.assign(document.createElement("li"), { textContent: t })));
  }
  // The chime is only ever switched on here. Off could undo what someone set up with a phone.
  const use = (c) => ask({ cmd: "set", car: c.name, look: c.look, wait: c.wait, alone: c.alone, ...(c.chime ? { chime: 1 } : {}) });
  let suggestion = null;
  function describeCar(c) {
    const fits = c.look > 0;
    $("fits").hidden = !fits;
    if (!fits) { $("carname").textContent = "This unit needs version 2.2 before it can be set up for your car."; return; }
    suggestion = c.car ? find(c.car) : null;
    const s = suggestion, changed = !!s && (half(s.look) !== half(c.look) || s.wait !== c.wait || s.alone !== c.alone || (s.chime === 1 && c.chime !== 1));
    $("carname").textContent = c.car || "Not chosen yet";
    $("carfit").textContent = !c.car ? "Choose it and the timing, the chime and how far it looks are set to suit it." : changed ? "You changed some settings." : s ? "Everything is set for it." : "";
    $("picking").querySelector("summary").textContent = c.car ? "Change your car" : "Choose your car";
    $("suggested").hidden = !changed;
    for (const [id, v] of [["look", half(c.look)], ["wait", c.wait], ["alone", c.alone / 60]]) { $(id).value = v; tell(id); }
  }
  const SAY = { look: (v) => `${v} feet`, wait: (v) => `${v} seconds`, alone: (v) => minutes(Math.round(v)) };
  const SEND = { look: cm, wait: (v) => v, alone: (v) => v * 60 };
  const tell = (id) => { $(id + "v").textContent = SAY[id](+$(id).value); };

  let fobs = [];
  async function describe() {
    const c = await ask({ cmd: "cfg" });
    if (!c || c.cmd !== "cfg") return false;
    $("beep").checked = c.beep === 1;
    $("chime").checked = c.chime === 1;
    describeCar(c);
    fobs = c.fobs;
    $("fobs").replaceChildren(...c.fobs.map((f) => row("fob", f.id, `Fob ${f.id}`, f.on ? "Here" : "Not here", true)));
    $("phones").replaceChildren(...c.phones.map((p) => row("phone", p.id, p.n, "Phone", false)));
    $("nofobs").hidden = c.fobs.length > 0;
    $("hasphones").hidden = c.phones.length === 0;
    $("add").disabled = c.fobs.length >= 2;
    return true;
  }

  function row(kind, id, name, note, beeps) {
    const li = document.createElement("li"), what = document.createElement("span"), small = document.createElement("small");
    li.id = kind + id;
    what.append(name, small);
    small.textContent = note;
    li.append(what);
    if (beeps) li.append(button("Beep", "beep", () => ask({ cmd: "ring", fob: id }), name));
    let sure = 0;
    const remove = button("Remove", "", async () => {
      if (Date.now() - sure > 4000) {
        sure = Date.now();
        remove.textContent = "Press again to remove";
        setTimeout(() => { remove.textContent = "Remove"; }, 4000);
        return;
      }
      await ask({ cmd: "forget", [kind]: id });
      shown = -1;
    }, name);
    li.append(remove);
    return li;
  }
  function button(text, extra, run, name) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn line " + extra;
    b.textContent = text;
    b.setAttribute("aria-label", `${text} ${name}`);
    b.addEventListener("click", run);
    return b;
  }

  fill($("make"), "Make", same([...Object.keys(CARS), NONE])); fill($("model"), "Model", []); fill($("year"), "Year", []);
  $("make").addEventListener("change", () => {
    const a = $("make").value, none = a === NONE;
    $("modelname").textContent = none ? "Kind of car" : "Model";
    $("yearname").textContent = none ? "After you park, the outlet" : "Year";
    fill($("model"), none ? "Kind" : "Model", none ? Object.entries(KIND).map(([id, k]) => [id, k.name[0].toUpperCase() + k.name.slice(1)]) : a ? same(Object.keys(CARS[a])) : []);
    fill($("year"), none ? "Outlet" : "Year", []);
    plan();
  });
  $("model").addEventListener("change", () => {
    const a = $("make").value, b = $("model").value;
    if (a === NONE) fill($("year"), "Outlet", b ? Object.entries(OUTLETS).map(([id, o]) => [id, o[0]]) : []);
    else fill($("year"), "Year", b ? same(yearsOf(a, b)) : []);
    plan();
  });
  $("year").addEventListener("change", plan);
  $("usecar").addEventListener("click", async () => { const c = picked(); if (c && await use(c)) $("picking").open = false; });
  $("suggested").addEventListener("click", () => { if (suggestion) use(suggestion); });
  for (const id of ["look", "wait", "alone"]) {
    $(id).addEventListener("input", () => tell(id));
    $(id).addEventListener("change", () => ask({ cmd: "set", [id]: SEND[id](+$(id).value) }));
  }

  if (location.protocol === "file:") $("save").closest("section").hidden = true;  // this is the saved copy
  $("connect").addEventListener("click", connect);
  $("stop").addEventListener("click", async () => { await disconnect(); view(false); say("Disconnected. You can unplug the cable."); });
  $("beep").addEventListener("change", (e) => { ask({ cmd: "set", beep: e.target.checked ? 1 : 0 }); });
  $("chime").addEventListener("change", (e) => { ask({ cmd: "set", chime: e.target.checked ? 1 : 0 }); });
  $("play").addEventListener("click", () => ask({ cmd: "chime" }));
  $("add").addEventListener("click", () => ask({ cmd: "pair", on: 1 }));
  $("cancel").addEventListener("click", () => ask({ cmd: "pair", on: 0 }));
}
