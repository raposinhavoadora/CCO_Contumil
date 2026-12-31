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
