# Vedoy Shield

Shield er et selvstendig, modulært sikkerhetsverktøy med bibliotek og CLI. Growth kan bruke samme API som andre programmer. Shield Center er det planlagte, valgfrie grafiske grensesnittet; selve Shield krever ikke et brukergrensesnitt eller Growth.

| Del under Shield | Implementasjon / repo | Kobling til Growth og status |
|---|---|---|
| Webbeskyttelse | [`lib/vedoy-shield-headers.mjs`](../lib/vedoy-shield-headers.mjs), [`next.config.ts`](../next.config.ts) | Implementerte HTTP-headere i Studio. Aktivering på et bestemt domene krever kontroll av utrullingen. |
| Shield npm-pakke og CLI | [`packages/shield/`](../packages/shield/) | Installerbar lokal npm-pakke med bibliotek og CLI. `list`, `plan`, `install` og `audit` gjenbruker eksisterende katalog. Eldre CLI-stier videresender til pakken. Ikke publisert i npm-registeret. |
| Lisenser og rettigheter | [`@vedoy/shield/licenses`](../packages/shield/src/licenses.mjs) | Lokal, skrivebeskyttet kontroll av lisensfiler, godkjent teksthash og npm-lisensmetadata. JSON-resultater kan brukes av Growth og Shield Center. GitHub-synkronisering og godkjenning er ikke implementert i pakken. |
| Shield Center | Planlagt skrivebordsklient | Valgfritt grensesnitt for samme verktøy. Ingen ferdig nedlastbar Center-app i denne endringen. |
| Shield Core / VSPE Transport Shield | [Eget repo](https://github.com/leandervedoy/vedoy-vspe-transport-shield), lokal forskningskode i [`rust/vedoy-shield-core/`](../rust/vedoy-shield-core/) | Eksperimentell transport- og kryptografikjerne. Separat repo har Rust-kode og Node-pakke for pakkeformat. Ingen produksjonsintegrasjon med Growth er bekreftet her. |
| QuantumTest | [Eget repo](https://github.com/leandervedoy/QuantumTest) | Underprosjekt for KI-baserte tester av brukerflyter. README beskriver registrering, innlogging og vanlige appfunksjoner. Kobling fra Shield/Growth er ikke bekreftet implementert. Navnet dokumenterer ikke bruk av en kvantedatamaskin. |
| Tilgang og innlogging | [`app/api/auth/`](../app/api/auth/), [`lib/vedoy-owner-access.mjs`](../lib/vedoy-owner-access.mjs) | Growth bruker Vedøy Login via OAuth og egne tilgangskontroller. Dette er en felles integrasjon, ikke et nytt passordsystem i Shield. |

## Tekniske beskrivelser

- [Webintegrasjonen](../docs/vedoy-shield-web.md).
- [CLI og bibliotekkatalog](../docs/vedoy-shield-library-catalog.md).
- [Den lokale Shield Core-koden](../rust/vedoy-shield-core/README.md).

Webheadere, CLI og forskningskryptografi har ulike modenhetsnivåer. En fungerende del er ikke dokumentasjon på at hele Shield er aktivt eller ferdig. Den lokale Rust-koden og det separate VSPE-repoet synkroniseres ikke automatisk.

[Tilbake til Growth-oversikten](README.md).
