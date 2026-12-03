# Integrasjoner og egne repoer

Growth bruker både lokale moduler og separate Vedøy-tjenester. Tabellen skiller faktiske kall og innbygginger fra relaterte repoer og planlagte koblinger. At to prosjekter finnes på GitHub betyr ikke at de kjører sammen.

## Koblinger som er dokumentert i Studio-koden

| Tjeneste | Eget repo / kilde | Hvordan Studio/Growth bruker den |
|---|---|---|
| Canvas | [vedoy-canvas](https://github.com/leandervedoy/vedoy-canvas) | `app/studio/canvas/page.tsx` bygger inn `https://vedoy-canvas.vercel.app/` i iframe og tilbyr fullskjermlenke. `/studio/notes` videresender til Canvas; eldre notatdata beholdes. |
| Developer Portal | [vedoy-dev-portal](https://github.com/leandervedoy/vedoy-dev-portal) | `lib/vedoy-catalog.ts` henter publiserte priser og innhold fra `/v1/pricing` og `/v1/site-content` under `VEDOY_DEVELOPER_API_BASE_URL`. |
| Vedøy Login / ID | [vedoy-oauth](https://github.com/leandervedoy/vedoy-oauth) | `app/api/auth/login/route.ts` bruker OAuth med PKCE mot den konfigurerte Vedøy Login-tjenesten. Endepunktet styres av `VEDOY_LOGIN_SUPABASE_URL`; repo-lenken er ikke et importert bibliotek. |
| Booking | `packages/booking/` | Studio importerer den lokale workspace-pakken `@vedoy/booking`. [vedoy-booking](https://github.com/leandervedoy/vedoy-booking) finnes separat, men Studio laster ikke automatisk kode derfra. |
| Eldre notater | `packages/notes/` | Lokal workspace-pakke `@vedoy/notes`; beholdes for eksisterende data og API-er under overgangen til Canvas. |
| Shield web / CLI | Se [Shield](shield.md) | Webheadere er lokale; CLI er et lokalt utviklerverktøy. VSPE og QuantumTest har egne repoer og særskilt status. |
| Advertize | Se [Monetize](monetize.md) | Lokal kampanjeadministrasjon, API-er og embeds. |

## Relaterte repoer og planlagt bruk

| Prosjekt | Plassering / forhold til Growth | Repo | Status for integrasjon i denne oversikten |
|---|---|---|---|
| VSPE Transport Shield | Under Shield | [Repo](https://github.com/leandervedoy/vedoy-vspe-transport-shield) | Eksperiment; ikke bekreftet koblet til Growth i produksjon |
| QuantumTest | Under Shield | [Repo](https://github.com/leandervedoy/QuantumTest) | Testprosjekt; kobling til Growth/Shield ikke bekreftet |
| Rewards | Under Monetize | [Repo](https://github.com/leandervedoy/vedoy-rewards) | Planlagt integrasjon fra Monetize |
| Serverprosjekt | Knyttet til Server Manager | [Repo](https://github.com/leandervedoy/vedoystudio-server) | Repo finnes; aktiv driftskobling ikke verifisert |
| VeDo | Egen nettavis som skal bruke relevante Growth-tjenester | Se [VeDo-status](vedo.md) | Nytt repo er bestilt, opprettelse avventer GitHub-tilgang |
| Insights | Innholdsarbeidsflate i Growth og separat prosjekt | [Repo](https://github.com/leandervedoy/vedoy-insights) | Studio har lokal implementasjon i `app/insights/` og `app/studio/insights/`; automatisk synk med repoet er ikke bekreftet |
| Academy | Kompetansemodul i Growth | [Repo](https://github.com/leandervedoy/vedoy-academy) | Lokal Studio-modul; eget repo er ikke bevis på ekstern runtime-kobling |
| Phone / PBX | Tilknyttet kommunikasjonstjeneste | [Repo](https://github.com/leandervedoy/vedoy-phone) | Separat prosjekt; direkte kobling ikke verifisert her |
| Collective | Separat butikk/app som kan bruke Growth-tjenester | [Repo](https://github.com/leandervedoy/Vedoy-Collective-) | Lenket fra Rewards-siden; felles poengregnskap er ikke bekreftet aktivt |
| Assist | Separat tjeneste/prosjekt | [Repo](https://github.com/leandervedoy/Vedoy-Assist) | Ikke dokumentert som importert appkode i denne gjennomgangen |
| Deliver | Leveringsprosjekt | [Repo](https://github.com/leandervedoy/vedoy-deliver) | Eget repo finnes; repoets eksistens dokumenterer ikke en ferdig leveringskobling |
| Labely | Separat Shopify-app | [Repo](https://github.com/leandervedoy/Vedoy-Labely) | Growth-kobling ikke verifisert her |
| VedoyScript | Språk-/utviklerprosjekt | [Repo](https://github.com/leandervedoy/VedoyScript-) | Studio bygges med Next.js/TypeScript; ingen automatisk VedoyScript-runtime-kobling bekreftet |
| Separat Growth-prosjekt | Beslektet implementasjon, ikke hovedversjonen | [Repo](https://github.com/leandervedoy/vedoy-growth) | README peker på Vedoy-Studio som hovedversjon; ingen automatisk synk |

## Eksterne leverandører

Studio har kode for PostgreSQL, Supabase, Stripe, Vercel Registrar, Hetzner og KI-leverandører. Oppsett og aktiveringskrav står i [hoved-README](../README.md) og de tilhørende tekniske guidene. Disse er leverandører brukt av modulene, ikke nye toppnivåprodukter under Vedøy.

[Tilbake til Growth-oversikten](README.md).
