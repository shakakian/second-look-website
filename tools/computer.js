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

  let fobs = [];
  async function describe() {
    const c = await ask({ cmd: "cfg" });
    if (!c || c.cmd !== "cfg") return false;
    $("beep").checked = c.beep === 1;
    $("chime").checked = c.chime === 1;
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

  if (location.protocol === "file:") $("save").closest("section").hidden = true;  // this is the saved copy
  $("connect").addEventListener("click", connect);
  $("stop").addEventListener("click", async () => { await disconnect(); view(false); say("Disconnected. You can unplug the cable."); });
  $("beep").addEventListener("change", (e) => { ask({ cmd: "set", beep: e.target.checked ? 1 : 0 }); });
  $("chime").addEventListener("change", (e) => { ask({ cmd: "set", chime: e.target.checked ? 1 : 0 }); });
  $("play").addEventListener("click", () => ask({ cmd: "chime" }));
  $("add").addEventListener("click", () => ask({ cmd: "pair", on: 1 }));
  $("cancel").addEventListener("click", () => ask({ cmd: "pair", on: 0 }));
}
