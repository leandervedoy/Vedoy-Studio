# Growth → Server Manager

Server Manager er området under Growth som samler servere, hosting og drift. Det er produktgruppen for funksjonene nedenfor; den gjennomgåtte koden har ikke én samlet `server-manager`-app eller et bekreftet eget repo med dette navnet.

| Funksjon / underprosjekt | Kilde i Studio | Nåværende kobling og avgrensning |
|---|---|---|
| Hosting | `app/api/checkout/hosting/`, `app/api/hosting-requests/`, `lib/hosting-catalog.ts` | Hostingbestilling og Stripe Checkout. Serverklargjøring avhenger av separat leverandøroppsett; se hoved-README. |
| Domener | `app/studio/domains/` | Lokal administrasjon og domenedata; søk og kjøp avhenger av registraroppsettet. |
| Databaser | `app/studio/databases/` | Databasestatus og oversikt. Databasekortene inneholder eksempeltall og er ikke en live serverinventarliste. |
| Overvåkning | `app/studio/monitoring/` | Prototype med faste eksempelverdier; ikke dokumentasjon på målte oppetider eller automatiske varsler. |
| Cloud-prosjekter og lagring | `app/api/cloud/`, `lib/vedoy-cloud.ts` | Implementerte prosjekt-/filruter mot Supabase. Produksjonsdatatilgang er sperret med mindre `VEDOY_CLOUD_ENABLED=true`; denne oversikten aktiverer ingenting. |
| GitHub-import | `app/api/cloud/projects/import/route.ts` | Kopierer et begrenset utvalg små filer fra offentlige repoer til privat lagring. Ingen full Git-klone, automatisk synk eller deploy. |
| Developer Portal | [vedoy-dev-portal](https://github.com/leandervedoy/vedoy-dev-portal) | Separat prosjekt med dokumentert katalog-API-kobling; ikke bevis på at serverstyring er koblet til. |
| Serverprosjekt | [vedoystudio-server](https://github.com/leandervedoy/vedoystudio-server) | Eget repo finnes. Aktiv kobling til Server Manager er ikke verifisert. |
| Vedoy Deploy | Videre produktretning | Felles utrulling under Server Manager. Eget repo og kjørende integrasjon er ikke bekreftet i denne gjennomgangen. |

Se [Cloud-gjennomgangen](../docs/cloud-pr20-staging-review.md) og [hoved-README](../README.md) for eksisterende oppsett og leveringskrav.

Shield skal beskrive sikkerhetsfunksjonene Server Manager bruker, mens Server Manager beskriver drift, ressurser og utrulling. Ingen servere, DNS, betalinger eller databaser endres av denne dokumentasjonsoppryddingen.

[Tilbake til Growth-oversikten](README.md).
