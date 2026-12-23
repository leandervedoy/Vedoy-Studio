import Link from "next/link";
import s from "./home.module.css";

export function FjordCover() {
  return (
    <div className={s.page + " " + s.cover}>
      <div className={s.preview}>
        <a href="#design">Alle design</a>
        <span>VEDØY / FJORD</span>
      </div>
      <section id="innhold" className={s.hero}>
        <svg
          className={s.mountains}
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="preview-sky" x2="0" y2="1">
              <stop stopColor="#122c36" />
              <stop offset="1" stopColor="#476961" />
            </linearGradient>
          </defs>
          <rect width="1440" height="680" fill="url(#preview-sky)" />
          <circle cx="1110" cy="215" r="140" fill="#d8e5b3" opacity=".1" />
          <path
            d="M0 490 165 390 340 440 520 290 685 420 855 265 1030 417 1180 300 1440 440V680H0Z"
            fill="#36584f"
          />
          <path
            d="M0 555 220 470 410 535 620 411 800 530 1000 380 1230 510 1440 435V680H0Z"
            fill="#253f3a"
          />
          <path d="M0 620 260 550 490 630 710 520 960 610 1190 525 1440 600V680H0Z" fill="#112820" />
        </svg>
        <div className={s.heroInner}>
          <div>
            <p className={s.kicker}>VEDØY STUDIO · DIN DIGITALE SAMARBEIDSPARTNER</p>
            <h1>
              Enda en app
              <br />
              eller tjeneste?
              <br />
              <em>Eller mindre?</em>
            </h1>
            <p className={s.lead}>
              Din nettside. Din app. Din bedrift. Vi bygger det du trenger og samler løsningene i ett
              sammenhengende økosystem.
            </p>
            <div className={s.actions}>
              <Link className={s.primary} href="#kontakt">
                Jeg liker denne stilen ↗
              </Link>
              <a className={s.secondary} href="#vedoy-growth">
                Ta kontroll med Growth ↓
              </a>
            </div>
            <p className={s.note}>Start med det du trenger. Voks i ditt eget tempo.</p>
          </div>
          <div className={s.orbit} aria-label="Illustrasjon av Vedøy-økosystemet">
            <svg viewBox="0 0 340 340" aria-hidden="true">
              <circle
                cx="170"
                cy="170"
                r="158"
                fill="none"
                stroke="#cce8b5"
                strokeDasharray="4 8"
                opacity=".65"
              />
              <circle cx="170" cy="170" r="107" fill="none" stroke="#d4e6d0" opacity=".4" />
              <path d="M170 62V278M62 170H278M94 94l152 152M94 246 246 94" stroke="#d4e6d0" opacity=".22" />
              <circle cx="170" cy="170" r="66" fill="#203c31" stroke="#d4e6d0" />
            </svg>
            <div className={s.orbitCenter}>
              <small>VEDOY</small>
              <strong>Growth</strong>
              <span>Din bedrift</span>
            </div>
            <span className={s.north}>Nettsider</span>
            <span className={s.east}>Apper</span>
            <span className={s.south}>Produkter</span>
            <span className={s.west}>Data</span>
            <span className={s.orbitLabel}>◇ Vedoy Shield</span>
          </div>
        </div>
      </section>
    </div>
  );
}
