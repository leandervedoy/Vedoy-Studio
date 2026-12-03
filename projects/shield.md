# Growth → Shield

Shield er Growths sikkerhetsområde. Det samler funksjoner og underprosjekter som også kan brukes av andre Vedøy-apper.

| Del under Shield | Implementasjon / repo | Kobling til Growth og status |
|---|---|---|
| Webbeskyttelse | [`lib/vedoy-shield-headers.mjs`](../lib/vedoy-shield-headers.mjs), [`next.config.ts`](../next.config.ts) | Implementerte HTTP-headere i Studio. Aktivering på et bestemt domene krever kontroll av utrullingen. |
| Shield CLI og verktøykatalog | [`tools/vedoy-shield/`](../tools/vedoy-shield/) | Lokale utviklerverktøy for `list`, `plan`, `install` og `audit`. Installasjon av et bibliotek er ikke automatisk aktivering av beskyttelsen. |
| Shield Core / VSPE Transport Shield | [Eget repo](https://github.com/leandervedoy/vedoy-vspe-transport-shield), lokal forskningskode i [`rust/vedoy-shield-core/`](../rust/vedoy-shield-core/) | Eksperimentell transport- og kryptografikjerne. Separat repo har Rust-kode og Node-pakke for pakkeformat. Ingen produksjonsintegrasjon med Growth er bekreftet her. |
| QuantumTest | [Eget repo](https://github.com/leandervedoy/QuantumTest) | Underprosjekt for KI-baserte tester av brukerflyter. README beskriver registrering, innlogging og vanlige appfunksjoner. Kobling fra Shield/Growth er ikke bekreftet implementert. Navnet dokumenterer ikke bruk av en kvantedatamaskin. |
| Tilgang og innlogging | [`app/api/auth/`](../app/api/auth/), [`lib/vedoy-owner-access.mjs`](../lib/vedoy-owner-access.mjs) | Growth bruker Vedøy Login via OAuth og egne tilgangskontroller. Dette er en felles integrasjon, ikke et nytt passordsystem i Shield. |

## Tekniske beskrivelser

- [Webintegrasjonen](../docs/vedoy-shield-web.md).
- [CLI og bibliotekkatalog](../docs/vedoy-shield-library-catalog.md).
- [Den lokale Shield Core-koden](../rust/vedoy-shield-core/README.md).

Webheadere, CLI og forskningskryptografi har ulike modenhetsnivåer. En fungerende del er ikke dokumentasjon på at hele Shield er aktivt eller ferdig. Den lokale Rust-koden og det separate VSPE-repoet synkroniseres ikke automatisk.

[Tilbake til Growth-oversikten](README.md).
