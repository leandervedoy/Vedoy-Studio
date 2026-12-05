---
title: "Shopify innfører nye sikkerhetskrav: Dette må apputviklere gjøre før 8. desember"
slug: "shopify-sikkerhetskrav-desember-2026"
status: "draft"
publication: "VeDo"
section: "Teknologi"
category: "Netthandel og sikkerhet"
author_name: "Eiolf-Leander Haugsnes Vedøy"
author_role: "Journalist"
created_date: "2026-12-04"
hero_image_status: "Må velges og lisenssjekkes før publisering"
style_module: "Vedoy Document CSS / vd-document"
code_language: "toml"
image_plan: "1 lisensiert foto av nettbutikkarbeid; 1 lisensiert utviklerfoto; egen datografikk med 8. desember og 1. januar"
publication_ready: false
summary: "Nye Shopify-regler kan stanse oppdateringer av berørte nettbutikkapper fra 8. desember. VeDo forklarer hvilke apper som omfattes, og hva utviklerne bør gjøre."
---

# Shopify innfører nye sikkerhetskrav: Dette må apputviklere gjøre før 8. desember

**Av Eiolf-Leander Haugsnes Vedøy, journalist i VeDo**  
*4. desember 2026*

Shopify skjerper kontrollen med apper som kjører kode i nettbutikker. Fra **8. desember 2026** må bestemte offentlige og tilpassede apper ha erklært hvilke eksterne servere de bruker. Hvis den nødvendige erklæringen mangler, vil Shopify avvise nye utrullinger. For enkelte apputviklere er det dermed bare få dager igjen til å gjøre nødvendige endringer.

Reglene kan høres omfattende ut, men de gjelder **ikke alle Shopify-butikker eller apper**. Det avgjørende er hvordan appen brukes og hvilke funksjoner den har.

> **Kort fortalt:** Dette er først og fremst et krav til apputviklere. Har du en nettbutikk med spesialtilpassede apper, bør du be leverandøren kontrollere om de er berørt.

## Hvorfor stiller Shopify nye krav?

En app som kjører skript eller annet innhold på en nettbutikk, kan kommunisere med eksterne servere. Shopify vil at slike forbindelser skal oppgis i appens konfigurasjon. Formålet er å gjøre det enklere å oppdage uønsket nettverkstrafikk og styrke beskyttelsen av nettbutikker og kunder.

Endringen ble kunngjort 19. november. Shopify bekreftet 3. desember at den første fristen er flyttet fra 1. til 8. desember.

## Hvilke apper gjelder det?

Kravet om nettverkserklæring gjelder offentlige apper og tilpassede apper installert i butikker utenfor utviklerens egen organisasjon, **dersom** de bruker minst én av følgende funksjoner:

- Temautvidelser, inkludert appblokker eller app-embeds
- Skripttagger på nettbutikken
- App-proxy
- Tilgangsrettigheten `write_themes`
- Webpiksler med rettigheten `write_open_pixels`

Apper som bare skriver innhold, for eksempel produkter eller metafelt, omfattes normalt ikke av dette spesifikke kravet. Det samme gjelder tilpassede apper som utelukkende installeres i butikker innenfor egen organisasjon. En checkout-utvidelse alene utløser heller ikke kravet.

## To viktige datoer

*Illustrasjonsforslag for VeDo: en enkel tidslinje laget med Vedoy Document CSS. Grafikken skal vise fristene nedenfor og fungere uten eksterne bildelisenser.*

**8. desember 2026:** Shopify vil avvise nye utrullinger for berørte apper uten påkrevd erklæring. For offentlige apper rammes også innsendinger til Shopify App Store. Eksisterende appversjoner kan fortsatt fungere.

**1. januar 2027:** Offentlige apper som fortsatt mangler erklæringen, kan bli fjernet fra App Store, og nye installasjoner blir blokkert. For tilpassede apper installert utenfor egen organisasjon kan manglende erklæring også blokkere nye installasjoner.

Dette er ikke det samme som at alle eksisterende nettbutikker slutter å fungere på nyttårsdagen. Shopify skiller mellom eksisterende installasjoner, nye installasjoner og nye utrullinger.

## Hva må utvikleren gjøre?

*Kodeeksempelet nedenfor skal vises med språkmerket «TOML», horisontal scrolling på mobil og kopieringsknapp via Vedoy Document CSS / Shiki når renderer-integrasjonen er klar.*

Berørte utviklere må oppdatere appens `shopify.app.toml` og oppgi eksterne servere i feltet `network_access.allowed_sources`.

Et eksempel:

```toml
[network_access]
allowed_sources = ["https://api.example.com"]
allowed_navigation_hosts = ["example.com"]
```

Domenene her er bare eksempler. Utvikleren må registrere de faktiske adressene som brukes av appens kode på nettbutikken. Hvis appen omfattes av kravet, men ikke kommuniserer med eksterne servere, skal `allowed_sources = []` deklareres.

Deretter bør konfigurasjonen testes i en utviklingsbutikk før en ny versjon publiseres med Shopify CLI.

## Hva bør en nettbutikkeier gjøre?

*Bildeforslag: foto av en nettbutikkeier som gjennomgår tjenester på datamaskin. Bruk bare et bilde med kontrollert kommersiell lisens og oppgitt fotograf.*

Nettbutikkeiere trenger normalt ikke endre kode selv. Men bedrifter som er avhengige av spesialutviklede apper, bør kontakte leverandøren og spørre om kravene er vurdert. Det er særlig relevant dersom appen legger inn funksjonalitet direkte på produktsider, i temaet eller på andre deler av nettbutikken.

Det kan også være lurt å dokumentere hvilke apper som er forretningskritiske, og hvem som har ansvar for oppdateringer. Ikke alle apper trenger tiltak, men det er bedre å undersøke det nå enn å oppdage blokkert utrulling ved neste oppdatering.

## Flere sikkerhetsendringer er på vei

Shopify har også varslet andre endringer. Nye tilpassede apper må fra 1. desember bruke utløpende offline-tilgangstokener. I tillegg er enkelte krav til IP-tillatelseslister og beskyttede kundedata aktuelle for ulike appkategorier.

Det er viktig å vurdere kravene hver for seg. En app kan være unntatt nettverkserklæring og likevel være omfattet av andre sikkerhetsregler.

**Kort oppsummert:** Utviklere av berørte Shopify-apper bør kontrollere `shopify.app.toml`, teste deklarerte serveradresser og publisere nødvendig oppdatering før 8. desember. Nettbutikkeiere bør avklare ansvaret med apputvikleren.

---

### Redaksjonell illustrasjonsplan

- **Hovedbilde:** Foto av arbeid med nettbutikk eller apputvikling; krediter fotograf og lagre URL, lisensstatus og alt-tekst før publisering.
- **Faktagrafikk:** Original tidslinje med datoene 8. desember 2026 og 1. januar 2027; bygges direkte i artikkelmalen med Vedoy Document CSS.
- **Kode:** TOML-blokken over; aldri kjør leserinnsendt kode i artikkelvisningen.
- **Mobil:** På smale skjermer må koden kunne rulles vannrett uten å skyve hele siden ut av skjermen.

### Kilder

1. Shopify Developer Changelog, 19. november 2026: [Network access declarations are now required for apps that run on the online store](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store).
2. Shopify Developer Blog, 3. desember 2026: [App security updates: New protections on the way](https://shopify.dev/changelog/blog/app-security-updates-new-protections-on-the-way).
3. Shopify Developer Documentation: [Declare your app's network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access).
4. Shopify Developer Documentation: [About app security](https://shopify.dev/docs/apps/build/security).

*Redaksjonell merknad: Artikkelen er klargjort som utkast for VeDo. Publiseringsstatus og bildelisens må bekreftes før offentlig visning.*
