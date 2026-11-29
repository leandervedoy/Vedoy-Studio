# Vedoy Insights – neste 50 utviklingssteg

Status: planlagt med mindre oppgaven kan verifiseres i en PR. Ingen oppgave regnes som ferdig kun fordi den er dokumentert. Prioriter publiseringskvalitet før integrasjoner og kommersiell funksjonalitet.

## P0 – Publisering og kvalitet

- [ ] 1. Byggetest og typekontroll
- [ ] 2. Verifiser alle myndighetskilder og lovdatoer
- [ ] 3. Test kategorifiltrering og søk
- [ ] 4. Test bokmerker og lokal lagring
- [ ] 5. Tilgjengelighet med tastatur og skjermleser
- [ ] 6. Mobil- og desktopvisning
- [ ] 7. Kontroller metadata og canonical
- [ ] 8. Kontroller eksisterende artikkellenker
- [ ] 9. Redaksjonell godkjenning før produksjon
- [ ] 10. Preview, produksjonskontroll og rollback

## P1 – Leseropplevelse

- [ ] 11. Egen temaside med introduksjon
- [ ] 12. Temaikon og beskrivelse
- [ ] 13. Flere samtidige temafiltre
- [ ] 14. Filtrer etter artikkeltype
- [ ] 15. Sortering etter relevans
- [ ] 16. Innholdsfortegnelse med ankerlenker
- [ ] 17. Lesefremdrift uten sporing
- [ ] 18. Delingslenker
- [ ] 19. RSS for alle artikler
- [ ] 20. RSS per hovedtema

## P1 – Redaksjon

- [ ] 21. Kildeobjekter med tittel og URL
- [ ] 22. Kildedato og sist kontrollert
- [ ] 23. Rettelseslogg
- [ ] 24. Versjonshistorikk
- [ ] 25. Forfatterprofiler
- [ ] 26. Redaksjonelle retningslinjer
- [ ] 27. Utkast og planlagt publisering
- [ ] 28. To-personers godkjenning ved høyrisikoartikler
- [ ] 29. Canvas-forfatterintegrasjon
- [ ] 30. Immutable publiseringssnapshot

## P2 – Growth-integrasjon

- [ ] 31. Tenant-isolert publikasjonsmodell
- [ ] 32. Organisasjonsbranding
- [ ] 33. Rollebasert redaksjonstilgang
- [ ] 34. Interne og offentlige kanaler
- [ ] 35. Ansatt- og investorsegmenter
- [ ] 36. Godkjenningsflyt
- [ ] 37. Konto-baserte temaabonnementer
- [ ] 38. Varslingspreferanser
- [ ] 39. Obligatoriske meldinger med særskilt tilgang
- [ ] 40. VeDo-distribusjon med eksplisitt godkjenning

## P2 – Drift og forretningsverdi

- [ ] 41. Dataminimerte analyser
- [ ] 42. Samtykkestyring
- [ ] 43. Eksport av egne artikler
- [ ] 44. Sletting og arkivering
- [ ] 45. Sikkerhets- og misbrukstester
- [ ] 46. Rate limits
- [ ] 47. Sitemap og feed-validering
- [ ] 48. Driftsalarmer og backup-test
- [ ] 49. Monetize med tydelig annonsemerking
- [ ] 50. Evaluering av leserverdi og prioritering

## Arkitektur
Studio publiserer egne offentlige artikler nå. Vedoy Insights skal senere kunne skilles ut som et eget produkt med Canvas som forfatterverktøy og Growth som organisasjons- og godkjenningslag. Ingen kundedata eller private publikasjoner skal legges i det offentlige statiske artikkelregisteret. Kontobaserte varsler krever opt-in, server-side tilgangskontroll og avmelding. Lovpåstander krever verifiserte primærkilder før publisering.
