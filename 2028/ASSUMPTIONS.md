# CCO Contumil 2028: what is real and what is assumed

## Taken from the documents

- **Stations, tracks, usable lengths, platform lengths, kilometre points and speeds:** IP Diretório da Rede 2028. Every track length was checked back against the PDF. The only ones not in it are listed under "Invented lengths".
- **Passenger trains:** CP timetable PDFs (Porto urbanos, Minho, Douro, long distance, Leixões), valid from 13 December 2026, and Vouga (14 December 2025, the newest). Real numbers and departure times, by day of the week.
- **Quadruple track:** the public environmental study for Contumil – Ermesinde, which puts the Minho pair on the west side and the Douro pair on the east.

## Added to the real network

- Pocinho – Barca d'Alva, with InterRegionais ending there and cruise specials.
- Four tracks Contumil – Ermesinde: two Minho, two Douro.
- Via banalizada from Espinho to Nine, including São Bento. In the simulator it starts at Esmoriz, the first station south of Espinho, because Espinho itself has no points where a train could change track.
- Gaia – Barcelos, Braga – Viana, IR Guimarães – Viana, IR Pocinho – Valença, IR Braga – Vigo.

## Assumptions (corrections welcome)

1. **Points.** The document gives track lengths, not where the points are. They were worked out from the lengths and names. The table below shows which tracks connect to which line at each end.
2. **Crossovers.** There are crossovers at both ends of the double-track stations.
3. **Quadruple track.** Rio Tinto and Águas Santas have platforms for all four tracks. The document lists Rio Tinto as a halt: here it is an invented station, with 500 m tracks and crossovers at both ends, so that trains can change track between Contumil and Ermesinde.
4. **Beyond Pocinho.** Stations at Côa, Almendra and Barca d'Alva, with 250 to 300 m tracks. 36 minutes from Pocinho to Barca d'Alva.
5. **Marco – Régua.** Replacement buses run there until March 2027. The simulator runs trains through, with calculated running times. Regional numbers 4111 to 4120 are invented.
6. **InterRegionais east of Régua.** CP's separate Régua – Pocinho trains (990 to 997) are joined to the Porto trains, so their times east of Marco are shifted.
7. **Covelinhas, Vargelas, Pocinho.** The document gives them one platform each, so passenger trains cannot cross there.
8. **Vouga.** The Oliveira de Azeméis – Sernada section has no trains: CP covers it by taxi.
9. **Freight.** Operators and terminals are real, but numbers, times and lengths are invented. Longest train: 460 m.
10. **Cruises and historic trains.** The times are invented.
11. **Intercidades to Valença and Guimarães.** Shortened to 130 and 140 m so that they fit the platforms.
12. **Double urban sets (122 m).** Which peak trains get one is a guess.
13. **Rescue units.** Contumil, Ovar, Nine, Viana, Régua and Sernada. The bases are invented.
14. **Extra trains that did not fit.** Nine – Valença is single track and nearly full. The added InterRegionais and Braga – Viana trains always run, moved to the nearest good path. Another extra or freight train with no reasonable path that day does not run.

## Invented lengths

- Rio Tinto (500 m).
- Terminal tracks: Cimpor and Siderurgia (Leandro), Colpor (Senhora das Dores), São Martinho do Campo, and track S at Sernada.
- Tracks at Côa, Almendra and Barca d'Alva.

## Left out

Workshop, depot and short service tracks (for example Gaia G1 to G10, OF and AR), and private sidings such as Navigator at Cacia.

## Station by station

Left and right are as drawn on the panel. "Upper" and "lower" are the two tracks of a double line. Groups separated by "/" are different lines.

### Desk 1: Porto · São Bento · Campanhã · Contumil

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Porto Campanhã | 0.0 | XVI 205 (222) · XV 196 (222) · XIV 213 (222) · XIII 212 (222) · XII 192 (222) · XI 192 · I 490 (474) · II 535 (524) · III 535 (523) · IV 555 (525) · V 555 (525) · VI 415 (402) · VII 425 (402) · VIII 425 (406) · IX 425 (406) · X 415 | upper track: I; lower track: II, III, IV / upper track: V, IV, III, II; lower track: VI, VII, VIII, IX, X | upper track: II, I, XI, XII, XIII, XIV, XV, XVI; lower track: III, IV, V, VI, VII, VIII / X, IX, VIII, VII |
| Contumil | 2.4 | II-L 635 · I-L 635 · IX 206 (148) · VIII 173 (135) · VII 188 · I 331 (256) · II 331 (256) · III 350 (256) · IV 330 (256) · X 235 · V 198 | I-L, II-L, IX, VIII / upper track: II, I, VII, VIII, IX; lower track: III, IV, X, V | I-L, II-L, IX, VIII / upper track: I, VII; lower track: II, III / upper track: III, II; lower track: IV, X, V |
| Porto São Bento | 2.6 | I 175 (155) · II 125 (145) · III 125 (145) · IV 125 (145) · V 125 (145) · VI 175 (154) | end of line | upper track: III, II, I; lower track: IV, V, VI |

### Desk 2: Gaia-Devesas · General Torres · Francelos · Granja · Esmoriz

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Esmoriz | 311.9 | III 365 (150) · I 495 (150) · II 348 (284) | upper track: I, III; lower track: II | upper track: I, III; lower track: II |
| Granja | 320.4 | I 546 (150) · II 442 (150) · III 444 (150) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Francelos Norte | 326.3 | III 750 · I 750 · II 750 · IV 750 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Vila Nova de Gaia-Devesas | 332.2 | XIII 250 · XII 197 · XI 335 · I 333 (220) · II 342 (235) · III 333 (220) · IV 248 · V 248 | upper track: I, XI, XII, XIII; lower track: II, III, IV, V | upper track: I, XI, XII, XIII; lower track: II, III, IV, V |
| General Torres | 333.3 | III 216 (232) · I 216 (232) · II 217 (235) · IV 217 (235) | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |

### Desk 3: Ovar · Válega · Estarreja · Cacia · Aveiro

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Aveiro | 272.7 | I 760 (321) · II 595 (321) · III 440 (321) · IV 440 (321) · V 440 (321) | upper track: I; lower track: II, III, IV, V | upper track: I; lower track: II, III, IV, V |
| Cacia | 278.7 | I 750 (220) · II-A 510 · III 685 (219) | upper track: II-A, I; lower track: III / I | upper track: II-A, I; lower track: III |
| Estarreja | 287.4 | I 453 (220) · II 667 (220) · III 393 (220) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Estarreja Amoníaco | 289.6 | IA 605 · IIA 580 · IIIA 555 · IVA 754 | upper track: IA; lower track: IIA, IIIA, IVA | upper track: IA; lower track: IIA, IIIA, IVA |
| Válega | 297.0 | I 652 (189) · II 652 (173) | upper track: I; lower track: II | upper track: I; lower track: II |
| Ovar | 300.8 | I 467 (220) · II 353 (260) · III 262 (220) · IX 180 · V 179 | upper track: I; lower track: II, III, IX, V | upper track: I; lower track: II, III, IX, V |
| Plataforma de Cacia | 280.0 | R1 630 · P3 732 · P1 775 · P2 775 | P1, P2, P3, R1 | P1, P2, P3, R1 |

### Desk 4: Linha de Leixões · São Gemil · Leça do Balio · Leixões

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| São Gemil | 6.3 | III 295 · I 598 (70) · II 496 (70) · IV 295 | I, III, II, IV | I, III / II, I, IV |
| São Mamede de Infesta | 10.0 | I 551 (131) · II 551 (116) | I, II | I, II |
| Leça do Balio | 13.1 | I 357 (124) · II 351 (124) · III 151 | I, II, III | I, II, III |
| Leixões | 21.0 | R4 263 · R3 317 · R2 321 · R1 321 · I 466 · G1 568 | end of line | I, R1, R2, R3, R4, G1 |

### Desk 5: Rio Tinto · Ermesinde · São Romão · Lousado · Famalicão

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Rio Tinto | 4.8 | I 500 (150) · II 500 (161) · III 500 (161) · IV 500 (161) | upper track: I; lower track: II, III / upper track: III, II; lower track: IV | upper track: I; lower track: II, III / upper track: III, II; lower track: IV |
| Ermesinde | 8.4 | XI 570 · X 579 · IX 603 · VIII 541 · VII 561 · VI 210 · I 311 (301) · II 283 (301) · III 302 (301) · IV 343 (301) · V 212 (301) | VII, VIII, IX, X, XI, VI, I / upper track: I, VI, VII, VIII; lower track: II, III / upper track: III, II; lower track: IV, V | upper track: I, VI, VIII, IX, X, XI; lower track: II, III / upper track: III, II, I, VII; lower track: IV, V |
| Leandro | 11.5 | Cimpor 400 · SN 400 · I 235 (235) · II 234 (225) | upper track: I, SN, Cimpor; lower track: II | upper track: I; lower track: II |
| São Frutuoso | 13.1 | I 271 (223) · II 316 (227) | upper track: I; lower track: II | upper track: I; lower track: II |
| São Romão | 15.4 | III 240 (242) · I 654 (242) · II 654 (225) · IV 641 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Senhora das Dores | 20.8 | Colpor 300 · A5 779 · D2 791 | upper track: A5, Colpor; lower track: D2 | upper track: A5; lower track: D2 |
| Lousado | 25.5 | I 308 (220) · II 271 (220) · III 184 (153) · IV 211 (158) | upper track: I; lower track: II, III, IV | upper track: I; lower track: II, III, IV / IV, III, II |
| Famalicão | 32.1 | III 521 (300) · I 606 (300) · II 582 (300) | upper track: I, III; lower track: II | upper track: I, III; lower track: II |

### Desk 6: Linha de Guimarães

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Santo Tirso | 30.7 | I 292 (156) · II 292 (156) | I, II | I, II |
| Caniços | 34.9 | I 230 (151) · II 230 (151) | I, II | I, II |
| Vila das Aves | 38.0 | I 234 (150) · II 234 (150) | I, II | I, II |
| Lordelo | 42.3 | I 230 (150) · II 230 (150) | I, II | I, II |
| Vizela | 47.7 | I 171 (154) · II 171 (154) | I, II | I, II |
| Guimarães | 56.0 | II 240 (230) · I 302 (230) · III 215 (230) · IV 215 (230) | I, II, III, IV | end of line |

### Desk 7: Nine · Ramal de Braga · Tadim

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Nine | 39.0 | V 162 (240) · I 595 (257) · II 487 (240) · III 402 (240) · IV 416 (230) · G2 272 | upper track: I, V; lower track: II, III, IV, G2 | I, V, II, III / upper track: II, I; lower track: III, IV, G2 |
| Arentim | 44.4 | I 781 (221) · II 783 (221) | upper track: I; lower track: II | upper track: I; lower track: II |
| Tadim | 47.3 | R2 482 · R1 482 · I 301 (221) · II 301 (221) | upper track: I, R1, R2; lower track: II | upper track: I; lower track: II |
| Braga | 53.9 | I 400 (220) · II 267 (220) · III 267 (220) · IV 267 (220) · V 230 (220) · VI 230 (220) | upper track: III, II, I; lower track: IV, V, VI | end of line |

### Desk 8: Minho Norte · Barcelos · Viana do Castelo · Valença

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Midões | 46.0 | I 750 (150) · II 750 (150) | I, II | I, II |
| Barcelos | 50.3 | II 428 (215) · I 504 (200) · III 357 (165) | I, II, III | I, II, III |
| Tamel | 60.0 | I 212 (180) · II 212 (180) | I, II | I, II |
| Barroselas | 68.1 | I 750 (167) · II 750 (167) | I, II | I, II |
| Darque | 76.8 | VI 325 · V 300 · II 381 (151) · I 381 (157) · III 475 (151) | I, II, V, VI, III | I, II, III |
| Viana do Castelo | 81.7 | V 330 · IV 385 · I 234 (220) · II 234 (220) · III 288 (220) | I, II, III, IV, V | I, II, III, IV, V |
| Carreço | 88.2 | I 750 · II 750 | I, II | I, II |
| Caminha | 104.7 | I 200 (80) · II 244 (143) | I, II | I, II |
| Vila Nova de Cerveira | 115.6 | I 157 (96) · II 157 (85) | I, II | I, II |
| Carvalha | 121.0 | II 750 · I 874 · III 750 | I, II, III | I, II, III |
| São Pedro da Torre | 125.5 | I 143 (150) · II 193 (150) | I, II | I, II |
| Valença | 129.8 | V 184 · I 345 (220) · II 263 (160) · III 315 (143) | I, II, III, V | I, II, III |

### Desk 9: Douro · Valongo · Penafiel · Caíde · Marco

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Valongo | 16.0 | I 292 (230) · II 262 (230) · III 229 (230) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Terminal de São Martinho do Campo | 19.3 | SPC 400 · I 350 · II 350 | upper track: I, SPC; lower track: II | upper track: I; lower track: II |
| Recarei-Sobreira | 25.3 | I 409 (227) · II 409 (227) | upper track: I; lower track: II | upper track: I; lower track: II |
| Cête | 30.2 | I 409 (326) · II 426 (231) · III 347 (231) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Irivo | 31.8 | Agremor 245 · I 245 (221) · II 245 (221) | upper track: I, Agremor; lower track: II | upper track: I; lower track: II |
| Penafiel | 38.0 | V 235 · IV 238 · I 341 (301) · II 341 (301) · III 328 (301) | upper track: I, IV, V; lower track: II, III | upper track: I, IV, V; lower track: II, III |
| Caíde | 46.1 | III 194 (152) · I 248 (235) · II 248 (220) · IV 194 | upper track: I, III; lower track: II, IV | I, III, II, IV |
| Vila Meã | 50.8 | I 320 (150) · II 362 (150) | I, II | I, II |
| Livração | 55.3 | I 340 (231) · II 340 (235) | I, II | I, II |
| Marco de Canaveses | 60.0 | II 299 (150) · I 325 (150) · III 324 (150) · IV 165 | I, II, III, IV | I, II, III, IV |

### Desk 10: Douro · Mosteirô · Régua · Pinhão · Tua · Pocinho · Barca d’Alva

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Juncal | 64.9 | I 359 (150) · II 359 (150) | I, II | I, II |
| Mosteirô | 72.4 | I 338 (150) · II 338 (150) | I, II | I, II |
| Aregos | 78.4 | I 238 (150) · II 238 (150) | I, II | I, II |
| Ermida | 84.1 | I 286 (150) · II 286 (150) | I, II | I, II |
| Rede | 94.6 | I 292 (150) · II 292 (150) | I, II | I, II |
| Godim | 101.8 | Cimpor 183 · I 264 (150) · II 265 (150) | I, Cimpor, II | I, II |
| Régua | 103.3 | X 588 · II 378 (200) · I 378 (200) · III 319 (200) · IV 320 · VI 202 | I, X, II, III, IV, VI | I, X, II, III, IV, VI |
| Covelinhas | 112.2 | II 271 (70) · I 115 | II, I | II, I |
| Pinhão | 126.8 | I 266 (120) · II 234 (134) · IV 235 | I, II, IV | I, II, IV |
| Tua | 139.7 | II 274 (190) · I 319 (94) · III 363 | I, II, III | I, II, III |
| Vargelas | 153.1 | I 185 (68) · II 148 | I, II | I, II |
| Pocinho | 171.5 | I 281 (129) · II 246 · IV 332 | I, II, IV | I, II, IV |
| Côa | 180.6 | I 280 (130) · II 280 (130) | I, II | I, II |
| Almendra | 191.8 | I 280 (130) · II 280 (130) | I, II | I, II |
| Barca d’Alva | 199.5 | II 280 (200) · I 300 (200) · III 280 (200) · IV 250 | I, II, III, IV | end of line |

### Desk 11: Linha do Vouga · Espinho-Vouga · Sernada · Águeda · Aveiro-Vouga

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Aveiro-Vouga | 95.8 | VII 116 (86) · VIII 116 (86) | end of line | VII, VIII |
| Eixo | 89.1 | I 101 (70) · II 101 (70) | I, II | I, II |
| Eirol | 84.9 | I 121 (94) · II 121 (94) | I, II | I, II |
| Águeda | 74.6 | II 114 (98) · III 114 (98) | II, III | II, III |
| Macinhata | 63.9 | I 99 (74) · II 99 (74) | I, II | I, II |
| Sernada do Vouga | 61.7 | I 148 (41) · II 148 (41) · S 100 | I, II, S | I, II, S |
| Albergaria-a-Velha | 54.9 | II 130 (50) | II | II |
| Pinheiro da Bemposta | 43.6 | I 72 (51) · II 72 (51) | I, II | I, II |
| Oliveira de Azeméis | 32.7 | I 145 (37) · II 145 (37) · III 132 | I, II, III | I, II, III |
| São João da Madeira | 24.9 | I 150 (50) · II 150 (50) | I, II | I, II |
| Vila da Feira | 19.5 | II 105 (45) · III 105 (45) | II, III | II, III |
| Paços de Brandão | 9.0 | I 100 (50) · II 100 (67) | I, II | I, II |
| Espinho-Vouga | 0.7 | I 136 (75) · II 136 (75) | I, II | end of line |
