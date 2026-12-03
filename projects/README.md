# Growth: moduler, prosjekter og integrasjoner

**Growth er hovedprogramvaren.** Vedoy Studio er nettstedet og repoet som i dag inneholder hovedversjonen av Growth på `/studio`. Growth samler moduler, funksjoner og integrasjoner med andre Vedøy-prosjekter.

Denne mappen er den samlede oversikten. Produktets hierarki er ikke det samme som filstrukturen eller antallet GitHub-repoer: en modul kan inneholde flere funksjoner og underprosjekter, og et underprosjekt kan utvikles i et eget repo.

## Produktstruktur

| Under Growth | Funksjoner og underprosjekter | Dokumentasjon |
|---|---|---|
| Shield | Webbeskyttelse, CLI/verktøykatalog, Shield Core / VSPE Transport Shield, QuantumTest | [Shield](shield.md) |
| Server Manager | Server- og hostingadministrasjon, domener, databaser, overvåkning, Cloud-prosjekter og lagring; Deploy som videre retning | [Server Manager](server-manager.md) |
| Monetize | Advertize, Engage, Statistics og Rewards; Affiliate og Publisher/Campaigns som planlagte deler | [Monetize](monetize.md) |
| Kunder og arbeid | CRM, prosjekter, henvendelser, support, booking, kalender og timer | [Growth-moduler](growth.md) |
| Organisasjon og kompetanse | Bedrifter, team, roller, People & Development og Academy | [Growth-moduler](growth.md) |
| Innhold og kreativitet | Canvas-integrasjon, Insights, redaksjonelle arbeidsflater og markedsføring | [Growth-moduler](growth.md) |
| Felles tjenester | Vedøy Login/ID, Developer Portal, API-er og Vedi | [Integrasjoner](integrations.md) |

VeDo er nettavisprosjektet som skal ha eget repo og bruke relevante tjenester fra Growth. Det er ikke et annet navn på hele Growth eller på alle Studio-nyhetene. Se [VeDo](vedo.md).

## Slik leser du status

- **Implementert kobling:** kode i Studio bruker en tjeneste, et API, en innebygd app eller en lokal pakke. Dette bekrefter ikke produksjonskonfigurasjon eller oppetid.
- **Lokal modul:** implementasjonen ligger i dette repoet, selv om et beslektet separat repo finnes.
- **Planlagt:** produktretning eller kobling som ikke er dokumentert som implementert i gjennomgått kode.
- **Eksperiment/prototype:** finnes i kildekoden, men skal ikke omtales som en ferdig produksjonstjeneste.

Oversikten er kontrollert mot Studio-commit `042fc350befafa1a48a90fd9b48e93f12710a40a` den 3. desember 2026. Den beskriver kode og produktstruktur, ikke en revisjon av kjørende tjenester.

## Vedlikehold

Oppdater riktig fil her når en modul får nytt repo, API, innbygging eller endret status. Beskriv alltid hvem som eier funksjonen, hvor implementasjonen ligger og hvordan Growth bruker den. Behold tekniske detaljguider ved koden og lenk til dem herfra. Unngå å kalle et repo integrert bare fordi det er lenket eller har samme produktnavn.
