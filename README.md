# Low-burden Mode Accessibility

An entry for the PTOD (Open Data Challenge for Public Transportation in Tokyo)
2026 challenge. The app helps people who need, or prefer, a low-effort route
through Tokyo's train stations: wheelchair users, people with strollers or
luggage, older travellers, and anyone who wants to avoid crowds.

## Goals

1. **Station facility info:** show where a station's elevators, escalators,
   slopes, wide IC gates, baby rooms, lockers, and step-free paths are across
   multiple floors.
2. **Real-time congestion:** highlight the busy areas of a station right now,
   and point users to quieter, open spaces in the station.

## Key frontend features

- **3D multi-floor station explorer (MapLibre GL + deck.gl):** extruded floor
  layouts from `3F` down to `B5F`, vertical elevator shafts, platform car-to-lift
  markers, and an `ALL` 3D stacked view.
- **2-leg multi-floor step-free routing:** automatically selects the best
  transfer elevator between floors, animates the floor-to-floor lift ride, and
  chains Leg 1 (Walk → Lift) into Leg 2 (Lift → Exit/Facility).
- **Traveler loadouts & pace-aware ETAs:** modes for **Standard**, **Stroller**,
  **Big Bag**, and **Step-Free (Wheelchair)** that adjust walking speed, lift
  wait buffers, crowd slowdowns, wide IC gate cues, and pin visibility.
- **Bilingual `EN / 日本語` UI & signage:** instant toggle across the HUD,
  stacked JR-style exit badges, platform pills, step-by-step guidance, search
  modal, and live ODPT Intel drawer.
- **Live 1,300+ station search & congestion rankings:** search across all 8 ODPT
  operators in English or Japanese, view live line status bulletins, and tap any
  ranked station in the Intel drawer to jump straight there.
- **1-tap demo scenarios & shareable URL state:** built-in **Demos / デモ**
  launcher and automatic URL query-string sync so exact station, floor, loadout,
  and language states survive reloads and can be shared directly.

## Try it: deep-linked views

Open the live app at [ptod-challenge26.onrender.com](https://ptod-challenge26.onrender.com),
or click any link below to open a specific station, floor, loadout, and language
state directly (or open the in-app **Demos / デモ** button for auto-routed walkthroughs):

| Scenario | Deep Link | What It Demonstrates |
| --- | --- | --- |
| **Tokyo B2F — Stroller Mode** | [`?station=tokyo&op=JR-East&floor=-2&loadout=stroller&lang=en`](https://ptod-challenge26.onrender.com/?station=tokyo&op=JR-East&floor=-2&loadout=stroller&lang=en) | Underground `B2F` with escalators dimmed, wide IC gates highlighted, and 1-tap `1F Exit` lift routing |
| **Tokyo B1F — Zen Calm View** | [`?station=tokyo&op=JR-East&floor=-1&loadout=all&zen=1&lang=en`](https://ptod-challenge26.onrender.com/?station=tokyo&op=JR-East&floor=-1&loadout=all&zen=1&lang=en) | High-contrast Zen mode highlighting step-free corridors and quiet rest oases during delays |
| **Shinjuku B1F — Wheelchair (Step-Free)** | [`?station=shinjuku&op=JR-East&floor=-1&loadout=wheelchair&lang=en`](https://ptod-challenge26.onrender.com/?station=shinjuku&op=JR-East&floor=-1&loadout=wheelchair&lang=en) | Strictly zero-step mode with escalators blocked and step-free pace ETA |
| **Shibuya — 3D All-Floors X-Ray** | [`?station=shibuya&op=JR-East&floor=ALL&loadout=luggage&lang=en`](https://ptod-challenge26.onrender.com/?station=shibuya&op=JR-East&floor=ALL&loadout=luggage&lang=en) | Stacked 3D view of all floors, vertical elevator shafts, and Big Bag locker focus |
| **Shinagawa — Japanese UI (`日本語`)** | [`?station=shinagawa&op=Keikyu&floor=0&loadout=all&lang=ja`](https://ptod-challenge26.onrender.com/?station=shinagawa&op=Keikyu&floor=0&loadout=all&lang=ja) | Dynamic ODPT station with Takanawa/Konan signage and full Japanese UI + live ODPT alerts |

> *Note: Hosted on Render's free tier—after 15 minutes of inactivity, the first load may take about one minute to spin back up.*

Supported URL parameters: `station` (`tokyo`, `shinjuku`, `shibuya`, `ikebukuro`,
`ueno`, `shinagawa`, etc.), `op` (`JR-East`, `Keikyu`, `Keio`, `Odakyu`, `Tokyu`,
`Tobu`, `Seibu`, `Sotetsu`), `floor` (`ALL`, `2`, `1`, `0`, `-1`…`-5`), `loadout`
(`all`, `stroller`, `luggage`, `wheelchair`), `zen` (`1`), and `lang` (`en`, `ja`).

## Datasets

All transit data comes from the ODPT challenge API (`https://api-challenge.odpt.org/api/v4`),
complemented by OpenStreetMap Overpass elevator coordinates. Checked with our key
on 2026-11-03:

| Need                   | ODPT data type          | Available?                                   |
| ---------------------- | ----------------------- | -------------------------------------------- |
| Station-level detail   | `odpt:Station`          | Yes, for all major operators                 |
| Congestion (baseline)  | `odpt:PassengerSurvey`  | 8 operators, 1,184 stations (see below)      |
| Congestion (live)      | `odpt:Train`, `odpt:TrainInformation` | Yes (delays and line status, Japanese text) |
| Accessibility          | `odpt:StationFacility`  | **No**: returns 404; dump file not published yet (supplemented with OSM Overpass + multi-floor blueprints) |

Passenger counts exist for **JR East, Tobu, Tokyu, Seibu, Keikyu, Keio, Odakyu
and Sotetsu**. Tokyo Metro, Toei and the smaller lines have none, so they are not
supported yet. JR East counts people getting on only; the others count on and
off, so JR East figures are doubled when ranking stations against each other.

Congestion is a level for the whole station (busy / normal / quiet). Station
facilities return `null` until ODPT publishes the data. Crowding inside a station
and open space have no source in the API.

Live data varies by operator: train delays exist for JR East, Tobu, Keikyu and
Keio; line status exists for all but Odakyu and Sotetsu.

## Tech stack

| Layer    | Choice                                          |
| -------- | ----------------------------------------------- |
| Backend  | Python with FastAPI, calling the ODPT API       |
| Frontend | React + Vite, MapLibre GL JS + deck.gl 3D       |
| Later    | iOS app                                         |
| Editor   | VS Code                                         |

### Libraries

**Backend (Python):** in `requirements.txt`

- `fastapi`: web framework for the API
- `uvicorn`: server that runs the app
- `httpx`: async HTTP client for calling ODPT
- `pydantic-settings`: typed settings from environment variables and `.env`
- `pytest` (dev only, in `requirements-dev.txt`): tests

**Frontend (React):** in `frontend/package.json`

- `react` and `react-dom`
- `vite` (v6, pinned so it runs on Node 22.9): dev server and build
- `maplibre-gl`, `@deck.gl/core`, `@deck.gl/layers`, `@deck.gl/geo-layers`, `@deck.gl/maplibre`: 3D vector map, floorplans, elevator shafts, and animated route trails
- `@tanstack/react-query`: API caching and live polling
- `oxlint`: linter (needs Node 20.19+ or 22.12+)

## Roadmap

- [x] FastAPI backend split into config, ODPT client, cache, services and routes
- [x] Station congestion endpoint (yearly busy level plus live delays and status)
- [x] Tests for congestion logic and API endpoints
- [x] 8 operators supported, ranked against each other
- [x] 3D multi-floor React map with step-free paths, 2-leg elevator routing, and Overpass elevators
- [x] Backend connected to frontend station search, congestion banners, and Intel drawer
- [x] Styling and responsive mobile/desktop HUD design for the website
- [x] Station view: list of elevators, escalators, slopes, baby rooms, lockers, and step-free paths
- [x] Congestion view: highlight crowded areas, Zen Calm View, and quiet rest oases
- [x] Bilingual `EN / 日本語` UI, loadout-aware ETAs, 1-tap demo scenarios, and shareable URL state
- [ ] Station facilities, once ODPT publishes `odpt:StationFacility`
- [ ] Tokyo Metro and Toei congestion, if ODPT adds their passenger counts
- [ ] Port to an iOS app

## Getting started

### Requirements

- Python 3.10+
- Node 20.19+ or 22.12+ (22.9 works, except the linter)
- An ODPT Challenge consumer key
- VS Code (recommended), with the Python extension

### Backend setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # then put your key in .env
```

### Running the backend

```bash
python main.py                                   # development, auto-reload
uvicorn app.main:app --host 0.0.0.0 --port 8000  # production
```

API docs: <http://127.0.0.1:8000/api/docs>

### Running the tests

```bash
pytest
```

The tests use a fake ODPT client, so they need no network or key.

### Configuration

Settings are read from environment variables or `.env` (see `.env.example`):

| Variable               | Default                                  | Purpose                              |
| ---------------------- | ---------------------------------------- | ------------------------------------ |
| `ODPT_CONSUMER_KEY`    | required                                 | ODPT API key                         |
| `ODPT_BASE_URL`        | `https://api-challenge.odpt.org/api/v4`  | ODPT API address                     |
| `LIVE_CACHE_SECONDS`   | `30`                                     | Reuse live train data for this long  |
| `STATIC_CACHE_SECONDS` | `86400`                                  | Reuse station lists and surveys      |
| `CORS_ORIGINS`         | `["http://localhost:5173"]`              | Frontend addresses allowed to call the API |

### Frontend setup

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173, /api is sent to the backend
```

To serve the website from the backend at <http://127.0.0.1:8000>, run
`npm run build` in `frontend/` and restart the backend.

### Frontend ↔ backend connection

The frontend is owned by the frontend team; the backend adapts to what it calls.

| Frontend code | Calls | Purpose |
| --- | --- | --- |
| `frontend/src/hooks/useOverpassStation.js` → `useOdptOperators` | `/api/v1/operators` | Operator filter pills and Intel drawer tabs |
| `frontend/src/hooks/useOverpassStation.js` → `useOperatorMapStations` | `/api/v1/map/stations?operator=JR-East` | Per-operator passenger rankings and tap-to-jump |
| `frontend/src/hooks/useOverpassStation.js` → `useAllOdptStations` | `/api/v1/operators` + `/api/v1/map/stations` | 1,300+ bilingual station search and URL deep-link resolution |
| `frontend/src/hooks/useOverpassStation.js` → `useStationCongestion` | `/api/v1/stations/{operator}/{name}` | Live status banner and `StationDetail.jsx` Intel drawer |
| `frontend/src/hooks/useOverpassStation.js` → `useNetworkServiceStatus` | `/api/v1/service-status` | Greater Tokyo network-wide alerts |

- Operators are accepted as `JR-East`, `JR East`, `odpt.Operator:JR-East` or `odpt.Operator: JR East`.
- CORS allows `http://localhost:5173` (the Vite dev server); change `CORS_ORIGINS` for other hosts.
- `frontend/vite.config.js` also forwards `/api` to the backend in dev, for relative URLs.
- If the backend is offline, the frontend falls back cleanly to `DEMO` mode while keeping 3D maps and routing functional.

## API endpoints

| Method | Path                      | Description                                               |
| ------ | ------------------------- | --------------------------------------------------------- |
| GET    | `/api/health`             | Liveness check                                            |
| GET    | `/api/v1/operators`       | Supported operators                                       |
| GET    | `/api/v1/stations`        | Stations for an operator (`?operator=Keio`, JR East default) |
| GET    | `/api/v1/stations/{operator}/{name}` | Congestion and live line status for one station |
| GET    | `/api/v1/map/stations`    | Stations as GeoJSON points with busy level (`?operator=`), for the map |
| GET    | `/api/v1/facilities`      | Step-free paths as GeoJSON (`?operator=`); empty until ODPT publishes them |
| GET    | `/facilities`             | Same as above, at the path the frontend hook calls        |
| GET    | `/api/v1/service-status`  | Live status for every line ODPT reports                   |

```bash
curl [http://127.0.0.1:8000/api/v1/stations/Keio/Shinjuku](http://127.0.0.1:8000/api/v1/stations/Keio/Shinjuku)
```

ODPT failures return `502` with a short message. The API key never appears in
errors or logs.

## Project structure

```text
.
├── main.py                  # Dev entrypoint (python main.py)
├── app/
│   ├── main.py              # create_app(): routers, CORS, errors, frontend
│   ├── config.py            # Settings from env / .env
│   ├── cache.py             # In-memory TTL cache (swap for Redis to scale out)
│   ├── schemas.py           # Response models
│   ├── odpt/
│   │   ├── client.py        # ODPT API client
│   │   └── vocab.py         # ODPT identifiers
│   ├── services/
│   │   ├── congestion.py    # Busy-level logic (pure functions)
│   │   └── stations.py      # Combines ODPT data per station
│   └── api/
│       ├── deps.py          # Dependency injection
│       └── routes/          # health.py, stations.py
├── frontend/                # React + MapLibre + deck.gl 3D website
│   └── src/
│       ├── App.jsx, StationMap.jsx, StationDetail.jsx, MapStyles.css
│       ├── hooks/
│       │   └── useOverpassStation.js   # ODPT + Overpass React Query hooks
│       └── data/
│           ├── stationData.js          # Multi-floor layouts, bilingual exits, ETA math
│           ├── facilityIcons.jsx       # JIS vector SVG icon system
│           ├── i18n.js                 # EN / JA dictionary & ODPT status translator
│           └── demoScenarios.js        # 1-tap demo presets
├── tests/                   # pytest suite
├── requirements.txt         # Runtime dependencies
├── requirements-dev.txt     # + test tools
└── .env.example             # Settings template
```

### Adding a feature

1. Add the ODPT data type to `app/odpt/vocab.py`.
2. Put the logic in a service under `app/services/`, using `ODPTClient` and the cache.
3. Add response models to `app/schemas.py`.
4. Add a route under `app/api/routes/` and register it in `app/main.py`.
5. Add tests under `tests/`.