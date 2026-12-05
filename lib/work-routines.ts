export type RoutineStep = {
  title: string;
  tag: string;
  department: string;
  details: string;
  hours: number;
  priority: "normal" | "high";
};

function step(title: string, tag: string, department: string, details: string, hours: number, priority: RoutineStep["priority"] = "normal"): RoutineStep {
  return { title, tag, department, details, hours, priority };
}

export const routines = [
  { id: "store-launch", sector: "Nettbutikk", title: "Lansere et produkt", steps: [
    step("Kalkuler utsalgspris", "Priser", "Økonomi", "Beregn innkjøp, frakt, betalingsgebyr og forventet dekningsbidrag.", 0.5, "high"),
    step("Opprett produkt og varianter", "Produkter", "Butikk", "Registrer størrelser, bilder, lagerbeholdning og leveringsinformasjon.", 1),
    step("Optimaliser produktsiden for søk", "SEO", "Markedsføring", "Velg søkeord og skriv sidetittel, metabeskrivelse og bildetekster.", 0.5),
    step("Publiser lanseringsinnhold", "Innhold", "Markedsføring", "Planlegg publisering og følg salget fra hver kanal.", 1)
  ] },
  { id: "store-operations", sector: "Nettbutikk", title: "Følge opp butikkdriften", steps: [
    step("Behandle bestillinger", "Bestillinger", "Lager", "Kontroller betaling og lager, pakk varene og registrer sporing.", 1, "high"),
    step("Behandle retur og kundesaker", "Kundeservice", "Kundeservice", "Avklar retur, refusjon eller ny levering og gi kunden en oppdatering.", 0.5),
    step("Avstem utbetalinger", "Regnskap", "Økonomi", "Sammenlign bestillinger med gebyrer, refusjoner og utbetalinger.", 0.5)
  ] },
  { id: "saas-release", sector: "Programvare", title: "Levere en programvareendring", steps: [
    step("Avklar kundebehovet", "Produkt", "Produkt", "Beskriv problemet og hvordan kunden kan bekrefte at det er løst.", 0.5),
    step("Implementer endringen", "Utvikling", "Utvikling", "Bygg den avtalte endringen og be om kodegjennomgang.", 3),
    step("Kontroller og publiser versjonen", "Utgivelse", "Drift", "Kontroller kritiske brukerreiser og avklar hvordan versjonen kan rulles tilbake.", 1, "high"),
    step("Følg opp bruk etter lansering", "Analyse", "Produkt", "Sammenlign bruk og henvendelser med målet for versjonen.", 0.5)
  ] },
  { id: "app-release", sector: "Apper", title: "Publisere en appversjon", steps: [
    step("Test appen på støttede enheter", "Kvalitet", "Utvikling", "Gå gjennom innlogging, oppgradering og hovedflyt på støttede enheter.", 2, "high"),
    step("Klargjør butikkoppføringen", "Appbutikk", "Markedsføring", "Oppdater skjermbilder, versjonsnotater og personvernopplysninger.", 1),
    step("Send versjonen til vurdering", "Publisering", "Utvikling", "Send inn bygget og følg opp tilbakemeldinger fra appbutikken.", 0.5),
    step("Følg opp krasj og vurderinger", "Kundeservice", "Drift", "Vurder krasjrapporter og tilbakemeldinger etter utrulling.", 0.5)
  ] },
  { id: "client-delivery", sector: "Tjenester", title: "Fra tilbud til oppgjør", steps: [
    step("Send tilbud til kunden", "Salg", "Salg", "Avklar omfang, leveranse, pris og tidspunkt med kunden.", 0.5),
    step("Gjennomfør leveransen", "Leveranse", "Leveranse", "Utfør avtalt arbeid og få kundens bekreftelse.", 2),
    step("Følg opp faktura", "Regnskap", "Økonomi", "Kontroller fakturagrunnlag og følg opp betaling.", 0.5)
  ] }
];
