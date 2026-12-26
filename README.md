# CCO Contumil

Browser signalling simulators for the Centro de Comando Operacional de Contumil, in two versions:

- **2030**, a what-if network with the new high-speed line (LAV) to Vigo. **Play it:** https://raposinhavoadora.github.io/CCO_Contumil/
- **2028**, the real network north of Aveiro from IP's Diretório da Rede 2028, with CP's timetable. **Play it:** https://raposinhavoadora.github.io/CCO_Contumil/2028/

These are games. They have no connection to IP or CP.

# The 2028 version

- **Network:** 86 stations and 108 halts, from Aveiro to Valença, Braga, Guimarães, Leixões, the whole Douro line and the Vouga (metre gauge), with the track and platform lengths of the Diretório da Rede.
- **Added to the real network:** the Douro line reopened from Pocinho to Barca d'Alva; four tracks between Contumil and Ermesinde (two for the Minho, two for the Douro); and two-way signalling on every track (*via banalizada*) from Espinho to Nine, including São Bento, so a fast train can overtake on the opposite track.
- **Services:** CP's timetable, plus Gaia – Barcelos, Braga – Viana, InterRegionais Guimarães – Viana, Pocinho – Valença and Braga – Vigo, Douro cruise specials, historic trains and freight. Trains reverse at Ermesinde, Lousado and Nine where there is no direct curve.
- **Desks:** eleven, each manual or automatic (ARS), with Socorro units at Contumil, Ovar, Nine, Viana do Castelo, Régua and Sernada.
- **Shifts:** Tuesday 05:30–10:00, Saturday 07:00–11:30 and Friday 16:30–21:00.

What is real and what is assumed, station by station: [2028/ASSUMPTIONS.md](2028/ASSUMPTIONS.md).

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

`index.html` is the 2030 simulator and `2028/index.html` the 2028 one. Each is a single file of plain HTML, CSS and JavaScript, with no build step. Open it in a browser to run it locally.
