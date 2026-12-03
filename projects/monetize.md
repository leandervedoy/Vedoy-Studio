# Growth → Monetize

Monetize er området under Growth for annonser, engasjement, statistikk og belønninger. Underproduktene er ikke separate hovedprogramvarer på samme nivå som Growth.

| Del under Monetize | Kilde / repo | Kobling og status i Studio |
|---|---|---|
| Advertize | `app/studio/advertize/`, `app/api/advertize/`, `lib/advertize.ts`, `public/advertize/sdk.js` | Lokal MVP for egne kampanjer, registrerte plasseringer, iframe-levering og aggregert statistikk. Ikke dokumentert som en ferdig fakturerbar annonseplattform. |
| Engage | `app/monetize/engage/` | Produktside for sponsorfinansierte aktiviteter. Siden oppgir at betalte kampanjer og reelle belønninger ikke er aktivert. |
| Statistics | `app/monetize/statistics/`, `app/api/statistics/` | Lokal statistikkfunksjonalitet og produktside. Annonseforespørsler er ikke automatisk verifiserte visninger. |
| Rewards | [vedoy-rewards](https://github.com/leandervedoy/vedoy-rewards), `app/monetize/rewards/` | Separat prosjekt for belønninger. Studio beskriver Monetize-integrasjonen som planlagt; en repo-lenke aktiverer ikke utbetaling eller Coins. |
| Affiliate | Planlagt | Henvisninger og provisjoner; ingen ferdig integrasjon bekreftet. |
| Publisher / Campaigns | Planlagt | Utgiveroppsett, budsjetter og avregning; full plattform ikke bekreftet. |

## Hvordan Growth bruker delene

Growth har administrasjonen av Advertize, mens offentlige produktsider ligger under `/monetize`. Nettsteder kan bruke den eksisterende SDK-en eller iframe-koden for godkjente annonseplasseringer. Rewards skal kobles til gjennom tjenestens grensesnitt; lokal demo-poengsaldo er ikke en autoritativ felles saldo.

- [Advertize MVP og driftskrav](../docs/advertize-mvp.md).
- [Offentlig integrasjonsguide i kildekoden](../app/monetize/advertize/integrasjon/).
- [Felles integrasjonsoversikt](integrations.md).

[Tilbake til Growth-oversikten](README.md).
