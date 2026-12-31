# CCO Contumil

Browser signalling simulators for Portuguese railway control centres (Centros de Comando Operacional), in three versions:

- **Contumil 2030**, a what-if network with the new high-speed line (LAV) to Vigo. **Play it:** https://raposinhavoadora.github.io/CCO_Contumil/
- **Contumil 2028**, the real network north of Aveiro from IP's Diretório da Rede 2028, with CP's timetable. **Play it:** https://raposinhavoadora.github.io/CCO_Contumil/2028/
- **Portugal 2028**, the same for the whole country, with CP, Fertagus, night trains and freight. **Play it:** https://raposinhavoadora.github.io/CCO_Contumil/portugal/

These are games. They have no connection to IP or CP.

# The 2028 version

- **Network:** 87 stations and 107 halts, from Aveiro to Valença, Braga, Guimarães, Leixões, the whole Douro line and the Vouga (metre gauge), with the track and platform lengths of the Diretório da Rede.
- **Added to the real network:** the Douro line reopened from Pocinho to Barca d'Alva; four tracks between Contumil and Ermesinde (two for the Minho, two for the Douro); and two-way signalling on every track (*via banalizada*) from Espinho to Nine, including São Bento, so a fast train can overtake on the opposite track.
- **Services:** CP's timetable, plus Gaia – Barcelos, Braga – Viana, InterRegionais Guimarães – Viana, Pocinho – Valença and Braga – Vigo, Douro cruise specials, historic trains and freight. Trains reverse at Ermesinde, Lousado and Nine where there is no direct curve.
- **Desks:** eleven, each manual or automatic (ARS), with Socorro units at Contumil, Ovar, Nine, Viana do Castelo, Régua and Sernada.
- **Shifts:** Tuesday 05:30–10:00, Saturday 07:00–11:30 and Friday 16:30–21:00.

What is real and what is assumed, station by station: [2028/ASSUMPTIONS.md](2028/ASSUMPTIONS.md).

# The Portugal version

- **Network:** 302 stations and 261 halts, from Valença to Vila Real de Santo António, in the detail of the Diretório da Rede. It includes the new Évora – Elvas line and, reopened for the game, Beja – Ourique and Pocinho – Barca d'Alva.
- **Services:** CP's timetable from 13 December 2026, the Lisboa suburban lines, Fertagus and freight, plus invented extra trains on the quieter lines: between 354 and 615 trains a shift.
- **Added services:** Intercidades Lisboa – Évora – Elvas, Sines – Lisboa, Elvas – Porto and Évora – Porto; night trains Lisboa – Madrid and Valença – Vila Real de Santo António; the Sud Express, whose Lisboa and Porto parts join and divide at Guarda; and regionals Elvas – Évora – Beja – Faro.
- **Desks:** 32, grouped under CCO Porto, CCO Lisboa and CCO Setúbal, each manual or automatic, with 17 Socorro bases.
- **Shifts:** Tuesday 05:30–10:00, Saturday 07:00–11:30, Friday 16:30–21:00 and Friday night 20:30–01:30.

What is real and what is assumed, station by station: [portugal/ASSUMPTIONS.md](portugal/ASSUMPTIONS.md).

# The 2030 version

Porto and the north with the high-speed line, alongside the Minho, Douro and Guimarães lines, the Braga branch and the Leixões line.

## What you do

- Set routes signal to signal, plan crossings on single track, and keep trains to time.
- Pick a shift: Tuesday morning peak (05:30–10:00), quiet Saturday morning (07:00–11:30) or busy Friday evening (16:30–21:00).
- Choose which of the seven desks you control (Porto, Gaia, Leixões e Aeroporto, Minho Sul, Nine · Braga · AV, Minho Norte, Douro); the rest run on ARS (automatic route setting).
- Handle failures with the Socorro units at Contumil, Devesas and Nine.

## The 2030 network

- **Gaia:** Devesas (four passenger roads plus goods roads M1–M4), General Torres, and Gaia-Santo Ovídio on the LAV, which crosses the Douro on a new double-track bridge beside the Ponte de São João.
- **Campanhã:** four new roads (7–10) for high speed. The underpass to Contumil and the Leixões line through São Gemil to Leça do Balio are doubled.
- **Aeroporto:** four high-speed roads (the middle two run straight through to Nine) and two conventional platforms.
- **Nine:** two extra roads for high speed. The Braga branch is now drawn below the Minho line, so AV trains to and from Braga cross the Minho lines at Nine through flat crossings that are interlocked.
- **Tadim – Braga AV – Valença AV – Vigo:** Braga AV has six roads (the middle two are through roads); Valença AV has two passing roads and two through roads.
- **New curves (concordâncias):** Ermesinde (Douro → Minho), Lousado (Guimarães → Minho Norte) and Nine (Braga → Minho Norte), so these trains no longer reverse. Ermesinde also has new crossovers, so a train from Leixões can reach the Douro line.
- **Minho line:** doubled from Nine to Viana do Castelo to carry the extra services; Viana – Valença stays single track.

## Services

- **High speed:** Renfe AVE and Avlo, CP and Iryo. Lisboa – Santo Ovídio – Campanhã; Lisboa – Vigo and Porto – Vigo (stopping at Campanhã, Aeroporto, Nine and Braga AV); a direct Lisboa – Porto – Vigo; CP Lisboa – Braga AV.
- **Night trains** from Campanhã via the Aeroporto and Vigo to Madrid, Barcelona, Salamanca and Paris (Friday evening), and the return trains arriving in the morning.
- **InterRegional:** Pocinho – Valença, Guimarães – Viana do Castelo and Braga – Vigo, plus the Douro IR.
- **Urbanos:** Gaia – Barcelos, Braga – Viana, and Ovar, Braga and Viana – Aeroporto, plus the existing Braga, Guimarães, Caíde/Marco and Aveiro urbanos.
- **Freight:** Medway, Takargo, Captrain and Renfe Mercancías from Devesas and Leixões to Vigo and the Minho and Douro terminals.

The 2030 timetables are invented and the layout is schematic, but they follow the real pattern of services.

# Files

- `index.html`, `2028/index.html` and `portugal/index.html` are the three simulators. Each is a single file of plain HTML, CSS and JavaScript: open it in a browser to run it locally.
- `source/` holds the parts the two 2028 pages are built from. Change them there, then run `cd source && python3 build.py`. The 2030 page has no separate source, so edit `index.html` directly.

## Inside `source/`

| What | Where |
|---|---|
| Stations, tracks and lines, national | `portugal/layout.py` (south of Aveiro), `portugal/net_body.t.js` (north) |
| Stations, tracks and lines, northern page | `north/net_body.js` |
| Signalling, trains and automatic dispatching | `*/eng28.js`; national changes in `portugal/pnat.py` and `hold.js` |
| CP trains | `*/cpdata.json`; national from `portugal/gentt2.py`, then the northern part is cut out by `north/northcut.py` |
| Added trains and freight | `north/tt_body.js`; `portugal/south_tt.js`, `goods.js` and `more_tt.js` (extra trains on the quieter lines) |
| Drawing, panels and texts | `*/ren28.js`, `*/ui28.js`, `*/shell28.html`; national changes in `portugal/pren2.py`, `pui2.py` and `help.html` |

To test a shift without a browser, from `source/north` or `source/portugal` after a build: `node msim.js wk 1 3` runs the weekday shift with breakdowns and random seed 3 (`wk`, `sat`, `fri`, and `ngt` in the national version) and prints punctuality, delays and any stuck trains.

The PDFs from IP and CP are not included. They are only needed to read the tables again (`stations.py`, `parse.py`, `lx.py`).
