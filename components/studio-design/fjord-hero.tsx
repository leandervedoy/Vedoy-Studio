import Link from "next/link";
import { Landscape } from "./landscape";
import styles from "./fjord-hero.module.css";
import type { CatalogContent } from "@/lib/vedoy-catalog";

export function FjordHero({ c, content }: { c: (text: string) => string; content?: CatalogContent }) {
  return (
    <section id="innhold" className={styles.hero}>
      <Landscape className={styles.landscape} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.kicker}>{content?.eyebrow || c("VEDØY STUDIO · HAUGESUND")}</p>
          <h1>
            {content?.heading || (
              <>
                {c("Enda en app")}
                <br />
                {c("eller tjeneste?")}
                <br />
                <em>{c("Eller mindre?")}</em>
              </>
            )}
          </h1>
          <p className={styles.lead}>
            {content?.body ||
              c(
                "Vi bygger nettsider, nettbutikker og apper. Med Vedøy Growth kan du samle bestillinger, kunder og oppgaver på ett sted.",
              )}
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#design">
              {c("Se fem design")}
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M8 1v13M2.5 8.5 8 14l5.5-5.5" />
              </svg>
            </a>
            <Link className={styles.secondary} href="/?need=Prosjektprat&source=hero#kontakt">
              {c("Fortell om prosjektet")}
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M2 14 14 2M3 2h11v11" />
              </svg>
            </Link>
          </div>
        </div>
        <nav className={styles.orbit} aria-label={c("Utforsk tjenestene")}>
          <svg viewBox="0 0 400 400" aria-hidden="true">
            <circle cx="200" cy="200" r="187" strokeDasharray="2 7" />
            <circle cx="200" cy="200" r="145" opacity=".45" />
            <path d="M200 13V387M13 200H387M97 97l206 206M97 303 303 97" opacity=".36" />
            <path d="M9 200h8m366 0h8M200 9v8m0 366v8" strokeWidth="3" />
          </svg>
          <Link className={styles.core} href="/tjenester/vedoy-growth">
            <small>VEDØY</small>
            <strong>Growth</strong>
            <span>{c("Din bedrift")}</span>
          </Link>
          <Link className={styles.north} href="/tjenester/nettsider">
            {c("Nettsider")}
          </Link>
          <Link className={styles.east} href="/tjenester/webapper">
            {c("Apper")}
          </Link>
          <Link className={styles.south} href="/tjenester/nettbutikk">
            {c("Nettbutikk")}
          </Link>
          <Link className={styles.west} href="/booking">
            Booking
          </Link>
        </nav>
      </div>
    </section>
  );
}
