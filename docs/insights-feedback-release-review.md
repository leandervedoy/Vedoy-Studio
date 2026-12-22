# Vedøy Insights – kommentarer, likes og vedøy Coins

Denne endringen er et grunnlag for en **upublisert** pilot. Den aktiverer ingen kommentar, sporing, ekte saldo eller eID.

## Brukerflyt og vilkår (utkast)
Etter artikkelen: én emoji-reaksjon, fire korte spørsmål knyttet til artikkelen, og separate valg for privat tilbakemelding og offentlig kommentar. Ingen popup som krever respons. Brukeren kan lukke for nå, slå av på dette nettstedet og, med Vedøy ID, slå av på tvers av tilknyttede nettsteder. Aktivér igjen under Data og personvern. Ikke mål hvor langt folk har lest for å vise panelet.

Før skrivefeltet: «For å publisere en kommentar må du bekrefte identiteten én gang. Det gjelder også hvis du vil publisere uten navn.» BankID-verifisering er ikke et krav for registrering, lesing, emoji eller privat tilbakemelding. Publisering uten navn skjuler profilen for lesere, men er ikke anonymt overfor redaksjonen. Ikke be om ID-kopier i kommentarfeltet.

**Forslag til tydelige poengvilkår:** «Ved fem gyldige likes får du 10 Vedøy Coins én gang for kommentaren. En konto kan like samme kommentar én gang og kan ikke like sin egen. Flere likes gir ikke flere Coins. Belønningen står på kontoen som skrev kommentaren, også ved offentlig visning uten navn.» Før trafikk tillates, legg til håndtering av misbruk, hvordan bruker kan klage og avklaring av hvilke kontoer som kvalifiserer. Ikke lov kontantinnløsning. De ti Coins er ikke betaling for samtykke eller positivt innhold.

## Backend og gjenstående arbeid
- Den private SQL-modellen gir innsendte kommentarer status 'pending' og avviser posting med konto uten verifisert identitet. Aktiv like har unik nøkkel per konto/kommentar; egenlike, upubliserte kommentarer og gjentakelser avvises.
- Når terskelen nås skrives én køpost i samme transaksjon. En separat backend skal knytte Vedøy ID til riktig Rewards-bruker, sende en autorisert kreditering og markere levert først etter verifisert resultat. Rewards PR #3 gjør krediteringen idempotent. Ikke anta at Studio-kontoens tekst-ID er den samme som Rewards bruker-ID.
- Koble eID-partnerens verifiserte resultat til den beskyttede statusen. Bygg modereringsvisning og API for kun godkjente kommentarer; ikke eksponer intern bruker-ID. Tillat innhold uten offentlig navn og rapportering av misbruk. Shield skal håndheve tilgang, sletting og loggføring, ikke bare merkes på siden.
- Separat dataarbeid: private svar, reaksjoner, opt-out og eventuelle aggregerte rapporter. Ingen videresalg av rådata eller fritekst. Ingen valgfri sporing før gyldig formålsvalg. Separate rapportvalg, tilpasning og undersøkelse skal ikke kobles med poengbetingelsen.
- Før produksjon: Test med fiktive kontoer gjennom Studio, ID, moderering og Rewards-saldo. Bekreft samme kommentar parallelt, rett eier ved publisering uten navn, avslag uten BankID, en kreditering ved ny forsøksleveranse, sletting/innsyn, tilgang, og at gjest kan lese og gi privat tilbakemelding. Gjennomgå vilkår og tilgjengelighet. Oppdater Vedøy Insights med resultatet først når funksjonen faktisk virker.

Lokal verifikasjon: 8 tester besto, med fiktive data og midlertidig PostgreSQL. Dette er ikke en full test av kontoer, tjenestene eller BankID.
