# Heavy Metal Contamination in India — Dashboard

An interactive dashboard visualising **heavy metal and groundwater
contamination** across India, built from Government of India survey data
(Central Ground Water Board).

Click a state on the bubble map for a detail panel; use the filter chips to
highlight states affected by a specific contaminant (arsenic, fluoride,
uranium, nitrate, lead, cadmium, chromium).

## Project structure

```
heavy-metal-contamination-india/
├── index.html        # markup / page structure
├── css/
│   └── style.css      # all styling
├── js/
│   └── app.js          # map rendering, filtering, interactivity
├── data/
│   └── states.json      # contamination data (edit this to update figures)
└── README.md
```

## Running it locally

The app loads `data/states.json` with `fetch()`, which most browsers block
on the plain `file://` protocol. So don't just double-click `index.html` —
run a tiny local server from the project folder instead:

```bash
# Python (built-in on most systems)
python3 -m http.server 8000

# or Node
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Deploying with GitHub Pages

1. Create a new GitHub repository (e.g. `heavy-metal-contamination-india`).
2. From inside this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: India heavy metal contamination dashboard"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source → Deploy from branch → `main` / root**.
4. Your dashboard will be live at:
   `https://<your-username>.github.io/<repo-name>/`

GitHub Pages serves over HTTPS, so the `fetch("data/states.json")` call
works there without any extra configuration — no local server needed once
it's deployed.

## Updating the data

All contamination figures live in `data/states.json` — add a state, change
a severity tier, or update a metric there and refresh the page (no code
changes needed). `severityMeta` controls the five severity tiers (colour,
bubble radius, label); `national` controls the KPI row and national summary
panel.

## Data sources

- Central Ground Water Board (CGWB), **Annual Ground Water Quality Report
  2024**, Ministry of Jal Shakti — https://cgwb.gov.in/en/annual-ground-water-quality-report-2024
- CGWB, **Annual Ground Water Quality Report 2025** (2024 sampling cycle),
  as summarised in press/Parliament disclosures (Dec 2025)
- PIB, Parliament Question on the Annual Groundwater Quality Report —
  https://www.pib.gov.in/PressReleasePage.aspx?PRID=2109942
- PIB, "Heavy Metals in Ground Water" (Rajya Sabha reply) —
  https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1782285
- CGWB state-level Ground Water Quality reports (e.g. Odisha 2024)
- National Aquifer Mapping and Management Programme (NAQUIM)

## Important notes

- This is an **illustrative synthesis**, not an official CGWB product.
- State markers sit at an approximate geographic centroid on a simplified
  outline of India for visual orientation — it is **not** a survey-grade
  boundary map.
- Severity tiers (Safe / Low / Moderate / High / Severe) are a qualitative
  reading of the cited reports, meant for quick orientation only.
- For technical, legal, or health-related decisions, always refer to the
  original CGWB reports for exact sample counts, district-level breakdowns,
  and BIS (Bureau of Indian Standards) permissible-limit definitions.

## License

MIT — see `LICENSE`.
