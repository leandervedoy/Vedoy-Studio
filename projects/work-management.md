# Prosjekter og oppgaver i Growth

Growths arbeidsflyt samler interne prosjekter, oppgaver og innsendte kundebehov under `/studio/work`. Hostingprosjekter for deploy, domener og trafikk fortsetter å ligge under `/studio/projects`.

## Flyt

- Teamet kan lage prosjekter og knytte relaterte oppgaver til dem.
- Oppgaver har avdeling, intern synlighet, ansvarlig, frist, prioritet, forventet verdi og tidsestimat.
- Forsiden foreslår en neste oppgave basert på estimert verdi per time, prioritet og nærliggende frist. Verdiene er teamets egne estimater, ikke lovet inntekt.
- Hvert nytt prosjekt får en egen kundeportal-lenke. Kunden kan beskrive et behov uten Growth-innlogging; forespørselen blir liggende til en administrator har vurdert den.
- Godkjenning oppretter en intern oppgave i samme transaksjon og knytter den til prosjektet.
- Oppgaver kan vises for hele virksomheten eller bare en avdeling. Serveren begrenser henting og statusendring til egen virksomhet, relevante avdelinger eller tildelt bruker.

## Database

Bruk `DATABASE_URL` for den samme PostgreSQL-databasen som Growth. Kjør migreringen før første deploy av funksjonen:

```bash
node scripts/migrate-growth-work.mjs
```

Migreringen er tilleggsskjema; den endrer ikke eksisterende CRM-, hosting-, booking-, support- eller prosjektdata.
