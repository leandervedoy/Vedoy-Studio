// Proposed pricing, not a live billing catalog. Values are NOK excluding VAT.
export const growthPlans = [
 {name:"Free", price:0, storage:"1 GB", audience:"Lær systemet og start gratis"},
 {name:"Growth", price:29, storage:"5 GB", audience:"Enkeltpersonforetak"},
 {name:"Plus", price:99, storage:"10 GB", audience:"Virksomheter i vekst"},
 {name:"Business", price:399, storage:"100 GB", audience:"Små og mellomstore bedrifter"},
 {name:"Enterprise", price:1499, storage:"500 GB", audience:"Større virksomheter · fra-pris"}
] as const;
export const growthModules = [
 {name:"Infinite Canvas",price:0,detail:"Dokumentasjon"},
 {name:"Sign Pro",price:60,detail:"Avtaleadministrasjon"},
 {name:"Economy Pro",price:99,detail:"Økonomi"},
 {name:"People Pro",price:99,detail:"HR"},
 {name:"Booking Pro",price:99,detail:"Reservasjoner"},
 {name:"Lager Pro",price:149,detail:"Lager og logistikk"},
 {name:"HMS Pro",price:149,detail:"Kvalitet"},
 {name:"Produksjon",price:499,detail:"MRP · fra-pris"}
] as const;
// Free opt-in software extension; never a switch for mandatory baseline security.
export const growthExtensions = [
 {id:"shield",name:"Vedøy Shield",price:0,detail:"Sikkerhet og beskyttelse",description:"Tilgjengelige Shield-verktøy uten ekstra abonnementspris. Grunnleggende sikkerhet er alltid inkludert."}
] as const;
// Managed services are individual requests for a written quote, not live checkout items.
export const growthManagedExtensions = [
 {id:"website",name:"Nettside og drift",description:"Vi hjelper deg med oppstart, publisering, oppdateringer, små avtalte endringer og teknisk vedlikehold. Du godkjenner innhold og større endringer."},
 {id:"seo",name:"Synlighet på Google (SEO)",description:"Vi undersøker hvordan kunder finner deg, gjennomgår søkeord, sidetitler, innhold og tekniske feil, og foreslår eller gjennomfører avtalte forbedringer. Ingen garanti for rangering."},
 {id:"analytics",name:"Statistikk og månedsrapport",description:"En forståelig rapport om besøk, trafikkilder, henvendelser og eventuelt salg. Vi forklarer hva tallene betyr, hva som har endret seg og hva du bør gjøre neste måned. Måling krever avtalte datatilkoblinger og eventuelt samtykke."},
 {id:"support",name:"Kundeservice",description:"Vi kan håndtere e-post og vanlige spørsmål, følge opp bestillinger og returer etter dine rutiner, og sende saker videre når du må godkjenne noe. Avtalen avgrenser hvilke virksomheter, merker og kanaler som dekkes, samt antall saker eller arbeidstimer, åpningstid og responstid. Ekstra arbeid krever godkjenning."},
 {id:"store",name:"Nettbutikk og merch",description:"Vi hjelper med produktoppføringer, nettbutikkdrift, ordre, kampanjer og avtalte returer. Kolleksjoner og produksjon kan avtales med Vedøy Collective. Produksjon, frakt og plattformgebyrer prises separat."},
 {id:"booking",name:"Booking og samarbeid",description:"Vi hjelper deg med forespørsler, kalender, avtaler og oppfølging for foredrag, opptredener og samarbeid. Du godkjenner honorar, datoer og bindende avtaler."},
 {id:"marketing",name:"Markedsføring og innhold",description:"Vi lager en enkel kampanjeplan og innholdsforslag, og gjennomfører avtalte tiltak etter godkjenning. Annonsebudsjett, produksjon og større kampanjer avtales separat."},
 {id:"security",name:"Personlig sikkerhetsoppfølging",description:"Vedøy Shield er gratis som programvaretillegg. Hvis du ønsker menneskelig hjelp, kan vi avtale gjennomgang av risiko, sikkerhetsinnstillinger, oppdateringer og oppfølging av avvik. Ingen garanti mot angrep eller automatisk døgnberedskap."}
] as const;
export const growthManagedGoals = [
 {id:"new",name:"Jeg trenger en nettside",description:"Fra idé til en nettside som passer virksomheten din."},
 {id:"existing",name:"Jeg har en nettside",description:"Få hjelp med drift, synlighet og forbedringer."},
 {id:"sell",name:"Jeg vil selge eller ta imot bookinger",description:"Nettbutikk, merch, foredrag eller andre bestillinger."},
 {id:"unsure",name:"Jeg vet ikke hva jeg trenger",description:"Fortell oss hva du ønsker å oppnå. Vi finner en løsning sammen."}
] as const;
export const managedScopes = [
 {id:"single",name:"Én virksomhet / enkeltpersonforetak"},
 {id:"group",name:"Flere virksomheter, merker eller konsern"},
 {id:"unsure",name:"Usikker – hjelp meg å avklare"}
] as const;
export const managedVolumes = [
 {id:"low",name:"0–25 henvendelser per måned"},
 {id:"medium",name:"26–100 henvendelser per måned"},
 {id:"high",name:"Over 100 henvendelser per måned"},
 {id:"unsure",name:"Vet ikke ennå"}
] as const;
export const usageRows = [
 ["SMS / stk.","1,50 kr","1,25 kr","1 kr","1 kr","1 kr"],
 ["BankID / signatur","35 kr","32 kr","29 kr","29 kr","29 kr"],
 ["Standard kontraktmal","5 kr","✓","✓","✓","✓"],
 ["Formelt betalingsvarsel (PDF)","20 kr","✓","✓","✓","✓"],
 ["Egen logo (engangskjøp)","5 kr","✓","✓","✓","✓"],
 ["Premium-tema (engangskjøp)","0,50 kr","✓","✓","✓","✓"],
 ["Ekstern booking / gjennomført","1 kr","1 kr","1 kr","1 kr","Etter avtale"],
 ["Ekstra KI-forbruk","Ordinær pris","10 % rabatt","20 % rabatt","20 % rabatt","Etter avtale"],
 ["Ekstra lagring / 10 GB / mnd.","19 kr","19 kr","19 kr","19 kr","Etter avtale"],
 ["Ekstra lagring / 100 GB / mnd.","99 kr","99 kr","99 kr","99 kr","Etter avtale"],
 ["Marketplace / salg","5 %","5 %","5 %","5 %","Etter avtale"],
 ["Vedoy Pay / transaksjon","Fra 0,3 % + leverandørgebyr","Fra 0,3 % + leverandørgebyr","Fra 0,3 % + leverandørgebyr","Fra 0,3 % + leverandørgebyr","Etter avtale"]
] as const;
