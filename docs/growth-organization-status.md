# Organisasjon i Vedøy Growth — status og videre arbeid

Status kontrollert 29. november 2026. Dette dokumentet oppsummerer arbeidet i [PR #49](https://github.com/leandervedoy/Vedoy-Studio/pull/49) og idéene fra den tilhørende samtalen.

## Publiseringsstatus

Ved kontrollen var PR #49 åpen og ikke flettet. Hovedgrenen var `2b08fbc470440db758bfe356533b9b64e249fa2f`; organisasjonsendringene lå på `c4505baa82cb9d0205b0031dfc73bd56375fdd15`. Vercel rapporterte et vellykket forhåndsvisningsbygg for denne versjonen. Dette er ikke en bekreftelse på produksjonsutrulling, manuell brukertesting eller fungerende planlagte tjenester.

Kundeartikkelen «Dette bygger vi: Organisasjon i Vedøy Growth» legges til i den eksisterende Insights-katalogen sammen med denne statusoversikten. Den beskriver endringen som under utvikling. Artikkelteksten finnes også i [organisasjon-i-growth-artikkel.md](organisasjon-i-growth-artikkel.md).

## Dette er bygget i endringsforslaget

- En samlet inngang «Organisasjon» i Growth og en egen oversikt.
- Fire grupper: Mennesker og struktur, Verdier og styring, Sikkerhet med Vedøy Shield og Identitet og maler.
- Søk i oppføringenes navn, beskrivelse, søkeord og kategori, kategorifiltre, treffantall og nullstilling.
- Snarveier til eksisterende organisasjonsprofil, team, roller, medarbeiderutvikling, Academy og innstillinger.
- Snarveier i menysøket og aktive navigasjonsmarkeringer for undersidene.
- Statusmerking med «Planlagt», «Begrenset» og «Lokalt».
- Mobiltilpassede CSS-regler og synlig tastaturfokus. Manuell kontroll av mobilvisning og tastaturbruk gjenstår.
- Dokumentert produktretning for Shield i [growth-shield-policy.md](growth-shield-policy.md).

Dette gjenbruker eksisterende moduler. Det oppretter ikke ny databaselagring eller endrer tillatelser.

## Det vi har diskutert som gjenstår

| Område | Status i denne endringen | Neste konkrete behov |
| --- | --- | --- |
| Etikk, bærekraft og kommaseparerte emneord | Planlagt oppføring og dokumentert retning | Skjema med emneord og skrevet policy, varig organisasjonslagring, versjoner og ansvarlig person |
| Egne arbeidsstandarder | Ikke implementert som standardmotor | Opprette og bruke rutiner for kode, prosjektstruktur, sortering, backup, avtalt footer-credit, artikler og kundesvar |
| Lovpålagte krav, personvern og tilgjengelighet | Planlagt | Kvalitetssikrede kilder, jurisdiksjon, virkningsdato, relevansvurdering, oppdateringer og dokumentasjon |
| Beskyttelse av sentrale kravtekster | Dokumentert design | Autorisasjon på server, kontrollert versjonering, signaturkontroll og revisjonsspor; lokale vurderinger adskilt fra kildetekst |
| Roller fra prosjektoversikten | Ikke implementert | Tildeling per prosjekt og kontroll i de relevante API-ene |
| Eksisterende egendefinerte roller | Rolleadministrasjonen gjenbrukes | Koble eldre moduler til tillatelsessystemet og kontrollere at rettighetene faktisk håndheves |
| Felles merkevare og malbibliotek | Planlagt; dagens utseendevalg lagres lokalt i nettleseren | Delt lagring av logo, farger, typografi, dokument- og prosjektmaler |
| Tillitsvalgte, verneombud og ansattgoder | Ikke bygget i PR-en | Kontaktroller, tilgjengelig informasjon og redigerbar oversikt over faktiske tilbud |
| Avvik og fortrolig varsling | Planlagt område, ingen ny saksflyt | Ansvar, frister og historikk; fortrolige varslingssaker med særskilt tilgang |
| Shield inkludert i Growth | Produktbeslutning, ikke aktivert gjennom oversikten | Definere, implementere og verifisere hva grunnnivået faktisk inneholder |
| Shield-abonnement per prosjekt | Planlagt, ingen betaling eller aktivering | Verifiserte tjenester, prosjektavgrensning, rettigheter, driftsrutiner og fakturering før salg |
| Kunnskapsassistent som bruker organisasjonens standarder | Ikke integrert eller verifisert i denne PR-en | Tilgangsstyrt lesing av vedtatte standarder med kilde og versjon |

### To begrensninger som må beskrives presist

Standardvalgene for automatisk SSL, daglig backup og Vedi på innstillingssiden er fortsatt avkrysningsbokser uten varig lagring eller kobling til tjenesteaktivering. De må ikke omtales som fungerende aktiveringskontroller.

Dagens rolleeditor og API har organisasjonsroller og eierkontroll, men grensesnittet opplyser at eldre moduler fortsatt må kobles til tillatelsessystemet. En tildelt egendefinert rolle betyr derfor ikke at den allerede håndheves i hele Growth.

## Øvrige retninger fra samtalen

Disse punktene er ikke levert av PR #49. Andre Vedøy-prosjekter er ikke gjennomgått her, så tabellen er ikke en fullstendig status for hele økosystemet.

| Tema | Retning fra samtalen |
| --- | --- |
| Infinite Canvas | Regnearkvisning og mulighet til å lage egne økonomioversikter; dokumentert regnskaps- og lønnsfunksjonalitet må avklares separat |
| Canvas og Growth | En synlig Growth-inngang og handlinger som «Send til Growth»; abonnementsstyring er ikke bygget her |
| Prøveperiode | En 14-dagers prøveperiode som kan vises fra flere apper; opprettelse, vilkår og avslutning må avklares og implementeres |
| Bruksdata og henvisninger | Måle overgangen fra Canvas til Growth og vurdere intern aggregert statistikk; formål, datagrunnlag og tilgang må konkretiseres før implementasjon |
| Datadeling | Retningen er at Infinite Canvas ikke skal selge data. Valgfri deling og eventuelle rabatter var diskutert, ikke en ferdig ordning |
| Monetize og Vedøy Coins | Frivillige undersøkelser med belønninger ble diskutert |
| Bruk av Coins | Stock Media, annonser i Vedøy Advertize og avslag på profilklær; innløsning, verdi og vilkår må avklares |
| Regnskap og lønn | Automatisering og fremtidige samarbeid med regnskapsbedrifter er egne utviklingsspor |

## Foreslått neste arbeidsøkt

1. Bygg en liten fungerende standardflyt: opprett, lagre, finn og oppdater én organisasjonsstandard med ansvarlig person og historikk.
2. Fullfør tilgangskontrollen for denne flyten og for prosjektroller før sensitive opplysninger legges inn.
3. Koble på delte maler, merkevare og relevante ansattfunksjoner trinnvis.
4. Aktiver Shield-funksjoner og eventuelle betalte prosjektvalg først når faktisk leveranse, kostnader og drift er verifisert.

Prioriteringen er et forslag, ikke en ny forpliktende leveranseplan.

## Verifisering og kildegrunnlag

- [PR #49 og endringslisten](https://github.com/leandervedoy/Vedoy-Studio/pull/49)
- [Organisasjonsoversikten ved kontrollen](https://github.com/leandervedoy/Vedoy-Studio/blob/c4505baa82cb9d0205b0031dfc73bd56375fdd15/components/studio/organization-directory.tsx)
- [Eksisterende standardvalg](https://github.com/leandervedoy/Vedoy-Studio/blob/c4505baa82cb9d0205b0031dfc73bd56375fdd15/app/studio/settings/page.tsx)
- [Rolleeditor](https://github.com/leandervedoy/Vedoy-Studio/blob/c4505baa82cb9d0205b0031dfc73bd56375fdd15/components/studio/role-editor.tsx)
- [Rolle-API](https://github.com/leandervedoy/Vedoy-Studio/blob/c4505baa82cb9d0205b0031dfc73bd56375fdd15/app/api/vedoy-manager/roles/route.ts)
- [Produktbeslutning for Shield](https://github.com/leandervedoy/Vedoy-Studio/blob/c4505baa82cb9d0205b0031dfc73bd56375fdd15/docs/growth-shield-policy.md)

Kundeartikkelen er kontrollert mot disse begrensningene. Innholdsendringen introduserer ikke ny funksjonalitet i modulene.
