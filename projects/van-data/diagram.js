/* Data-flow diagram for the van story pages: six sources -> Cerbo GX -> three screens.
   Each page styles it through CSS variables: --d-box, --d-line, --d-ink, --d-sub, --d-hub, --d-hub-ink, --d-dot.
   Usage: <div class="flow" data-flow></div> ; drawn at real pixel size, wide or tall by the box's width. */
(() => {
  const SRC = [
    ["Victron gear", "battery, solar, alternator, inverter"],
    ["Velit gas heater", "Bluetooth (open source reverse engineering)"],
    ["LevelMate MAX", "Bluetooth"],
    ["Starlink dish", "API"],
    ["Ford Transit", "API"],
    ["Tank senders", "wired, plus tilt"],
  ];
  const OUT = [
    ["GX Touch screen", "in the van"],
    ["Cerbo web page", "on the van Wi-Fi"],
    ["emile.pink", "anywhere, while Starlink is on"],
  ];
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // wrap the small line to the box width (about 6.7 px a character at 13 px)
  const wrap = (s, w) => {
    const max = Math.max(8, Math.floor((w - 24) / 6.7)), out = [];
    for (const word of s.split(" ")) {
      const last = out[out.length - 1];
      if (last !== undefined && (last + " " + word).length <= max) out[out.length - 1] = last + " " + word; else out.push(word);
    }
    return out;
  };
  const lines = (list, w) => Math.max(...list.map(([, s]) => wrap(s, w).length));
  const hOf = n => 40 + n * 15;
  const box = (x, y, w, h, t, s, cls) => {
    const ls = wrap(s, w), ty = y + (h - (ls.length * 15 + 18)) / 2 + 14;
    return `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
      `<text x="${x + 14}" y="${ty}" class="t">${esc(t)}</text>` +
      ls.map((l, k) => `<text x="${x + 14}" y="${ty + 18 + k * 15}" class="s">${esc(l)}</text>`).join("") + `</g>`;
  };
  const wire = (d, i) =>
    `<path d="${d}" class="w"/>` +
    (still ? "" : `<circle r="4" class="dot"><animateMotion dur="${2.4 + (i % 3) * 0.5}s" repeatCount="indefinite" path="${d}"/></circle>`);

  const bw0 = W => Math.min(260, W * 0.3);
  function draw(el) {
    const W = el.clientWidth;
    let svg = "", H, n = 0;
    if (W >= 640) {
      const bw = Math.min(260, W * 0.3), bh = hOf(Math.max(lines(SRC, bw0(W)), lines(OUT, bw0(W)))), gap = 10;
      H = SRC.length * (bh + gap) - gap + 8;
      const hx = W / 2 - 80, hy = H / 2 - 60, hw = 160, hh = 120;
      SRC.forEach(([t, s], i) => {
        const y = 4 + i * (bh + gap), cy = y + bh / 2;
        svg += wire(`M${bw},${cy} C${(bw + hx) / 2},${cy} ${(bw + hx) / 2},${H / 2} ${hx},${H / 2}`, n++);
        svg += box(0, y, bw, bh, t, s, "src");
      });
      const oy0 = H / 2 - (3 * bh + 2 * gap) / 2;
      OUT.forEach(([t, s], i) => {
        const y = oy0 + i * (bh + gap), cy = y + bh / 2, x = W - bw;
        svg += wire(`M${hx + hw},${H / 2} C${(hx + hw + x) / 2},${H / 2} ${(hx + hw + x) / 2},${cy} ${x},${cy}`, n++);
        svg += box(x, y, bw, bh, t, s, "out");
      });
      svg += `<g class="hub"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" rx="14"/>` +
        `<text x="${W / 2}" y="${H / 2 - 8}" text-anchor="middle" class="ht">Cerbo GX</text>` +
        `<text x="${W / 2}" y="${H / 2 + 16}" text-anchor="middle" class="hs">runs my code</text>` +
        `<text x="${W / 2}" y="${H / 2 + 34}" text-anchor="middle" class="hs"></text></g>`;
    } else {
      // top to bottom: sources in a grid, the Cerbo under them, the screens under that
      const gap = 10, cols = W >= 460 ? 3 : 2, cw = (W - gap * (cols - 1)) / cols;
      const bh = hOf(lines(SRC, cw)), rows = Math.ceil(SRC.length / cols), top = rows * (bh + gap) - gap;
      const hw = 180, hh = 80, hy = top + 44, hb = hy + hh, oy = hb + 44;
      const ocols = W >= 460 ? 3 : 1, ow = ocols === 3 ? cw : W - 22;
      const oh = hOf(lines(OUT, ow));
      H = ocols === 3 ? oy + oh + 4 : oy + OUT.length * (oh + gap) - gap + 4;
      SRC.forEach(([t, s], i) => {
        const cx = (i % cols) * (cw + gap) + cw / 2, y = Math.floor(i / cols) * (bh + gap);
        svg += wire(`M${cx},${y + bh} L${cx},${top} C${cx},${hy - 12} ${W / 2},${top + 12} ${W / 2},${hy}`, n++);
      });
      if (ocols === 3) {
        OUT.forEach(([t, s], i) => {
          const cx = i * (cw + gap) + cw / 2;
          svg += wire(`M${W / 2},${hb} C${W / 2},${oy - 12} ${cx},${hb + 12} ${cx},${oy}`, n++);
        });
      } else {
        OUT.forEach(([t, s], i) => {
          const cy = oy + i * (oh + gap) + oh / 2;
          svg += wire(`M${W / 2},${hb} L${W / 2},${oy - 22} L8,${oy - 22} L8,${cy} L22,${cy}`, n++);
        });
      }
      SRC.forEach(([t, s], i) => { svg += box((i % cols) * (cw + gap), Math.floor(i / cols) * (bh + gap), cw, bh, t, s, "src"); });
      OUT.forEach(([t, s], i) => {
        svg += ocols === 3 ? box(i * (cw + gap), oy, cw, oh, t, s, "out") : box(22, oy + i * (oh + gap), ow, oh, t, s, "out");
      });
      svg += `<g class="hub"><rect x="${W / 2 - hw / 2}" y="${hy}" width="${hw}" height="${hh}" rx="14"/>` +
        `<text x="${W / 2}" y="${hy + 36}" text-anchor="middle" class="ht">Cerbo GX</text>` +
        `<text x="${W / 2}" y="${hy + 58}" text-anchor="middle" class="hs">runs my code</text></g>`;
    }
    el.style.height = H + "px";
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Six data sources feed the Cerbo GX, which shows everything on three screens.">${svg}</svg>`;
  }
  const css = document.createElement("style");
  css.textContent = `[data-flow]{position:relative;width:100%}[data-flow] svg{display:block;overflow:visible}
[data-flow] rect{fill:var(--d-box);stroke:var(--d-line);stroke-width:2}
[data-flow] .t{font-weight:700;font-size:15px;fill:var(--d-ink)}[data-flow] .s{font-size:13px;fill:var(--d-sub)}
[data-flow] .hub rect{fill:var(--d-hub);stroke:var(--d-hub)}[data-flow] .ht{font-weight:700;font-size:22px;fill:var(--d-hub-ink)}[data-flow] .hs{font-size:13px;fill:var(--d-hub-ink)}
[data-flow] .w{fill:none;stroke:var(--d-line);stroke-width:2.5;opacity:.7}[data-flow] .dot{fill:var(--d-dot)}`;
  document.head.appendChild(css);
  document.querySelectorAll("[data-flow]").forEach(el => { const ro = new ResizeObserver(() => draw(el)); ro.observe(el); });
})();
