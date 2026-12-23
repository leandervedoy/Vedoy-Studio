"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import styles from "./website-move.module.css";

const choices = [
  {
    id: "domain",
    nb: ["Domenenavn", "Bruk samme nettadresse som i dag."],
    en: ["Domain name", "Keep your current web address."],
    path: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z",
  },
  {
    id: "mail",
    nb: ["E-post", "Sjekk at du kan sende og motta e-post etter flyttingen."],
    en: ["Email", "Check that you can send and receive mail after the move."],
    path: "M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM3 6l9 7 9-7",
  },
  {
    id: "content",
    nb: ["Tekster og bilder", "Velg hvilke sider, artikler og bilder du vil bruke videre."],
    en: ["Text and images", "Choose which pages, articles and photos to bring over."],
    path: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M15 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  },
  {
    id: "links",
    nb: ["Gamle lenker", "Send besøkende fra gamle lenker til riktig side på det nye nettstedet."],
    en: ["Existing links", "Send visitors from old links to the right pages on the new site."],
    path: "M9 15l6-6M10 7l2-2a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2",
  },
  {
    id: "shop",
    nb: ["Nettbutikk", "Finn ut hvilke produkter og bestillinger som kan flyttes."],
    en: ["Online store", "Find out which products and orders can be transferred."],
    path: "M5 7h14l1 14H4L5 7ZM9 10V6a3 3 0 0 1 6 0v4",
  },
] as const;

type MoveRequest = { note: string; need: string };
const MoveContext = createContext<{
  request: MoveRequest | null;
  setRequest: (value: MoveRequest | null) => void;
} | null>(null);

export function MoveProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<MoveRequest | null>(null);

  // The browser may try to navigate to a fragment before the streamed sections arrive.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash !== "#flytting" && hash !== "#demoer") return;
    const frame = requestAnimationFrame(() => {
      if (window.scrollY === 0 && window.location.hash === hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <MoveContext.Provider value={{ request, setRequest }}>{children}</MoveContext.Provider>;
}

export const useMoveRequest = () => useContext(MoveContext);

export function WebsiteMove() {
  const lang = useLocale() === "en" ? "en" : "nb";
  const en = lang === "en";
  const move = useMoveRequest();
  const [selected, setSelected] = useState<string[]>([]);
  const picked = choices.filter((choice) => selected.includes(choice.id));
  const items = new Intl.ListFormat(lang, { type: "conjunction" }).format(
    picked.map((c) => c[lang][0].toLocaleLowerCase(lang)),
  );

  function attach() {
    const intro = en
      ? "I would like help moving my website."
      : "Jeg ønsker hjelp til å flytte nettsiden min.";
    const keep = en ? "This includes" : "Det gjelder";
    move?.setRequest({
      need: selected.includes("shop") ? "Nettbutikk" : "Nettside",
      note: items ? intro + " " + keep + " " + items + "." : intro,
    });
  }

  return (
    <section id="flytting" className={styles.section} aria-labelledby="move-heading">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.kicker}>{en ? "Website migration" : "Flytting av nettside"}</p>
          <h2 id="move-heading">
            {en ? "Already have" : "Har du nettside"}
            <br />
            <em>{en ? "a website?" : "fra før?"}</em>
          </h2>
          <p className={styles.intro}>
            {en
              ? "Tell us what works for you today. We’ll check what can move to your new site and agree on the price and timing with you before making any changes."
              : "Fortell oss hva som fungerer i dag. Vi undersøker hva du kan ta med til den nye siden og avtaler pris og tidspunkt med deg før vi gjør endringer."}
          </p>
          <a href="/tjenester/hosting-og-domene" className={styles.read}>
            {en ? "Explore hosting and domains" : "Les om hosting og domene"}
            <svg aria-hidden="true" viewBox="0 0 18 18">
              <path d="M3 15 15 3M4 3h11v11" />
            </svg>
          </a>
        </div>
        <div className={styles.sheet}>
          <fieldset>
            <legend>{en ? "What would you like to keep?" : "Hva vil du beholde?"}</legend>
            {choices.map((choice) => (
              <label key={choice.id}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d={choice.path} />
                </svg>
                <span>
                  <strong>{choice[lang][0]}</strong>
                  <small>{choice[lang][1]}</small>
                </span>
                <input
                  type="checkbox"
                  checked={selected.includes(choice.id)}
                  onChange={(e) => {
                    const checked = e.currentTarget.checked;
                    setSelected((values) =>
                      checked ? [...values, choice.id] : values.filter((id) => id !== choice.id),
                    );
                    if (move?.request) move.setRequest(null);
                  }}
                />
              </label>
            ))}
          </fieldset>
          <a className={styles.continue} href="#kontakt" onClick={attach}>
            {en ? "Continue to contact form" : "Gå til kontaktskjemaet"}
            <svg aria-hidden="true" viewBox="0 0 18 18">
              <path d="M2 9h14M10 3l6 6-6 6" />
            </svg>
          </a>
          <p aria-live="polite" aria-atomic="true">
            {en
              ? picked.length + " of " + choices.length + " selected"
              : picked.length + " av " + choices.length + " valgt"}
            {" · "}
            {en ? "Review your choices before sending." : "Du ser valgene før du sender."}
          </p>
        </div>
      </div>
    </section>
  );
}

export function MoveSummary() {
  const move = useMoveRequest();
  const en = useLocale() === "en";
  if (!move?.request) return null;
  return (
    <div className={"full " + styles.summary}>
      <p>{move.request.note}</p>
      <a href="#flytting">{en ? "Change selection" : "Endre valg"}</a>
      <button type="button" onClick={() => move.setRequest(null)}>
        {en ? "Remove from enquiry" : "Fjern fra forespørselen"}
      </button>
    </div>
  );
}
