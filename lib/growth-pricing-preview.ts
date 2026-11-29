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
