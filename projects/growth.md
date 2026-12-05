# Growth – hovedprogramvaren

Growth er den samlede arbeidsflaten for virksomheten. Shield, Server Manager og Monetize er moduler under Growth og kan selv inneholde funksjoner og separate prosjekter.

## Hvor hovedversjonen ligger

- Hovedrepo: [Vedoy-Studio](https://github.com/leandervedoy/Vedoy-Studio).
- Arbeidsflate: `/studio`, med sider under `app/studio/`.
- Felles datalag: `lib/repository.ts`, med skjema og migrasjoner i `data/`.
- Det separate [vedoy-growth-repoet](https://github.com/leandervedoy/vedoy-growth) har en annen implementasjon. Dets README peker også på Vedoy-Studio som hovedversjon. Endringer der oppdaterer ikke automatisk Studio.

## Moduloversikt

| Område | Sider / kildekode i Studio | Rolle |
|---|---|---|
| Shield | `lib/vedoy-shield-headers.mjs`, `tools/vedoy-shield/`, `rust/vedoy-shield-core/` | Sikkerhetsfunksjoner og underprosjekter; se [Shield](shield.md) |
| Server Manager | `app/studio/domains/`, `app/studio/databases/`, `app/studio/monitoring/`, `app/api/cloud/` | Samler driftsområdet; se [Server Manager](server-manager.md) |
| Monetize | `app/monetize/`, `app/studio/advertize/`, `app/api/advertize/` | Annonser, engasjement, statistikk og belønninger; se [Monetize](monetize.md) |
| CRM og kunder | `app/studio/customers/`, `app/studio/requests/` | Kunder og henvendelser |
| Prosjekter og support | `app/studio/projects/`, `app/studio/support/` | Arbeid og oppfølging |
| Booking og kalender | `app/studio/booking/`, `packages/booking/`, `components/studio/vedoy-calendar.tsx` | Bestillinger og kalender; lokal workspace-pakke |
| Timer | `app/studio/hours/` | Timeregistrering |
| Organisasjon | `app/studio/companies/`, `app/studio/team/`, `app/studio/roles/` | Bedrifter, team og roller |
| People & Development / Academy | `app/studio/people/`, `app/studio/academy/` | Profiler, kompetanse og utvikling |
| Markedsføring | `app/studio/marketing/` | Markedsføringsarbeidsflate |
| Canvas | `app/studio/canvas/` | Bygger inn den separate Canvas-appen |
| Insights og redaksjon | `app/studio/insights/`, `app/studio/news/` | Innholdsadministrasjon; VeDo må avgrenses separat |
| Vedi | `app/studio/vedi/` | KI-arbeidsflate |
| API-er og e-post | `app/studio/apis/`, `app/studio/email/` | Egne arbeidsflater; ekstern levering avhenger av implementasjon og oppsett |
| Tjenester og priser | `app/studio/services/`, `app/studio/vedoy-manager/` | Tjenestekatalog og pris-/innholdsadministrasjon |
| Konto og innstillinger | `app/studio/account/`, `app/studio/settings/` | Bruker- og virksomhetsinnstillinger |

At en side finnes betyr ikke at alle funksjonene er lansert. De detaljerte statusene for eksterne koblinger finnes i [integrasjonsoversikten](integrations.md).

Dette er dokumentasjonsstruktur. Den flytter ikke Next.js-ruter, endrer tilgang eller slår sammen databaser.


## Oppgaver og arbeidsprosjekter

- Arbeidsflate: `/studio/tasks`, lagt inn i Growth-navigasjonen.
- Oppgaver og tagger ligger i de virksomhetssikrede tabellene `growth_work_projects`, `growth_tasks` og `growth_task_tags`.
- Hosting- og deployoversikten på `/studio/projects` beholdes som egen driftsflate.
- Ved databaseoppgradering kjøres `npm run db:migrate:tasks`.
