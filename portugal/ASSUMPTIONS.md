# Portugal 2028: what is real and what is assumed

302 stations, 14 junctions and 261 halts. The part north of Aveiro is the same as in the CCO Contumil 2028 page, so corrections apply to both.

## Taken from the documents

- **Stations, tracks, usable lengths and platform lengths:** IP Diretório da Rede 2028 (Anexo 2.3.3). Every length was compared with the document by a script. The exceptions are listed under "Invented lengths".
- **Single, double and multiple track, and top speeds:** the maps in Anexos 2.3.1 and 2.3.7. The Évora – Elvas speeds and the Elvas junctions come from section 2.3.7.
- **Control centres:** the annex that assigns each station to CCO Porto, Lisboa or Setúbal. The split into 32 desks is invented.
- **Kilometre points:** the line diagrams on Portuguese Wikipedia, checked against CP's running times.
- **Passenger trains:** CP's timetable valid from 13 December 2026, with real numbers and times. Exceptions: Cascais (8 November 2026), Algarve (19 July 2026), Vouga (December 2025) and Sado (December 2024) are the newest CP publishes.

## Services added to the CP timetable

| Service | Trains | How it runs |
|---|---|---|
| IC Lisboa – Évora – Elvas | 590 to 598, 690 to 698, 790 | CP's Évora trains, carried on to Elvas over the new line |
| Night train Lisboa – Madrid | 332, 335 | Santa Apolónia, Entrecampos, Évora, Badajoz |
| Sud Express | 312, 313 (Lisboa), 1312, 1313 (Porto) | The two parts join at Guarda on Friday night and divide there in the morning. The Porto part uses the Mealhada curve |
| Night train Valença – Vila Real de Santo António | 3901, 3902 | Through Porto and Oriente |
| Regional Elvas – Évora – Beja – Faro | 4901 to 4904 | Reverses at Casa Branca |
| IC Sines – Lisboa | 770 to 773 | Reverses at Setúbal and Vendas Novas, then Coruche and Setil |
| Elvas – Porto | 760 to 763 | Reverses at Entroncamento |
| Évora – Porto | 780 to 783 | Setil, Abrantes, Covilhã, Guarda, Aveiro. No reversal: it uses the Setil and Mealhada curves |

The times of these trains are invented, fitted around CP's trains.

## Extra trains on the quieter lines

Between 41 and 53 trains per shift are invented to give the quieter lines more to do. They are fitted in last. One that would wait more than 12 minutes at crossings (freight: 25), or fill a station that others need, does not run.

- **InterRegional:** Setúbal – Faro.
- **Regional:** Funcheira – Faro, Faro – Vila Real de Santo António, Lagos – Tunes, Pinhal Novo – Évora, Casa Branca – Beja, Vendas Novas – Setil, Entroncamento – Elvas, Entroncamento – Castelo Branco, Castelo Branco – Guarda, Guarda – Vilar Formoso, Coimbra-B – Mangualde, Mira Sintra-Meleças – Caldas da Rainha, Caldas da Rainha – Figueira da Foz.
- **Vouga:** one round trip Sernada – Oliveira de Azeméis, which CP serves by taxi.
- **Freight:** fuel Sines – Loulé, containers Entroncamento – Badajoz by the Linha do Leste, and more containers, cement and wood.

They are numbered 9200 to 9501, and 54011 to 79008 for freight. The Linha do Norte, Minho, Cintura, Sintra and Cascais lines get no extra passenger trains, because they are full.

## Assumptions (corrections welcome)

1. **Points.** The document gives track lengths, not where the points are. The tables below show which tracks connect to which line at each end.
2. **Joined tracks.** Where the document splits a track into sections (I and I-A), the joined length is used.
3. **Which side a branch leaves from.** There is assumed to be no direct curve at Casa Branca (Beja – Évora), Entroncamento (Abrantes – Porto), Vendas Novas (Bombel – Coruche) and Setúbal. Trains through Alfarelos (Coimbra – Figueira) and Tunes (Lagos – Faro) run straight through.
4. **Four tracks.** Which pair stopping and fast trains use between Braço de Prata and Alverca, Castanheira and Azambuja, Benfica and Cacém, and Sete Rios and Roma-Areeiro.
5. **Fertagus.** No published timetable was available in a readable form. There is a train every 20 minutes from Setúbal, with Coina trains in between at the peak, every 30 minutes at night and on Saturday. The trains turn at Chelas.
6. **Lisboa suburban train numbers.** CP's tables for Sintra, Azambuja, Cascais and Sado have no numbers, so these are invented.
7. **Torres Vedras – Meleças.** CP runs buses there during the works. The simulator runs the Caldas trains through, with calculated times.
8. **Marco – Régua.** Replacement buses until March 2027. The simulator runs trains through, with calculated times.
9. **Beja – Ourique.** The document no longer lists this line. It is reopened as single track at 120 km/h, with stops at Santa Vitória-Ervidel, Castro Verde-Almodôvar and Casével and no passing place.
10. **Sines.** The document has no passenger platforms, so a two-track station is added.
11. **Praias do Sado-A.** A single-platform track where the Sado trains turn, beside the freight line.
12. **Junction capacity.** Three connections are drawn as their own single track for part of the way, although in reality they share a track with the main line: Xabregas – Santa Apolónia, the Beiras curve – Cerdeira, and Torre Vã – Ourique.
13. **Rio Tinto.** The document lists it as a halt with two tracks. With four tracks it is an invented station, with 500 m tracks and crossovers at both ends, so that trains can change track between Contumil and Ermesinde.
14. **Overtaking.** Outside Espinho – Nine there is no two-way running. Slow trains wait in a loop while a faster one passes.
15. **Night train length.** 180 m for Valença – Vila Real de Santo António, because Olhão and Tavira have short tracks.
16. **Freight.** The flows are real ones (Sines, Leixões, Vilar Formoso, Neves Corvo, cement, steel, paper, cars), but numbers, times and lengths are invented. Longest train: 600 m.
17. **Rescue units.** 17 invented bases.
18. **Extra trains that did not fit.** The added services in the table above always run, as do the InterRegionais and Braga – Viana trains. A few extra urban, cruise and freight trains with no reasonable path do not run in some shifts.

The assumptions for the north (Minho, Douro, Vouga, Leixões) are in [the list for the northern version](../2028/ASSUMPTIONS.md).

## Invented lengths

- Rio Tinto (500 m).
- Campolide-A (300 m), Taveiro (300 m), Pedra Furada and Jerumelo (250 m): the document gives platforms but no usable track length.
- Cascais tracks L3 to L5: the document gives a length only for one track.
- Sines, Praias do Sado-A, Chelas terminal (lengths taken from Roma-Areeiro's service tracks), Torre Vã and the 14 junctions.
- In the north: the terminal tracks at Leandro, Senhora das Dores and São Martinho do Campo, track S at Sernada, and Côa, Almendra and Barca d'Alva.

## Left out

- Ramal do Louriçal, Linha da Matinha, Ramal Petrogal, Ramal Lisconte, the Ermidas curve, Alcântara-Terra to Alcântara-Mar, and Neves Corvo beyond Ourique (drawn as an exit).
- The storage tracks at Entrecampos-Poente, most tracks of the Entroncamento, Bobadela and Barreiro yards, and workshop, depot and short service tracks.
- Mato de Miranda is a stop on the line, with the points at Mato de Miranda Norte. Mouriscas is merged with Mouriscas-A.

## Station by station

Left is south and right is north, as drawn on the panel. "Upper" and "lower" are the two tracks of a double line. Groups separated by "/" are different lines.

### CCO Porto

#### Desk 1: Porto · São Bento · Campanhã · Contumil

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Porto Campanhã | 0.0 | XVI 205 (222) · XV 196 (222) · XIV 213 (222) · XIII 212 (222) · XII 192 (222) · XI 192 · I 490 (474) · II 535 (524) · III 535 (523) · IV 555 (525) · V 555 (525) · VI 415 (402) · VII 425 (402) · VIII 425 (406) · IX 425 (406) · X 415 | upper track: I; lower track: II, III, IV / upper track: V, IV, III, II; lower track: VI, VII, VIII, IX, X | upper track: II, I, XI, XII, XIII, XIV, XV, XVI; lower track: III, IV, V, VI, VII, VIII / X, IX, VIII, VII |
| Contumil | 2.4 | II-L 635 · I-L 635 · IX 206 (148) · VIII 173 (135) · VII 188 · I 331 (256) · II 331 (256) · III 350 (256) · IV 330 (256) · X 235 · V 198 | I-L, II-L, IX, VIII / upper track: II, I, VII, VIII, IX; lower track: III, IV, X, V | I-L, II-L, IX, VIII / upper track: I, VII; lower track: II, III / upper track: III, II; lower track: IV, X, V |
| Porto São Bento | 2.6 | I 175 (155) · II 125 (145) · III 125 (145) · IV 125 (145) · V 125 (145) · VI 175 (154) | end of line | upper track: III, II, I; lower track: IV, V, VI |

#### Desk 2: Gaia-Devesas · General Torres · Francelos · Granja · Esmoriz

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Esmoriz | 311.9 | III 365 (150) · I 495 (150) · II 348 (284) | upper track: I, III; lower track: II | upper track: I, III; lower track: II |
| Granja | 320.4 | I 546 (150) · II 442 (150) · III 444 (150) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Francelos Norte | 326.3 | III 750 · I 750 · II 750 · IV 750 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Vila Nova de Gaia-Devesas | 332.2 | XIII 250 · XII 197 · XI 335 · I 333 (220) · II 342 (235) · III 333 (220) · IV 248 · V 248 | upper track: I, XI, XII, XIII; lower track: II, III, IV, V | upper track: I, XI, XII, XIII; lower track: II, III, IV, V |
| General Torres | 333.3 | III 216 (232) · I 216 (232) · II 217 (235) · IV 217 (235) | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |

#### Desk 3: Ovar · Estarreja · Aveiro · Oliveira do Bairro · Mogofores

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Bifurcação da Mealhada | 234.9 | I 100 · II 100 | upper track: I; lower track: II / II, I | upper track: I; lower track: II |
| Mogofores | 244.6 | I 1510 (197) · II 682 (181) · III 757 (181) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Oliveira do Bairro | 252.2 | I 584 (231) · II 705 (231) · III 594 (231) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Oiã | 258.0 | I 1232 (192) · II 1088 (192) | upper track: I; lower track: II | upper track: I; lower track: II |
| Aveiro | 272.7 | I 760 (321) · II 595 (321) · III 440 (321) · IV 440 (321) · V 440 (321) | upper track: I; lower track: II, III, IV, V | upper track: I; lower track: II, III, IV, V |
| Cacia | 278.7 | I 750 (220) · II-A 510 · III 685 (219) | upper track: II-A, I; lower track: III / I | upper track: II-A, I; lower track: III |
| Estarreja | 287.4 | I 453 (220) · II 667 (220) · III 393 (220) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Estarreja Amoníaco | 289.6 | IA 605 · IIA 580 · IIIA 555 · IVA 754 | upper track: IA; lower track: IIA, IIIA, IVA | upper track: IA; lower track: IIA, IIIA, IVA |
| Válega | 297.0 | I 652 (189) · II 652 (173) | upper track: I; lower track: II | upper track: I; lower track: II |
| Ovar | 300.8 | I 467 (220) · II 353 (260) · III 262 (220) · IX 180 · V 179 | upper track: I; lower track: II, III, IX, V | upper track: I; lower track: II, III, IX, V |
| Plataforma de Cacia | 280.0 | R1 630 · P3 732 · P1 775 · P2 775 | P1, P2, P3, R1 | P1, P2, P3, R1 |

#### Desk 4: Linha de Leixões · São Gemil · Leça do Balio · Leixões

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| São Gemil | 6.3 | III 295 · I 598 (70) · II 496 (70) · IV 295 | I, III, II, IV | I, III / II, I, IV |
| São Mamede de Infesta | 10.0 | I 551 (131) · II 551 (116) | I, II | I, II |
| Leça do Balio | 13.1 | I 357 (124) · II 351 (124) · III 151 | I, II, III | I, II, III |
| Leixões | 21.0 | R4 263 · R3 317 · R2 321 · R1 321 · I 466 · G1 568 | end of line | I, R1, R2, R3, R4, G1 |

#### Desk 5: Rio Tinto · Ermesinde · São Romão · Lousado · Famalicão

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

#### Desk 6: Linha de Guimarães

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Santo Tirso | 30.7 | I 292 (156) · II 292 (156) | I, II | I, II |
| Caniços | 34.9 | I 230 (151) · II 230 (151) | I, II | I, II |
| Vila das Aves | 38.0 | I 234 (150) · II 234 (150) | I, II | I, II |
| Lordelo | 42.3 | I 230 (150) · II 230 (150) | I, II | I, II |
| Vizela | 47.7 | I 171 (154) · II 171 (154) | I, II | I, II |
| Guimarães | 56.0 | II 240 (230) · I 302 (230) · III 215 (230) · IV 215 (230) | I, II, III, IV | end of line |

#### Desk 7: Nine · Ramal de Braga · Tadim

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Nine | 39.0 | V 162 (240) · I 595 (257) · II 487 (240) · III 402 (240) · IV 416 (230) · G2 272 | upper track: I, V; lower track: II, III, IV, G2 | I, V, II, III / upper track: II, I; lower track: III, IV, G2 |
| Arentim | 44.4 | I 781 (221) · II 783 (221) | upper track: I; lower track: II | upper track: I; lower track: II |
| Tadim | 47.3 | R2 482 · R1 482 · I 301 (221) · II 301 (221) | upper track: I, R1, R2; lower track: II | upper track: I; lower track: II |
| Braga | 53.9 | I 400 (220) · II 267 (220) · III 267 (220) · IV 267 (220) · V 230 (220) · VI 230 (220) | upper track: III, II, I; lower track: IV, V, VI | end of line |

#### Desk 8: Minho Norte · Barcelos · Viana do Castelo · Valença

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

#### Desk 9: Douro · Valongo · Penafiel · Caíde · Marco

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

#### Desk 10: Douro · Régua · Pinhão · Tua · Pocinho · Barca d’Alva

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

#### Desk 11: Linha do Vouga (via métrica)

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

### CCO Lisboa

#### Desk 12: Lisboa Santa Apolónia · Braço de Prata · Oriente · Bobadela

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Braço de Prata | 4.0 | I 330 (303) · II 330 (303) · III 299 (303) · IV 305 (303) | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II | upper track: I; lower track: II / upper track: III; lower track: IV |
| Lisboa Oriente | 6.5 | I 754 (297) · II 562 (297) · III 521 (297) · IV 563 (297) · V 692 (297) · VI 529 (297) · VII 543 (297) · VIII 603 (297) | upper track: I, III; lower track: II, IV / upper track: V, VII; lower track: VI, VIII | upper track: I, III; lower track: II, IV / upper track: V, VII; lower track: VI, VIII |
| Bobadela Sul | 10.4 | I 641 · II 641 · III 712 · IV 747 · T1 708 · T2 656 | upper track: I; lower track: II, T1, T2 / upper track: III; lower track: IV, T2, T1 | upper track: I; lower track: II / upper track: III; lower track: IV |
| Bobadela Norte | 13.8 | I 340 · II 340 · III 330 · IV 340 | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II | upper track: I; lower track: II / upper track: III; lower track: IV |
| Lisboa Santa Apolónia | 0.0 | 1 185 (202) · 2 185 (202) · 3 324 (353) · 5 277 (267) · 6 156 (164) · 7 156 (164) · VIII 282 | end of line | 1, 2, 3 / upper track: 3, 2, 1; lower track: 5, 6, 7, VIII |

#### Desk 13: Linha de Cintura · Sete Rios · Entrecampos · Roma-Areeiro · Campolide-A · Alcântara-Terra

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Alvito-A | 2.2 | III 320 · I 320 · II 320 · IV 320 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Campolide-A | 0.0 | VI 300 (246) · VII 300 (287) | VI, VII / upper track: VI; lower track: VII | upper track: VI; lower track: VII |
| Sete Rios | 4.0 | I 249 (239) · II 322 (260) · III 409 (260) · IV 553 (239) | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II | upper track: I; lower track: II / upper track: III; lower track: IV |
| Entrecampos | 5.9 | I 325 (310) · II 325 (310) · III 320 (310) · IV 320 (310) | upper track: I; lower track: II / upper track: III; lower track: IV | upper track: I; lower track: II / upper track: III; lower track: IV |
| Roma-Areeiro | 7.0 | I 310 (191) · II 346 (234) · III 356 (234) · IV 356 (218) | upper track: I; lower track: II / upper track: III; lower track: IV | upper track: I, III; lower track: II, IV / upper track: III; lower track: IV |
| Bifurcação de Chelas | 8.5 | I 100 · II 100 | upper track: I; lower track: II | upper track: I; lower track: II / II, I |
| Chelas (terminal técnico) | 7.7 | IT 215 (215) · IIT 215 (215) · IIIT 227 (227) · IVT 227 (227) | upper track: IIT, IT; lower track: IIIT, IVT | end of line |
| Alcântara-Terra | 0.0 | I 216 (100) · II 264 (210) · III 291 (210) · VIII 316 | end of line | I, II, III, VIII |

#### Desk 14: Linha de Sintra · Rossio · Benfica · Amadora · Cacém · Sintra

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Lisboa-Rossio | 0.0 | I 85 (134) · II 193 (158) · III 193 (193) · IV 194 (194) · V 196 (208) | end of line | upper track: III, II, I; lower track: IV, V |
| Campolide | 3.1 | I 206 · II 220 (264) · III 231 (247) · IV 220 (236) | upper track: II, I; lower track: III, IV | upper track: II, I; lower track: III, IV |
| Benfica | 6.3 | I 222 (221) · II 215 (220) · III 225 (220) · IV 236 (220) | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II | upper track: I; lower track: II / upper track: III; lower track: IV |
| Amadora | 10.0 | I 215 (220) · II 227 (220) · III 210 (220) · IV 240 (220) | upper track: I; lower track: II / upper track: III; lower track: IV | upper track: I; lower track: II / upper track: III; lower track: IV |
| Monte Abraão | 13.0 | I 230 (219) · II 235 (219) · III 225 (220) · IV 225 (220) | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II | upper track: I; lower track: II / upper track: III; lower track: IV |
| Agualva-Cacém | 17.3 | I 321 (220) · II 300 (220) · III 270 (220) · IV 247 (220) | upper track: I; lower track: II / upper track: III; lower track: IV | upper track: I, III; lower track: II, IV / upper track: III, I; lower track: IV, II |
| Mercês | 21.9 | I 230 (221) · II 224 (221) · III 230 (221) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Algueirão-Parque | 24.6 | I 1115 · II 1700 · III 1107 | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Sintra | 27.2 | I 208 (221) · II 194 (221) · III 178 (221) · IV 174 | upper track: II, I; lower track: III, IV | end of line |

#### Desk 15: Linha de Cascais · Cais do Sodré · Algés · Oeiras · Cascais

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Cascais | 25.4 | L2 182 (119) · L3 182 (142) · L4 182 (142) · L5 182 (142) | end of line | upper track: L3, L2; lower track: L4, L5 |
| Estoril | 23.7 | LD 219 (200) · LA 244 (200) | upper track: LD; lower track: LA | upper track: LD; lower track: LA |
| São Pedro do Estoril | 21.1 | LD 263 (200) · LA 293 (200) · LC 220 (200) | upper track: LD; lower track: LA, LC | upper track: LD; lower track: LA, LC |
| Carcavelos | 17.8 | II 309 (200) · I 215 (201) · III 254 | upper track: II; lower track: I, III | upper track: II; lower track: I, III |
| Oeiras | 16.2 | LD 213 (142) · LA 191 (142) · LC 170 (142) · RD 187 | upper track: LD; lower track: LA, LC, RD | upper track: LD; lower track: LA, LC, RD |
| Caxias | 11.8 | LD 265 (140) · LA 254 (140) | upper track: LD; lower track: LA | upper track: LD; lower track: LA |
| Algés | 7.8 | LD 229 (200) · LA 261 (200) · LC 231 (200) | upper track: LD; lower track: LA, LC | upper track: LD; lower track: LA, LC |
| Alcântara-Mar | 2.7 | VD2 228 (206) · VA1 228 (217) | upper track: VD2; lower track: VA1 | upper track: VD2; lower track: VA1 |
| Cais do Sodré | 0.0 | L1 200 (210) · L2 200 (220) · L3 210 (217) · L4 210 (206) · L5 200 (206) · L6 200 (211) | upper track: L3, L2, L1; lower track: L4, L5, L6 | end of line |

#### Desk 16: Alverca · Castanheira · Azambuja · Setil · Linha de Vendas Novas

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Alverca | 21.8 | I 496 (223) · II 300 (223) · III 245 (223) · IV 360 (223) · V 504 | upper track: I; lower track: II / upper track: III; lower track: IV, V | upper track: I, III; lower track: II, IV, V |
| Alhandra | 26.0 | I 588 (136) · II 1135 (145) · III 319 · IV 322 · V 291 | upper track: I; lower track: II, III, IV, V | upper track: I; lower track: II, III, IV, V |
| Castanheira do Ribatejo | 34.2 | I 542 (220) · II 493 (220) · III 442 (220) · IV 753 · V 300 | upper track: I; lower track: II, III, IV, V | upper track: I, III; lower track: II / upper track: III, I; lower track: IV, II, V |
| Carregado Norte | 38.2 | I 760 · II 760 | upper track: I; lower track: II | upper track: I; lower track: II |
| Azambuja | 46.9 | V 512 · I 1175 (240) · II 1175 (221) · III 590 (223) · IV 744 (223) | upper track: I, V; lower track: II / upper track: III, I; lower track: IV, II | upper track: I, V, III; lower track: II, IV |
| Setil | 56.4 | III 357 · I 504 (220) · II 715 (208) · IV 351 (151) · VI 435 (270) · VII 878 | upper track: I, III; lower track: II, IV, VI, VII | upper track: I, III; lower track: II, IV, VI, VII / VII, VI, IV, II |
| Bifurcação Norte do Setil | 57.8 | I 100 · II 100 | upper track: I; lower track: II / II, I | upper track: I; lower track: II |
| Vidigal | 65.2 | I 606 (32) · II 570 · III 507 · IV 556 | I, II, III, IV / III, II, I, IV | I, II, III, IV |
| Canha | 57.6 | I 693 (50) · II 673 (40) | I, II | I, II |
| Lavre | 51.0 | I 479 (50) · II 479 (40) | I, II | I, II |
| São Torcato | 45.8 | I 653 (45) · II 685 (40) | I, II | I, II |
| Salgueirinha | 39.8 | I 500 · II 500 | I, II | I, II |
| Quinta Grande | 34.1 | I 688 (58) · II 688 (40) | I, II | I, II |
| Coruche | 31.6 | I 497 (80) · II 454 (41) · III 316 | I, II, III | I, II, III |
| Agolada | 27.1 | I 518 (54) · II 496 (40) | I, II | I, II |
| Desvio do km 19,5 | 19.5 | I 722 · II 722 | I, II | I, II |
| Marinhais | 11.9 | I 707 (75) · II 707 (50) | I, II | I, II |
| Muge | 6.6 | I 512 (70) · II 512 (40) | I, II | I, II |
| Bifurcação do Setil (Vendas Novas) | 0.5 | I 100 | I | I / I |

#### Desk 17: Santarém · Entroncamento · Lamarosa · Tomar

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Santana-Cartaxo Resguardo | 63.2 | I 642 · II 696 · III 696 | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Santarém | 74.4 | III 247 · I 1294 (283) · II 1303 (264) · IV 247 · VII 295 | upper track: I, III; lower track: II, IV, VII | upper track: I, III; lower track: II, IV, VII |
| Vale de Figueira | 83.8 | I 1084 (162) · II 1080 (140) | upper track: I; lower track: II | upper track: I; lower track: II |
| Mato de Miranda Norte | 95.6 | III 750 · I 750 · II 750 · IV 750 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Riachos-Torres Novas-Golegã | 102.1 | I 1084 (203) · II 1080 (203) · IV 200 | upper track: I; lower track: II, IV | upper track: I; lower track: II, IV |
| Entroncamento | 106.3 | I 278 · II 310 (290) · III 435 (290) · IV 554 (294) · V 603 (294) · IX 528 (294) · X 528 (294) · XI 528 (294) · XII 504 · XIII 420 · T18 535 · T1 375 | upper track: II, I, IV, IX; lower track: III, V, X, XI, XII, XIII, T18, T1 | upper track: II, I, IV, IX; lower track: III, V, X, XI / XI, X, IX, V, IV, XII, XIII, T18, T1 |
| Lamarosa | 114.4 | I 815 (221) · II 651 (220) · III 1062 (145) · IV 154 (145) | upper track: I; lower track: II, III, IV | upper track: I; lower track: II, III / III, IV, II, I |
| Santa Cita | 9.1 | I 241 (164) · II 206 (150) | I, II | I, II |
| Tomar | 14.8 | I 207 (215) · II 210 · III 230 (215) · IV 215 (215) | I, II, III, IV | end of line |

#### Desk 18: Fátima · Pombal · Soure · Alfarelos · Verride

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Fungalvaz-Resguardo | 122.9 | I 849 · II 710 · III 710 | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Chão de Maçãs-Fátima | 129.6 | III 274 (221) · I 275 (221) · II 343 (221) · IV 274 | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Caxarias | 139.0 | I 679 (220) · II 679 (220) · III 711 (220) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Albergaria dos Doze | 149.3 | I 754 (254) · II 735 (234) · III 630 (255) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Vermoil | 161.2 | I 690 (231) · II 690 (231) | upper track: I; lower track: II | upper track: I; lower track: II |
| Pombal-Resguardo | 167.7 | I 962 · II 962 · III 914 | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Pombal | 169.6 | I 504 (327) · II 557 (305) · III 504 (265) · V 346 | upper track: I; lower track: II, III, V | upper track: I; lower track: II, III, V |
| Soure | 185.3 | I 365 (271) · II 452 (238) · III 365 (271) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Alfarelos | 198.3 | VII 173 (139) · V 450 (282) · IV 490 (282) · I 385 (282) · II 460 (233) · III 656 (170) · VIII 374 · IX 309 | VII, V, IV, I, II / upper track: I, IV, V; lower track: II, III, VIII, IX | upper track: I, IV, V, VII; lower track: II, III, VIII, IX |
| Verride | 213.8 | I 438 (155) · II 438 (155) | I, II | I, II |

#### Desk 19: Coimbra-B · Taveiro · Souselas · Pampilhosa

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Taveiro | 211.2 | I 300 (80) · II 300 (80) | upper track: I; lower track: II | upper track: I; lower track: II |
| Coimbra-B | 217.3 | V 196 (205) · IV 290 (208) · I 329 (295) · II 364 (275) · III 374 (275) · VII 160 (160) · VIII 170 (150) · IX 150 (150) · G1 345 | upper track: I, IV, V; lower track: II, III, VII, VIII, IX, G1 | upper track: I, IV, V; lower track: II, III, VII, VIII, IX, G1 |
| Souselas | 225.0 | I 276 (182) · II 479 (145) · III 363 (182) · IV 294 | upper track: I; lower track: II, III, IV | upper track: I; lower track: II, III, IV |
| Pampilhosa | 231.3 | I 483 (500) · II 558 (400) · III 850 (500) · IV 248 (200) · V 197 (200) · VI 188 (200) · XIV 790 · VIII 450 · IX 350 | upper track: I, III; lower track: II, IV, V, VI, XIV, VIII, IX | upper track: I; lower track: II, III / upper track: III, I; lower track: IV, II, V, VI, XIV, VIII, IX |

#### Desk 20: Oeste Sul · Meleças · Malveira · Torres Vedras · Caldas da Rainha

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Mira Sintra-Meleças | 20.3 | I 315 (220) · II 255 (220) · III 239 (220) · IV 330 (220) | upper track: I; lower track: II, III, IV | upper track: I; lower track: II, III, IV |
| Sabugo | 25.4 | I 226 (150) · II 159 (150) · III 415 (150) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Pedra Furada | 29.9 | I 250 (150) · II 250 (150) | upper track: I; lower track: II | I, II |
| Mafra | 33.2 | I 204 (150) · II 204 (150) | I, II | I, II |
| Malveira | 38.4 | I 713 (150) · II 280 (150) · III 280 (150) | I, II, III | upper track: I; lower track: II, III |
| Jerumelo | 41.6 | I 250 (150) · II 250 (150) | upper track: I; lower track: II | I, II |
| Pero Negro | 48.2 | I 233 (150) · II 233 (150) | I, II | I, II |
| Dois Portos | 55.0 | I 225 (150) · II 225 (150) · III 362 | I, II, III | I, II, III |
| Torres Vedras | 64.2 | I 485 (150) · II 413 (150) · III 320 (150) · IV 279 | I, II, III, IV | I, II, III, IV |
| Ramalhal | 71.2 | I 408 (150) · II 397 (150) | I, II | I, II |
| Outeiro | 78.2 | I 230 (150) · II 279 (150) | I, II | I, II |
| Bombarral | 87.3 | I 271 (150) · II 271 (150) | I, II | I, II |
| São Mamede | 94.4 | I 672 (150) · II 672 (150) | I, II | I, II |
| Caldas da Rainha | 105.0 | I 464 (180) · II 308 (180) · III 159 (110) · VII 210 · VIII 210 | I, II, III, VII, VIII | I, II, III, VII, VIII |

#### Desk 21: Oeste Norte · Marinha Grande · Leiria · Louriçal · Figueira da Foz

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| São Martinho do Porto | 117.1 | I 480 (214) · II 275 (209) | I, II | I, II |
| Valado | 130.6 | I 378 (220) · II 222 (200) | I, II | I, II |
| Pataias | 139.5 | I 391 (220) · II 391 (210) · III 447 (220) | I, II, III | I, II, III |
| Martingança | 144.7 | I 464 (190) · II 285 (180) · V 398 | I, II, V | I, II, V |
| Marinha Grande | 150.7 | I 510 (212) · II 305 (207) | I, II | I, II |
| Leiria | 160.7 | I 497 (206) · II 294 (206) · III 265 (206) | I, II, III | I, II, III |
| Monte Real | 172.6 | I 535 (146) · II 410 (195) · III 395 | I, II, III | I, II, III |
| Louriçal | 191.9 | I 450 (137) · II 382 (137) · III-R 342 | I, II, III-R | I, II, III-R |
| Amieira | 204.9 | I 526 (114) · II 213 (195) · III 178 (165) · IV 265 | I, II, III, IV | I, II, III, IV / III, II, I, IV |
| Bifurcação de Lares | 207.2 | I 310 (180) · II 314 (180) | I, II / II, I | I, II |
| Fontela | 212.1 | I 171 (193) · II 232 (160) | I, II | I, II |
| Figueira da Foz | 215.2 | II 280 (245) · I 280 (264) · III 261 (215) · IV 244 (244) · V 265 | I, II, III, IV, V | end of line |
| Bifurcação de Verride | 207.5 | I 100 | I / I | I |

#### Desk 22: Linha da Beira Alta · Mortágua · Mangualde · Guarda · Vilar Formoso

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Bifurcação de Luso | 58.4 | I 100 · II 100 | I, II / upper track: I; lower track: II | I, II |
| Mortágua | 73.5 | I 795 (200) · II 750 (200) · III 325 | I, II, III | I, II, III |
| Santa Comba Dão | 85.5 | I 750 (200) · II 750 (200) · III 260 (150) · V 285 | I, II, III, V | I, II, III, V |
| Carregal do Sal | 98.0 | I 430 (200) · II 415 (200) | I, II | I, II |
| Oliveirinha-Cabanas | 102.4 | I 815 (100) · II 755 (100) | I, II | I, II |
| Canas-Felgueira | 109.1 | I 677 (100) · II 635 (390) | I, II | I, II |
| Nelas | 117.2 | I 900 (200) · II 900 (200) | I, II | I, II |
| Mangualde | 128.5 | I 830 (200) · II 700 (200) · III 595 (200) · IV 245 · V 255 | I, II, III, IV, V | I, II, III, IV, V |
| Contenças | 133.8 | I 422 (257) · II 422 (90) | I, II | I, II |
| Gouveia | 144.2 | I 760 (100) · II 760 (100) | I, II | I, II |
| Fornos de Algodres | 152.2 | I 810 (200) · II 785 (200) | I, II | I, II |
| Muxagata | 157.6 | I 530 · II 530 | I, II | I, II |
| Celorico da Beira | 167.9 | I 780 (200) · II 780 (200) | I, II | I, II |
| Vila Franca das Naves | 181.8 | I 485 (200) · II 395 (200) | I, II | I, II |
| Pinhel | 187.3 | I 975 · II 975 | I, II | I, II |
| Guarda | 206.3 | I 935 (400) · II 900 (400) · III 830 (400) · IV 745 · VIII 190 | I, II, III, IV, VIII | I, II, III, IV, VIII / III, II, I, IV |
| Cerdeira | 225.9 | I 450 (100) · II 415 (100) | I, II / II, I | I, II |
| Noémi | 232.7 | I 765 · II 765 | I, II | I, II |
| Vilar Formoso | 251.9 | I 535 (200) · II 465 (200) · III 310 (200) · IV 268 | I, II, III, IV | I, II, III, IV |

#### Desk 23: Linha da Beira Baixa · Abrantes · Ródão · Castelo Branco

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Barquinha | 110.1 | I 507 (229) · II 573 (229) | I, II | I, II |
| Almourol | 115.7 | I 499 (183) · II 502 (183) | I, II | I, II |
| Praia do Ribatejo | 118.2 | I 487 (246) · III 572 (246) | I, III | I, III |
| Santa Margarida | 124.0 | I 684 (155) · II 679 (222) · V 525 | I, II, V | I, II, V |
| Tramagal | 129.5 | I 506 (254) · II 523 (254) | I, II | I, II |
| Abrantes | 134.9 | I 508 (207) · II 311 (207) · III 271 (207) · IV 248 | I, II, III, IV | I, II, III, IV / III, II, I |
| Alferrarede | 5.6 | I 507 (199) · II 567 (199) · IV 295 | I, II, IV | I, II, IV |
| Mouriscas-A | 15.3 | I 670 (76) · II 684 (209) | I, II | I, II |
| Belver | 27.5 | I 661 (150) · II 661 (150) | I, II | I, II |
| Barca da Amieira-Envendos | 41.0 | I 637 (150) · II 637 (150) | I, II | I, II |
| Fratel | 56.8 | I 394 (190) · II 394 (180) | I, II | I, II |
| Ródão | 63.5 | I 607 (210) · II 576 (210) · III 302 · IV 302 | I, II, III, IV | I, II, III, IV |
| Sarnadas | 79.7 | I 525 (150) · II 536 (160) · III 232 | I, II, III | I, II, III |
| Castelo Branco | 93.8 | I 627 (220) · II 556 (220) · III 306 (220) · IV 346 · VI 197 | I, II, III, IV, VI | I, II, III, IV, VI |

#### Desk 24: Linha do Leste · Ponte de Sor · Torre das Vargens · Portalegre

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Portalegre | 216.6 | I 585 (112) · II 585 (112) · III 398 (112) | I, II, III | I, II, III |
| Torre das Vargens | 174.2 | I 355 (128) · II 750 (153) · III 750 (153) | I, II, III | I, II, III |
| Ponte de Sor | 163.2 | I 460 (159) · II 460 (120) · IV 252 | I, II, IV | I, II, IV |

#### Desk 25: Margem Sul · Pragal · Coina · Pinhal Novo · Barreiro · Setúbal

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Pinhal Novo | 15.4 | I 504 (300) · II 390 (343) · V 291 (263) · VI 321 (300) | upper track: I, V; lower track: II, VI / upper track: V, I; lower track: VI, II | upper track: I, V; lower track: II, VI / upper track: V, I; lower track: VI, II |
| Penalva | 28.1 | I 595 (249) · II 595 (249) · III 610 · VI 572 | upper track: I; lower track: II, III, VI | upper track: I; lower track: II, III, VI |
| Coina | 22.9 | III 279 (251) · I 394 (251) · II 270 (251) · IV 376 (251) · V 440 | upper track: I, III; lower track: II, IV, V | upper track: I, III; lower track: II, IV, V / III, I |
| Fogueteiro | 17.7 | I 340 (232) · II 310 (232) · III 335 (232) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Corroios | 12.4 | I 355 (227) · II 355 (227) | upper track: I; lower track: II | upper track: I; lower track: II |
| Pragal | 7.3 | III 323 (226) · I 389 (306) · II 323 (226) · IV 460 (306) | upper track: I, III; lower track: II, IV | upper track: I, III; lower track: II, IV |
| Setúbal | 28.2 | III 232 (221) · I 403 (323) · II 232 (221) · IV 376 (322) | I, II, III, IV | upper track: I, III; lower track: II, IV |
| Palmela | 23.3 | I 680 (220) · II 680 (220) · III 257 · IV 223 | upper track: I; lower track: II, III, IV | upper track: I; lower track: II, III, IV |
| Moita | 8.1 | I 531 (169) · II 304 (166) · III 304 (166) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Lavradio | 2.4 | I 312 (115) · II 302 (115) · III 312 (114) | upper track: I; lower track: II, III | upper track: I; lower track: II, III |
| Barreiro | 0.0 | I 213 (126) · II 173 (123) · III 149 (126) | upper track: I; lower track: II, III | end of line |
| Siderurgia Nacional (Seixal) | 24.9 | L1 635 · L2 590 · L3 590 | L1, L2, L3 | end of line |

#### Desk 31: Linha da Beira Baixa · Alcains · Fundão · Covilhã · Belmonte · até à Guarda

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Alcains | 106.9 | I 655 (150) · II 590 (150) · III 365 | I, II, III | I, II, III |
| Lardosa | 114.6 | I 527 (150) · II 446 (150) | I, II | I, II |
| Castelo Novo | 124.3 | I 605 (150) · II 189 (150) | I, II | I, II |
| Vale de Prazeres | 132.6 | I 632 (150) · II 632 (150) | I, II | I, II |
| Fundão | 147.3 | I 597 (210) · II 597 (210) | I, II | I, II |
| Tortosendo | 160.3 | I 470 (160) · II 468 (160) | I, II | I, II |
| Covilhã | 165.2 | I 488 (220) · II 288 (220) · III 322 (220) | I, II, III | I, II, III |
| Belmonte-Manteigas | 183.2 | I 615 (100) · II 650 (100) | I, II | I, II |
| Bifurcação das Beiras | 209.7 | I 100 | I | I / I |

#### Desk 32: Elvas · Ajuda · linha nova de Évora · São Miguel de Machede · Bencatel

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| São Miguel de Machede | 132.9 | I 679 · II 761 | I, II | I, II |
| Bencatel | 161.7 | I 885 · II 757 · III 751 | I, II, III | I, II, III |
| Ajuda | 189.8 | I 976 · II 758 | I, II | I, II |
| Bifurcação de Elvas (linha nova) | 202.5 | I 100 | I | I / I |
| Bifurcação Évora-Leste | 268.3 | I 100 | I / I | I |
| Elvas | 264.9 | II 750 · I 750 (220) · III 450 (200) · V 244 (200) · VII 190 | I, II, III, V, VII | I, II, III, V, VII |
| Bifurcação Leste-Fronteira | 269.4 | I 100 | I / I | I |

### CCO Setúbal

#### Desk 26: Poceirão · Bombel · Vendas Novas · Águas de Moura · Praias-Sado

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Bifurcação de Águas de Moura Sul | 47.5 | I 100 | I | I / I |
| Bifurcação de Águas de Moura Norte | 44.7 | I 100 · II 100 | I, II / II, I | upper track: I; lower track: II |
| Bifurcação da Agualva | 40.8 | I 100 · II 100 | upper track: I; lower track: II | upper track: I; lower track: II / II, I |
| Bifurcação do Poceirão | 27.6 | I 100 · II 100 | upper track: I; lower track: II / upper track: I; lower track: II | upper track: I; lower track: II |
| Águas de Moura | 44.5 | I 575 · II 575 · III 730 | I, II, III / III, II, I | I, II, III |
| Vale da Rosa | 35.6 | I 596 · II 633 | I, II | I, II |
| Praias do Sado-A | 33.8 | I 250 · P 130 (105) | I | I, P |
| Praias-Sado | 33.2 | I 445 (117) · II 349 (150) · III 257 · IV 285 · IX 464 | I, II, III, IV, IX | I, II, III, IV, IX |
| Setúbal-Mar | 29.8 | I 605 · II 583 · III 605 · IV 552 | I, II, III, IV | I, II, III, IV |
| Vendas Novas | 56.8 | I 703 (164) · II 703 (220) · III 775 (160) · P2 633 · P3 633 | I, II, III, P2, P3 | I, II, III, P2, P3 / P3, P2, III, II, I |
| Bombel | 51.6 | I 595 (90) · II 503 (90) · III 503 (90) | I, II, III / III, II, I | I, II, III |
| Pegões | 41.9 | I 659 (98) · II 530 (26) · III 590 | I, II, III | I, II, III |
| Poceirão | 30.4 | I 796 (135) · II 796 (103) · III 735 (103) · IV 717 · V 580 · VI 580 | I, II, III, IV, V, VI | upper track: I; lower track: II, III, IV, V, VI / III, II, I, IV, V, VI |

#### Desk 27: Alentejo · Casa Branca · Évora · Beja · Ourique

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Ourique | 206.3 | I 265 (78) · II 265 | I, II / II, I | I, II / II, I |
| Beja | 153.9 | I 506 (223) · II 381 (203) · III 339 (203) · X 269 | I, II, III, X | I, II, III, X |
| Cuba | 137.2 | I 658 (331) · II 658 (37) · III 300 | I, II, III | I, II, III |
| Vila Nova da Baronia | 116.7 | I 531 (106) · II 531 (80) · III 276 | I, II, III | I, II, III |
| Casa Branca | 90.4 | I 912 (220) · II 932 (220) · III 945 (220) · IV 422 · V 444 | I, II, III, IV, V / III, II, I, IV, V | I, II, III, IV, V |
| Torre da Gadanha | 75.2 | I 751 (136) · II 689 · III 466 | I, II, III | I, II, III |
| Monte das Flores | 111.1 | I 733 (35) · II 733 | I, II | I, II |
| Évora | 116.6 | I 867 (220) · II 752 (220) · III 354 (220) · V 370 | I, II, III, V | I, II, III, V |

#### Desk 28: Linha do Sul · Pinheiro · Grândola · Ermidas-Sado · Sines

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Torre Vã | 149.8 | I 700 · II 700 | I, II / II, I | upper track: I; lower track: II |
| Ermidas-Sado | 129.6 | I 668 (140) · II 750 · III 750 · IV 605 (210) · V 295 | I, II, III, IV / upper track: I, IV; lower track: II, III, V | I, II, III, IV, V |
| Lousal | 125.0 | I 405 · II 405 (70) | I, II | I, II |
| Azinheira dos Barros | 121.5 | I 750 · II 750 | I, II | I, II |
| Canal Caveira | 109.9 | I 750 · II 750 | I, II | I, II |
| Grândola | 102.0 | I 715 (210) · II 715 (210) · III 348 (210) | I, II, III | I, II, III |
| Grândola Norte | 95.6 | I 727 · II 1151 | I, II | I, II / II, I |
| Pinheiro | 57.8 | I 744 · II 644 · III 775 | I, II, III / III, II, I | I, II, III |
| Porto de Sines | 180.2 | II 593 · I 641 · III 612 · IV 659 | end of line | I, II, III, IV |
| Raquete | 170.0 | I 780 · II 716 · III 763 · IV 763 · G1 480 | I, II, III, IV / IV, III, II, I | I, II, III, IV, G1 |
| São Bartolomeu da Serra | 151.1 | I 750 (60) · II 750 | I, II | I, II |
| Abela | 143.6 | I 750 · II 750 | I, II | I, II |
| Sines | 177.6 | I 250 (220) · II 250 (220) | end of line | I, II |
| Somincor | 92.3 | I 302 · Ramal 324 | I, Ramal | I, Ramal |
| Vale do Guizo | 87.8 | I 491 (78) · II 491 (78) | I, II | I, II |
| Alcácer do Sal | 78.2 | I 602 (127) · II 563 (120) · III 220 | I, II, III | I, II, III |
| Monte Novo-Palma | 64.6 | I 536 (62) · II 536 (50) | I, II | I, II |

#### Desk 29: Linha do Algarve · Tunes · Lagos · Faro · Vila Real de Santo António

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Vila Real de Santo António | 396.0 | II 352 (220) · I 276 (220) · III 362 | end of line | I, II, III |
| Cacela | 384.1 | I 205 (110) · II 205 (110) | I, II | I, II |
| Tavira | 371.1 | I 189 (185) · II 204 (205) | I, II | I, II |
| Fuseta | 359.5 | I 134 (110) · II 134 (110) | I, II | I, II |
| Olhão | 350.0 | I 185 (160) · II 134 (120) | I, II | I, II |
| Faro | 340.0 | I 388 (328) · II 268 (170) · III 228 (170) · IV 342 (305) · V 275 (275) · VI 225 (230) · G1 290 | I, II, III, IV, V, VI, G1 | I, II, III, IV, V, VI, G1 |
| Parque das Cidades | 331.9 | I 396 (150) · II 396 (150) | I, II | I, II |
| Loulé | 324.2 | I 510 (300) · II 380 (300) · III 402 (300) · VII 370 | I, II, III, VII | I, II, III, VII |
| Boliqueime | 315.6 | I 402 (80) · II 402 (80) | I, II | I, II |
| Albufeira-Ferreiras | 307.1 | I 450 (300) · II 450 (300) | I, II | I, II |
| Tunes | 301.9 | V 172 (80) · I 242 (300) · II 430 (300) · III 375 (300) · IV 393 | I, II, III, IV, V | V, I, II, III / I, II, III, IV |
| Lagos | 347.2 | II 197 (160) · I 220 (160) · III 197 (160) | end of line | I, II, III |
| Mexilhoeira Grande | 339.2 | I 218 (80) · II 218 (80) | I, II | I, II |
| Portimão | 330.3 | I 352 (110) · II 352 (110) | I, II | I, II |
| Estômbar-Lagoa | 325.2 | I 140 (80) · II 140 (80) | I, II | I, II |
| Silves | 319.2 | I 203 (110) · II 203 (110) | I, II | I, II |
| Alcantarilha | 310.4 | I 240 (80) · II 240 (80) | I, II | I, II |

#### Desk 30: Linha do Sul · Funcheira · Amoreiras-Odemira · Santa Clara-Sabóia · São Marcos · Messines-Alte · até Tunes

| Station | km | Tracks: usable length (platform) in m | Points assumed, left end | Points assumed, right end |
|---|---|---|---|---|
| Messines-Alte | 289.8 | I 552 (130) · II 552 (210) | I, II | I, II |
| São Marcos | 275.9 | I 447 (80) · II 410 (80) | I, II | I, II |
| Santa Clara-Sabóia | 257.8 | I 491 (93) · II 472 (80) | I, II | I, II |
| Luzianes | 242.6 | I 288 (64) · II 288 (80) | I, II | I, II |
| Amoreiras-Odemira | 226.5 | I 609 (80) · II 609 (80) · III 237 | I, II, III | I, II, III |
| Funcheira | 217.6 | I 551 (196) · II 392 (212) · III 308 (212) · IV 407 | I, II, III, IV | I, II, III / III, II, I, IV |
