# VeDo – nettavis og integrasjon med Growth

VeDo skal ha eget GitHub-repo. Ønsket reponavn er `leandervedoy/VeDo`; opprettelsen er ikke fullført fordi tilgjengelig GitHub-kobling ikke tilbyr repo-opprettelse og nettleseren krever innlogging. Dette dokumentet påstår ikke at repoet finnes eller at kode er flyttet.

## Forholdet til Growth

VeDo er nettavisen. Growth er hovedprogramvaren for administrasjon og felles tjenester. VeDo kan bruke redaksjonelle arbeidsflater, innlogging, Shield og Monetize gjennom dokumenterte grensesnitt etter at de respektive koblingene er implementert.

| Område | Verifisert i Studio | Betydning for VeDo |
|---|---|---|
| Android-nedlasting | `public/downloads/vedo-internal-v1.apk`, omtalt som VeDo nettavis i `components/growth-android-download.tsx` | En distribuert APK finnes; dette er ikke Android-kildekoden. |
| Nyheter | `app/news/`, `app/studio/news/`, `app/api/news/` | Koden beskriver Vedoy News og nyheter fra flere prosjekter. Hele dette området skal ikke automatisk omdøpes eller flyttes til VeDo. |
| Offentlig nyhets-API | `app/api/public/news/route.ts` | Tilbyr publiserte sammendrag med lenker til Studio-artikler og prosjekt-/emnefilter. Det er ikke et komplett VeDo CMS-API. |
| Insights | `app/insights/`, `app/studio/insights/` | Eget innholdsområde i Studio; skal ikke blandes sammen med hele VeDo uten en konkret avgrensning. |
| Innlogging | `app/api/auth/` | Eksisterende Studio-klient. En separat VeDo-app trenger sitt eget avklarte oppsett. |

## Ved opprettelse av VeDo-repoet

Repoets README skal beskrive nettavisens ansvar, hvilke Growth-tjenester den bruker og hvilke koblinger som gjenstår. Oppdater denne filen og integrasjonsoversikten med verifisert repo-lenke når repoet er opprettet.

En kodeutskilling må først avgrense avisens kildefiler, avhengigheter og data. Eksisterende `/news`-lenker, publiserte artikler og redaksjonell tilgang skal fortsatt fungere. Denne dokumentasjonsendringen kopierer ikke hele Studio til et nytt repo og hevder ikke at VeDo er en selvstendig kjørbar app allerede.

[Tilbake til Growth-oversikten](README.md).
