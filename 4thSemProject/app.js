/* ---------------------------------------------------------
   Heavy Metal Contamination in India — dashboard logic
   Data source: data/states.json (CGWB Annual Ground Water
   Quality Report 2024 & 2025, PIB releases — see README.md)
--------------------------------------------------------- */

async function init() {
  const res = await fetch("data/states.json");
  const DATA = await res.json();

  const STATES = DATA.states;
  const SEVERITY_META = DATA.severityMeta;
  const NATIONAL = DATA.national;

  /* ---------- Projection: simple equirectangular fit to viewBox 500x545 ---------- */
  function project(lat, lon) {
    const x = (lon - 68) * 15.93 + 15;
    const y = (37 - lat) * 17.24 + 15;
    return [x, y];
  }

  /* Simplified India silhouette (approximate coastline, for context only) */
  const INDIA_OUTLINE =
    "M110.6,49.5 L174.3,66.7 L190.2,101.2 L222.1,135.7 L333.6,170.2 L381.4,187.4 L429.2,170.2 " +
    "L477,204.6 L445.1,239.1 L413.3,256.4 L397.3,273.6 L349.5,290.8 L309.7,308.1 L246,359.8 " +
    "L211,420.1 L198.2,480.5 L166.4,515 L147.2,489.1 L126.5,446 L107.4,385.7 L91.5,325.3 " +
    "L88.3,290.8 L30.9,265 L18.2,239.1 L46.9,170.2 L118.5,101.2 Z";

  /* ---------- KPI row ---------- */
  const kpiRow = document.getElementById("kpiRow");
  NATIONAL.kpis.forEach(([val, lbl]) => {
    const d = document.createElement("div");
    d.className = "kpi";
    d.innerHTML = `<div class="val">${val}</div><div class="lbl">${lbl}</div>`;
    kpiRow.appendChild(d);
  });

  /* ---------- Filter chips ---------- */
  const CONTAMINANT_FILTERS = ["All", "Arsenic", "Fluoride", "Uranium", "Nitrate", "Lead", "Cadmium", "Chromium"];
  let activeFilter = "All";
  const filtersEl = document.getElementById("filters");
  CONTAMINANT_FILTERS.forEach((f) => {
    const c = document.createElement("div");
    c.className = "chip" + (f === "All" ? " active" : "");
    c.textContent = f;
    c.onclick = () => {
      activeFilter = f;
      document.querySelectorAll(".chip").forEach((el) => el.classList.remove("active"));
      c.classList.add("active");
      applyFilter();
    };
    filtersEl.appendChild(c);
  });

  /* ---------- Map ---------- */
  const svg = document.getElementById("india");
  const tooltip = document.getElementById("tooltip");

  const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
  outline.setAttribute("d", INDIA_OUTLINE);
  outline.setAttribute("class", "india-shape");
  svg.appendChild(outline);

  STATES.forEach((s) => {
    const [x, y] = project(s.lat, s.lon);
    s._x = x;
    s._y = y;
    const meta = SEVERITY_META[s.severity];

    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.setAttribute("r", meta.r);
    dot.setAttribute("fill", meta.color);
    dot.setAttribute("class", "state-dot");
    dot.dataset.id = s.id;
    svg.appendChild(dot);
    s._dotEl = dot;

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", x);
    label.setAttribute("y", y - meta.r - 4);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "state-label");
    label.textContent = s.id;
    svg.appendChild(label);
    s._labelEl = label;

    dot.addEventListener("mouseenter", (e) => showTooltip(e, s));
    dot.addEventListener("mousemove", (e) => moveTooltip(e));
    dot.addEventListener("mouseleave", hideTooltip);
    dot.addEventListener("click", () => selectState(s));
  });

  function showTooltip(e, s) {
    const meta = SEVERITY_META[s.severity];
    tooltip.innerHTML = `<b>${s.name}</b><br>${meta.label}${
      s.contaminants.length ? "<br>" + s.contaminants.join(", ") : ""
    }`;
    tooltip.style.opacity = 1;
    moveTooltip(e);
  }
  function moveTooltip(e) {
    const wrap = document.getElementById("mapwrap").getBoundingClientRect();
    tooltip.style.left = e.clientX - wrap.left + 14 + "px";
    tooltip.style.top = e.clientY - wrap.top + 10 + "px";
  }
  function hideTooltip() {
    tooltip.style.opacity = 0;
  }

  function selectState(s) {
    const meta = SEVERITY_META[s.severity];
    const inner = document.getElementById("detailInner");
    inner.innerHTML = `
      <div class="state-title">${s.name}</div>
      <div class="severity-badge" style="background:${meta.color}22; color:${meta.color}; border:1px solid ${meta.color}66;">${meta.label}</div>
      <div class="tag-row">${
        s.contaminants.length
          ? s.contaminants.map((c) => `<span class="tag">${c}</span>`).join("")
          : `<span class="tag">No exceedances reported</span>`
      }</div>
      <p class="desc">${s.desc}</p>
      <div class="metric-list">
        ${s.metrics.map(([k, v]) => `<div class="metric"><span class="m-name">${k}</span><span class="m-val">${v}</span></div>`).join("")}
      </div>
      <div class="source-note">Source: CGWB Annual Ground Water Quality Report 2024 / 2025 &amp; related PIB disclosures. See README for full citations.</div>
    `;
  }

  function applyFilter() {
    STATES.forEach((s) => {
      const match =
        activeFilter === "All" ||
        s.contaminants.some((c) => c.toLowerCase().includes(activeFilter.toLowerCase()));
      s._dotEl.classList.toggle("dim", !match);
      s._labelEl.classList.toggle("dim", !match);
    });
  }

  /* ---------- Legend ---------- */
  const legendEl = document.getElementById("legend");
  Object.values(SEVERITY_META).forEach((meta) => {
    const span = document.createElement("span");
    span.innerHTML = `<i style="background:${meta.color}"></i>${meta.label}`;
    legendEl.appendChild(span);
  });

  /* ---------- Default national view ---------- */
  const inner = document.getElementById("detailInner");
  inner.innerHTML = `
    <h2>National overview</h2>
    <p class="desc">${NATIONAL.desc}</p>
    <div class="metric-list">
      ${NATIONAL.metrics.map(([k, v]) => `<div class="metric"><span class="m-name">${k}</span><span class="m-val">${v}</span></div>`).join("")}
    </div>
    <div class="source-note">Click any bubble on the map to drill into state-level detail.</div>
  `;
}

init().catch((err) => {
  console.error("Failed to load dashboard data:", err);
  document.getElementById("detailInner").innerHTML =
    `<p class="placeholder">Could not load data/states.json. If you opened this file directly (file://), run a local server instead — see README.md.</p>`;
});
