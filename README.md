# Vedøy Studio / Growth

**Growth er hovedprogramvaren**, og Vedoy-Studio er repoet for hovedversjonen av Growth på `/studio` og Vedøy Studio-nettstedet.

Growth inneholder blant annet **Shield**, **Server Manager** og **Monetize**, med egne funksjoner og underprosjekter. CRM, prosjekter, booking, organisasjon, People & Development, Academy og innholdsarbeidsflater er også deler av Growth. Studio bruker dessuten separate Vedøy-tjenester gjennom API-er, innbygging og innlogging.

**[Se hele prosjektstrukturen og integrasjonene i `projects/`](projects/README.md).** Der beskrives hvilke repoer som brukes, hvordan de kobles sammen, hva som fortsatt ligger lokalt, og hva som er planlagt. VeDo er dokumentert som et eget nettavisprosjekt; repo-opprettelsen avventer GitHub-tilgang.

Denne oversikten erstatter den flate prosjektlisten. De tekniske oppsettsinstruksjonene nedenfor gjelder fortsatt.

## 1. Start prosjektet

**Windows PowerShell**

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

**macOS / Linux**

```bash
npm install
cp .env.example .env.local
npm run dev
```

Åpne `http://localhost:3000`.

Innlogging skjer gjennom den felles Vedøy Login-tjenesten. Studio bruker en egen
OAuth-klient og tilgangsliste selv om identiteten deles med andre Vedøy-prosjekter.

## 2. Bygg og test

```bash
npm run check:project
npm run typecheck
npm run build
npm start
```

## 3. Data

Uten `DATABASE_URL` bruker appen et minnelager på serveren. Det er fint for design, demo og lokal utvikling, men data nullstilles ved omstart.

For varig data:

1. Opprett PostgreSQL hos for eksempel Neon, Railway eller Prisma Postgres.
2. Legg adressen i `.env.local`:

```env
DATABASE_URL=postgresql://...
```

3. Kjør:

```bash
npm run db:setup
```

Datamodellen ligger i `data/schema.sql`.

### Redigerbar tjenestekatalog

Markedsføringssiden leser tjenester fra tabellen `studio_services`. Ved oppgradering av en eksisterende installasjon kjøres:

```bash
npm run db:migrate:services
```

Kommandoen oppretter tabellen, aktiverer RLS, fjerner direkte klienttilgang og importerer standardtjenestene uten å overskrive senere endringer. Eier og administrator kan bruke `/studio/services` til å opprette, redigere, sortere, publisere eller slette tjenester. API-rutene krever en signert Studio-økt og samme origin. Dersom databasen eller tabellen mangler, vises den innebygde katalogen som en skrivebeskyttet reserve.

Vedøy Notes krever PostgreSQL for varig lagring. Ved oppgradering av en eksisterende installasjon kjøres:

```bash
npm run db:migrate:notes-workspace
npm run db:migrate:notes-advanced
```

## 4. Vedi AI

Vedi bruker trygg demomodus uten nøkkel. For ekte KI-svar legger du inn:

```env
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-5-mini
```

Nøkkelen brukes bare på serveren via `/api/ai` og skal aldri ha prefikset `NEXT_PUBLIC_`.

## 5. Booking

Den gjenbrukbare pakken ligger i:

```text
packages/booking
```

Appen importerer den som:

```tsx
import { BookingCalendar } from "@vedoy/booking";
import "@vedoy/booking/styles.css";
```

Den offentlige bookingdemoen bruker et API-adapter mot `/api/bookings`. Adminsiden har bestillingskalender, kundevisning, åpningstider og tjeneste-/planredigering.

## 6. Vedøy Canvas

Canvas åpnes under `/studio/canvas` og bygges inn fra
`https://vedoy-canvas.vercel.app/`. Den gamle ruten `/studio/notes` videresender
til Canvas for å bevare eksisterende bokmerker.

### Eldre Studio-notater

Eksisterende Studio-notater og API-ruter beholdes foreløpig, slik at lagrede data,
historikk, vedlegg og delingslenker ikke slettes under overgangen til Canvas.

Delingslenker er tilfeldige, skrivebeskyttede og kan deaktiveres av administrator. Delte sider har `noindex`, men alle med lenken kan lese innholdet. Nettleseren beholder dessuten en lokal kladd ved nettbrudd; den erstatter ikke full offline-synk mellom enheter.

## 7. Deploy til Vercel

1. Push hele mappen til GitHub.
2. Importer repoet i Vercel med rotmappe satt til prosjektroten.
3. Legg inn miljøvariabler fra `.env.example`.
4. Koble PostgreSQL og kjør `npm run db:setup` mot databasen.
5. Sett `NEXT_PUBLIC_DEMO_MODE=false` før ekte kundedrift.

## 8. Hosting, domene og betaling

Den offentlige siden `/tjenester/hosting-og-domene` har en servervalidert konfigurator for 1–5 servere, RAM, lagring, region, backup og domene. Betalingen opprettes på serveren og sendes til Stripe Checkout. Pris kan ikke endres fra nettleseren.

### Stripe

Vercel Marketplace-ressursen kan brukes i testmodus med `STRIPE_SECRET_KEY`. For produksjon må Stripe-ressursen være koblet til riktig Stripe-konto og webhooken må peke til:

```text
https://vedoy-studio.vercel.app/api/stripe/webhook
```

Legg signeringsnøkkelen i `STRIPE_WEBHOOK_SECRET`. Webhooken lytter til `checkout.session.completed` og `checkout.session.async_payment_succeeded`. Sett `STRIPE_AUTOMATIC_TAX=true` først når Stripe Tax har en gyldig hovedkontoradresse; ellers behold `false`.

### Domener

Live søk og kjøp bruker Vercel Registrar API. Opprett en Vercel Access Token med nødvendig domenetilgang og legg den i:

```env
VERCEL_REGISTRAR_TOKEN=...
VERCEL_REGISTRAR_TEAM_ID=team_...
DOMAIN_USD_NOK_RATE=12
```

Uten token er «Kjøp nytt domene» bevisst deaktivert. Eksisterende domene kan fortsatt velges.

### Automatisk serverklargjøring

Betalte ordre kan opprette Hetzner Cloud-servere og lagringsvolumer automatisk:

```env
HETZNER_API_TOKEN=...
HETZNER_SSH_KEY_NAMES=vedoy-production
HETZNER_IMAGE=ubuntu-24.04
```

Uten disse variablene registreres betalingen og ordrekonfigurasjonen hos Stripe, mens klargjøringen må gjøres manuelt. Ikke aktiver live betaling før minst én av disse leveringsrutinene er operativ og testet.

## Hva er reelt og hva er prototype?

### Fungerer i prosjektet

- Full markedsføringsside og responsivt Studio-dashboard
- Innlogging med signert, HTTP-only cookie
- Prosjekt-API med opprettelse
- Booking-API med konfliktkontroll
- Seks klikkbare tjenestesider med egne leveranser, prosess og neste steg
- Hostingkonfigurator med servervalidert pris
- Stripe Checkout for abonnement, etablering og eventuell domeneregistrering
- Live Vercel Registrar-adapter for søk, pris og kjøp når token er konfigurert
- Hetzner Cloud-adapter med idempotent server- og volumoppretting når token og SSH-nøkler er konfigurert
- Supporthenvendelser
- API-nøkler med hash ved databasebruk
- PostgreSQL-adapter og minnebasert demo
- Vedi med OpenAI Responses API eller smart demomodus
- Lokal `@vedoy/booking`-pakke

### Krever aktivering før ekte salg

- Stripe-ressursen må kobles til en live Stripe-konto, og produksjonswebhook må ha signeringsnøkkel
- Domenekjøp krever `VERCEL_REGISTRAR_TOKEN`
- Automatisk serverlevering krever Hetzner-token og minst én SSH-nøkkel; ellers brukes dokumentert manuell levering
- Automatisk Vercel/Cloudflare-deploy
- E-postsending og postbokser
- Vipps-betaling
- SMS-varsler
- Google/Outlook-kalendersynk
- Full multi-tenant autentisering, roller og fakturering
- Dra-og-slipp-nettsidebygger

## Intern AI-sidebygger

`/studio/builder` (videresendt til `/admin/builder`) er en administratorkun arbeidsflate for Vedøy Studio. Den
lagrer sidetittel, URL, synlighet og visuelle blokker i PostgreSQL. Du kan
opprette Hero-, funksjons-, pris- og kontaktseksjoner manuelt eller be
Co-Pilot om å bygge og redigere dem. Høyre side viser alltid utkastet med din
innloggede forhåndsvisning; en side blir først offentlig når du velger
«Publiser side» eller gir AI-en eksplisitt tillatelse til å publisere.

Før første bruk må tabellene kjøres mot den samme `DATABASE_URL` som Studio:

```powershell
npm.cmd run db:migrate:page-builder
```

Legg også inn én av disse servervariablene lokalt og i Vercel. API-nøkler skal
aldri få `NEXT_PUBLIC_`-prefiks:

```env
AI_PAGE_BUILDER_PROVIDER=openai
AI_PAGE_BUILDER_MODEL=gpt-5-mini
OPENAI_API_KEY=...

# Alternativt
AI_PAGE_BUILDER_PROVIDER=anthropic
AI_PAGE_BUILDER_MODEL=claude-sonnet-4-5
ANTHROPIC_API_KEY=...
```

Uten database eller modellnøkkel er siden med vilje ikke publiserbar. Dette
hindrer at utkast eller uautoriserte AI-endringer blir synlige for kunder.

### Kostnadskontroll

Sidebyggeren reserverer hvert AI-kall atomisk i `studio_ai_usage`. Standard er
10 kall per organisasjon per døgn og maksimalt 1200 genererte tokens per kall.
Sett lavere grenser i Vercel hvis du vil være ekstra forsiktig:

```env
AI_PAGE_BUILDER_DAILY_REQUEST_LIMIT=10
AI_PAGE_BUILDER_MAX_OUTPUT_TOKENS=1200
```

Dette er en hard bruksgrense, ikke en garanti for en bestemt kronepris, siden
leverandørpriser kan endres. Ingen automatiske retries brukes.

## Produksjonssjekkliste

- Bytt enkel admininnlogging med Auth.js, Clerk eller annen identitetsleverandør.
- Bruk sterk `SESSION_SECRET` og separate produksjonsnøkler.
- Legg alle leverandørhandlinger på serveren og valider tilgang per organisasjon.
- Gjennomfør tilgjengelighets-, sikkerhets- og personverntest.
- Få bestillingsvilkår, personvernerklæring og databehandleroppsett kvalitetssikret for virksomhetens faktiske drift.
- Kvalitetssikre priser og kostnader før de vises som ekte tilbud.

## Teknisk retning

Prosjektet bruker Next.js App Router og Route Handlers. PostgreSQL-laget er bevisst tynt, slik at det senere kan byttes til Prisma, Drizzle eller en egen Vedøy Database-adapter uten å bygge om UI-et.

## Vedøy AI

### Abonnement og lansering

`/api/vedoy-ai/billing` henter pris fra Stripe på serveren, oppretter Checkout og åpner kundeportalen for aktive abonnenter. Sett `AI_STRIPE_PRICE_ID` til en aktiv gjentakende live-pris og `AI_PUBLIC_URL` til korrekt HTTPS-domene. Betaling aktiveres bare når live Stripe og `OPENAI_API_KEY` er konfigurert. AI-tilgang kontrolleres mot aktuell Stripe-status ved hvert kall; ingen tilgang tildeles fra retur-URL eller usignerte webhooks. Kundeportalen må være konfigurert med oppsigelse og fakturaer i Stripe. Avklar pris, MVA og vilkår før betalingsknappen aktiveres.

Brukeren kan eksportere egne appdata som JSON under Innstillinger. Ved kontosletting på det delte Neon-prosjektet må andre Vedøy-apper tas med i vurderingen; appen sletter derfor bare egne assistenter og samtaler. Logger inkluderer ikke samtaletekst eller tokens.

Lanseringskontroll: test e-post/OAuth callback, opprett/rediger/slett med to testbrukere, Stripe testbetaling/oppsigelse, reelt AI-svar, mobil og eksport. Build og 401-sjekker alene verifiserer ikke disse flytene.

Vedøy AI ligger på `/ai` og bruker det felles Neon-prosjektet «Vedoy», med egne `vedoy_ai_*`-tabeller. Hver bruker kan opprette, redigere og slette egne assistenter, favorittmerke eller skjule assistenter, lagre samtaler og velge norsk eller engelsk. Vedøy sine systemassistenter er felles og kan skjules individuelt uten å bli slettet for andre.

Lokal oppstart:

```powershell
npm.cmd install
npm.cmd run dev
```

Åpne `http://localhost:3000/ai`. Følgende variabler må finnes i `.env.local` og i Vercel:

```env
NEXT_PUBLIC_AI_NEON_DATA_API_URL=https://<your-neon-data-api-host>
NEXT_PUBLIC_AI_NEON_PUBLISHABLE_KEY=neon_publishable_...
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-5-mini
```

Innlogging med e-postlenke fungerer gjennom Neon Auth. For «Logg inn med Vedøy», opprett en Custom OIDC-provider i Neon med identifikatoren `custom:vedoy`, bruk Vedøy Login sin issuer/client-konfigurasjon, og legg Neon sin callback-URL inn som tillatt redirect hos Vedøy Login. Legg både lokal `/ai` og produksjonsadressen til i Neon Auth sine Redirect URLs.

Databaseskjemaet finnes i `neon/migrations/20260910205231_vedoy_ai_workspace.sql`. RLS begrenser alle private rader til innlogget bruker. AI-kallet går via serveren, og en databasefunksjon reserverer maksimalt 50 meldinger per bruker per dag. OpenAI-nøkkelen skal aldri ha `NEXT_PUBLIC_`-prefiks.

## Vedoy Monetize

Monetize is the commercial product family. Current implementation lives in Studio pending extraction to separate repositories. Product modules are directories, not permanent Git branches.

| Product | Responsibility | Status |
|---|---|---|
| Advertize | House campaigns, registered placements, delivery and aggregate metrics | MVP; not billable |
| Engage | Sponsored videos, quizzes, surveys, games and approved actions | Landing page only |
| Statistics | Aggregate analytics and voluntary contributions | Existing MVP |
| Rewards | Authoritative Coins and Tickets ledger, cashback integration | Separate service; integration pending |
| Affiliate | Referrals, commissions and verified conversions | Planned |
| Publisher / Campaigns | Site onboarding, campaign budgets and publisher statements | Planned |

### Current code map

- `app/monetize/`: public product pages.
- `app/studio/advertize/`: owner-only campaign builder, preview, embed code, site and placement switches.
- `app/api/advertize/config/`: owner-only configuration reads and same-origin writes.
- `app/api/advertize/manage/`: house campaign creation and lifecycle.
- `app/api/advertize/frame/`: sandboxed HTML delivery for active campaigns on enabled sites and placements.
- `lib/advertize.ts`: delivery, signed clicks, escaping and domain restrictions.
- `docs/advertize-mvp.md`: deployment requirements and limitations.

### Integration

Copy the generated iframe from /studio/advertize for a registered placement. The embedding origin must be allowlisted. Site and placement switches persist to existing Supabase tables. No new migration is required for these switches. Existing site registration remains a manual database operation. No arbitrary third-party scripts are accepted.

### Production gates

Run typecheck, build and authenticated integration tests against an isolated database. Verify disabled sites and slots do not deliver ads; verify unauthorized writes fail and approved origins alone can embed. Payments, external networks, billable impressions, revenue sharing, SDK packages and reward issuance are not implemented by this change. Do not activate financial rewards until funding, verification, legal and provider requirements are satisfied. Coins cannot be wagered; Tickets cannot be bought or exchanged for Coins.

### Advertize integration SDK

- `public/advertize/sdk.js`: browser SDK v1 for explicit `data-vedoy-ad` placements, including dynamically inserted elements.
- `app/monetize/advertize/integrasjon/`: public installation guide and HTML/iframe/JSX code generator.
- `app/monetize/advertize/priser/`: illustrative publisher payouts, not live rates.

The SDK uses the existing sandboxed iframe and allowlisted origins. It does not automatically inject placements, verify domains, establish consent, or count billable impressions. WordPress and Shopify instructions use embeds, not dedicated plugins. React integration uses JSX, not a published npm package. VedoyScript adapter remains planned. Test on an isolated deployment before release.


## Oppgaver og arbeidsprosjekter

Growth har en egen arbeidsflate på `/studio/tasks` for interne arbeidsprosjekter og oppgaver. Denne er adskilt fra hostingprosjektlisten på `/studio/projects`. På en eksisterende database kjører du `npm run db:migrate:tasks`; nye databaser får tabellene fra `data/schema.sql`. Oppgavemodulen bruker virksomhetens serverbaserte datalag og RLS, og egendefinerte oppgavetagger kan gjenbrukes.
