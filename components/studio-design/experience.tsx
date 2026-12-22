"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { designInquiry, type Concept } from "./designs";
import { ConceptArt } from "./concept-art";
import s from "./experience.module.css";
const versions = {
  cinematic: {
    label: "Cinematic",
    eyebrow: "Explore the unseen",
    headline: "Discover",
    accent: "what's possible.",
    lead: "Vi utvikler programvare, design og digitale opplevelser som gjør det enklere å skape, arbeide og vokse.",
    game: "Scroll into our world.",
    palette: ["#111b32", "#304366", "#101827", "#b9cfff", "#090b12"],
  },
  nordic: {
    label: "Nordic",
    eyebrow: "Technology with intention",
    headline: "Less complexity.",
    accent: "More possibilities.",
    lead: "Nordisk enkelhet, gjennomtenkt design og teknologi som gir mening.",
    game: "En reise mot enklere teknologi.",
    palette: ["#dce6d8", "#8ca893", "#365d4c", "#f1f6d8", "#eeeee6"],
  },
  lab: {
    label: "Studio Lab",
    eyebrow: "A studio for what's next",
    headline: "Build beyond",
    accent: "the expected.",
    lead: "Fra idé til kode. Vi bygger det som ennå ikke finnes, og gjør det som finnes bedre.",
    game: "Enter the development environment.",
    palette: ["#182c20", "#2b5238", "#101d15", "#c0f388", "#0d100e"],
  },
};
const chapters = [
  {
    title: "Utvikling",
    text: "Nettsider, mobilapper, integrasjoner og programvare tilpasset behovene dine.",
    href: "/tjenester/webapper",
    icon: "</>",
  },
  {
    title: "Design",
    text: "Tilgjengelige og gjennomtenkte grensesnitt som føles naturlige å bruke.",
    href: "/tjenester/nettsider",
    icon: "◇",
  },
  {
    title: "Innovasjon",
    text: "Nye idéer, eksperimenter og bedre måter å løse problemer på.",
    href: "/#design",
    icon: "✳",
  },
];
const products = [
  {
    title: "Vedøy Growth",
    text: "Bedriftsplattform for kunder, booking og drift.",
    href: "/tjenester/vedoy-growth",
    icon: "✦",
    status: "Beta",
  },
  {
    title: "Vedøy Infinite Canvas",
    text: "Et arbeidsrom for idéer og samarbeid.",
    href: "https://vedoy-canvas.vercel.app/",
    icon: "▦",
    status: "Beta",
  },
  {
    title: "Vedøy Hosting",
    text: "Infrastruktur for nettsider, apper og API-er.",
    href: "/tjenester/hosting-og-domene#konfigurer-hosting",
    icon: "△",
    status: "Tilgjengelig",
  },
];
const stops = ["Utvikling", "Design", "Innovasjon", "Fremtiden"];

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function Journey({ concept }: { concept: Concept }) {
  const version = versions[concept],
    [sky, far, near, light, bg] = version.palette;
  const track = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null),
    runner = useRef<SVGGElement>(null);
  const current = useRef(0),
    reduced = useRef(false);
  const [progress, setProgress] = useState(0),
    [lessMotion, setLessMotion] = useState(false);
  useEffect(() => {
    let frame = 0,
      last = 0;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      reduced.current = media.matches;
      setLessMotion(media.matches);
      if (!media.matches) schedule();
    };

    const animate = (time: number) => {
      frame = 0;
      if (!track.current || !stage.current || reduced.current) return;
      const rect = track.current.getBoundingClientRect(),
        travel = track.current.offsetHeight - stage.current.offsetHeight;
      const target = clamp(travel > 0 ? -rect.top / travel : 0);
      const dt = last ? Math.min(64, time - last) : 16;
      last = time;
      const delta = target - current.current;
      current.current =
        Math.abs(delta) < 0.0004 ? target : current.current + delta * (1 - Math.exp(-dt / 100));
      setProgress(current.current);
      if (current.current !== target) frame = requestAnimationFrame(animate);
      else last = 0;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(animate);
    };
    change();
    media.addEventListener("change", change);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      media.removeEventListener("change", change);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  function move(delta: number) {
    if (reduced.current) {
      current.current = clamp(current.current + delta);
      setProgress(current.current);
      return;
    }
    if (!track.current || !stage.current) return;
    const rect = track.current.getBoundingClientRect(),
      travel = track.current.offsetHeight - stage.current.offsetHeight;
    const p = clamp(travel > 0 ? -rect.top / travel : 0);
    window.scrollTo({
      top: window.scrollY + rect.top + clamp(p + delta) * Math.max(0, travel),
      behavior: "instant",
    });
  }
  function jump() {
    if (reduced.current || !runner.current) return;
    runner.current.getAnimations().forEach((a) => a.cancel());
    runner.current.animate(
      [
        { transform: "translateY(0px)" },
        { transform: "translateY(-65px)", offset: 0.48 },
        { transform: "translateY(0px)" },
      ],
      { duration: 550, easing: "ease-in-out" },
    );
  }
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || e.altKey || e.metaKey || e.ctrlKey) return;
    const k = e.key.toLowerCase();
    if (["a", "d", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
      if (k === "a" || k === "arrowleft") move(-0.035);
      else if (k === "d" || k === "arrowright") move(0.035);
      else jump();
    }
  }
  const x = 140 + progress * 2650,
    camera = Math.max(0, x - (140 + progress * 690));
  const chapter = Math.min(3, Math.floor(progress * 4));
  const stride = Math.sin(progress * 420) * 5;
  const zoom = lessMotion
    ? 1
    : 1 + 0.07 * Math.max(0, 1 - progress * 7) + 0.04 * Math.max(0, 1 - (1 - progress) * 7);
  return (
    <section className={s.track} id="journey" ref={track} aria-label="Interaktiv 2D-reise">
      <div
        className={s.stage}
        ref={stage}
        tabIndex={0}
        onKeyDown={keys}
        aria-label="Spill. A og D eller venstre og høyre pil for bevegelse. Mellomrom for hopp."
      >
        <div className={s.stageHeader}>
          <div className={s.shell}>
            <p className={s.kicker}>01 / THE JOURNEY</p>
            <h2>{version.game}</h2>
            <p>Rull nedover eller bruk pilene for å utforske landskapet.</p>
          </div>
        </div>
        <div className={s.scene} style={{ transform: "scale(" + zoom + ")" }}>
          <svg
            viewBox="0 0 1200 620"
            role="img"
            aria-label="En karakter utforsker et landskap med fire kapitler"
          >
            <defs>
              <linearGradient id="vs-sky" x2="0" y2="1">
                <stop stopColor={bg} />
                <stop offset=".7" stopColor={sky} />
                <stop offset="1" stopColor={bg} />
              </linearGradient>
              <radialGradient id="vs-light">
                <stop stopColor={light} stopOpacity=".4" />
                <stop offset="1" stopColor={light} stopOpacity="0" />
              </radialGradient>
              <linearGradient id="vs-ground" x2="0" y2="1">
                <stop stopColor={near} />
                <stop offset="1" stopColor={bg} />
              </linearGradient>
            </defs>
            <rect width="1200" height="620" fill="url(#vs-sky)" />
            <circle cx={840 - camera * 0.06} cy="210" r="175" fill="url(#vs-light)" />
            <circle
              cx={840 - camera * 0.06}
              cy="210"
              r="112"
              stroke={light}
              strokeWidth="1.5"
              fill="none"
              opacity=".5"
            />
            <g transform={"translate(" + -camera * 0.14 + ",0)"} opacity=".7">
              {Array.from({ length: 13 }, (_, i) => (
                <path
                  key={i}
                  d={"M" + (i * 260 - 160) + " 415l160 -180 150 150 100 -80 160 200v110h-570z"}
                  fill={far}
                  opacity={0.48 + (i % 3) * 0.15}
                />
              ))}
            </g>
            <g transform={"translate(" + -camera * 0.32 + ",0)"} opacity=".87">
              {Array.from({ length: 15 }, (_, i) => (
                <g key={i} transform={"translate(" + (i * 218 - 65) + ",0)"}>
                  <path d="M0 410v-80h44v-35h40v115h40v-53h72v90H0Z" fill={near} />
                  <path d="M22 349v-9m45-16v-14m79 77v-16" stroke={light} strokeWidth="4" opacity=".23" />
                </g>
              ))}
            </g>
            <g transform={"translate(" + -camera + ",0)"}>
              <path d="M-100 490H3550V620H-100Z" fill="url(#vs-ground)" />
              <path d="M-100 490H3550" stroke={light} strokeWidth="2" opacity=".75" />
              {Array.from({ length: 62 }, (_, i) => (
                <g key={i} opacity=".28">
                  <path d={"M" + i * 56 + " 490v40h56v-40"} fill="none" stroke={light} strokeWidth=".6" />
                  <path d={"M" + (i * 56 + 6) + " 489l6-12 4 8 8-14 3 18"} stroke={light} fill="none" />
                </g>
              ))}
              {[360, 1030, 1700, 2370].map((p, i) => (
                <g key={p} transform={"translate(" + p + ",0)"}>
                  <path
                    d="M-10 476v-96h20v96M110 476v-96h20v96M-10 380h140v13H-10Z"
                    fill={near}
                    stroke={light}
                    strokeOpacity=".3"
                  />
                  <path d="M25 474v-73h74v73" fill="none" stroke={light} opacity=".75" />
                  <text
                    x="60"
                    y="333"
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    letterSpacing="3"
                    fill={light}
                  >
                    0{i + 1} / VEDØY
                  </text>
                  <text x="60" y="356" textAnchor="middle" fontSize="20" fill={light}>
                    {stops[i]}
                  </text>
                </g>
              ))}
              {[565, 900, 1235, 1570, 1905, 2240, 2575].map((p, i) => (
                <g key={p} opacity={x > p ? 0.18 : 0.9}>
                  <circle cx={p} cy={430 - (i % 2) * 22} r="28" fill="url(#vs-light)" />
                  <path d={"M" + p + " " + (418 - (i % 2) * 22) + "l10 13-10 13-10-13z"} fill={light} />
                </g>
              ))}
              <g transform={"translate(" + x + ",490)"}>
                <g ref={runner}>
                  <ellipse cy="4" rx="24" ry="5" fill={light} opacity=".24" />
                  <path
                    d={"M-12-18l" + (-4 + stride) + " 16M10-18l" + (8 - stride) + " 16"}
                    stroke={light}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path d="M-21-51Q0-70 20-50l-7 21H-12Z" fill={light} />
                  <path d="M-13-48Q0-58 13-48v12Q0-27-13-36Z" fill={bg} />
                  <circle cx="7" cy="-43" r="3.3" fill={light} />
                  <path d="M-12-30Q0-39 12-30l8 19Q0-3-20-11Z" fill={light} />
                  <path
                    d="M-11-27Q-31-16-37-35"
                    fill="none"
                    stroke={light}
                    strokeWidth="5"
                    strokeLinecap="round"
                    opacity=".7"
                  />
                </g>
              </g>
              <g transform="translate(2920,0)">
                <rect x="-12" y="332" width="145" height="158" rx="5" fill={near} />
                <rect
                  x="20"
                  y="357"
                  width="82"
                  height="130"
                  rx="3"
                  fill="none"
                  stroke={light}
                  strokeWidth="3"
                />
                <text x="60" y="310" textAnchor="middle" fill={light} fontSize="13" letterSpacing="3">
                  NEXT
                </text>
              </g>
            </g>
          </svg>
        </div>
        <div className={s.hud}>
          <div className={s.shell}>
            <div className={s.hudTop}>
              <span>A / D · ← / → · Mellomrom for hopp</span>
              <div className={s.gameButtons}>
                <button onClick={() => move(-0.05)} aria-label="Gå til venstre">
                  ←
                </button>
                <button onClick={jump} disabled={lessMotion} aria-label="Hopp">
                  ↑
                </button>
                <button onClick={() => move(0.05)} aria-label="Gå til høyre">
                  →
                </button>
                <a className={s.quiet} href="#tjenester">
                  Hopp over
                </a>
              </div>
            </div>
            <div
              className={s.rail}
              role="progressbar"
              aria-label="Fremdrift"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <i style={{ width: progress * 100 + "%" }} />
            </div>
            <div className={s.stops}>
              {stops.map((n, i) => (
                <span key={n} className={chapter === i ? s.current : undefined}>
                  0{i + 1} / {n}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Experience({ concept }: { concept: Concept }) {
  const v = versions[concept];
  const contact = designInquiry(concept);
  function spotlight(e: PointerEvent<HTMLElement>) {
    if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--py", e.clientY - r.top + "px");
  }
  return (
    <main className={s.page + " " + s[concept]} lang="nb">
      <a className={s.skip} href="#tjenester">
        Hopp til innhold
      </a>
      <header className={s.topbar}>
        <div className={s.shell + " " + s.nav}>
          <Link href="/" className={s.brand}>
            <b>VEDØY</b>
            <span>STUDIO</span>
          </Link>
          <nav className={s.navLinks} aria-label="Meny">
            <a href="#tjenester">Tjenester</a>
            <a href="#produkter">Produkter</a>
            <Link href="/#design">Alle design</Link>
          </nav>
          <Link className={s.button} href={contact}>
            Jeg liker denne stilen ↗
          </Link>
        </div>
      </header>
      <section className={s.hero} onPointerMove={spotlight}>
        <ConceptArt concept={concept} />
        <div className={s.shell + " " + s.heroInner}>
          <div>
            <p className={s.kicker}>
              {v.eyebrow} / {v.label}
            </p>
            <h1 lang="en">
              {v.headline}
              <br />
              <em>{v.accent}</em>
            </h1>
          </div>
          <p className={s.heroLead}>{v.lead}</p>
          <div className={s.actions}>
            <a href="#journey" className={s.button}>
              Utforsk Vedøy ↓
            </a>
            <Link className={s.quiet} href="/#design">
              Alle design ↗
            </Link>
          </div>
          <div className={s.heroCards}>
            {chapters.map((c, i) => (
              <Link key={c.title} href={c.href}>
                <small>0{i + 1}</small>
                <strong>
                  {c.title} <span aria-hidden="true">{c.icon}</span>
                </strong>
              </Link>
            ))}
          </div>
          <a className={s.scrollCue} href="#journey">
            SCROLL TO EXPLORE
          </a>
        </div>
      </section>
      <Journey concept={concept} />
      <section className={s.section} id="tjenester">
        <div className={s.shell}>
          <div className={s.heading}>
            <div>
              <p className={s.kicker}>02 / WHAT WE DO</p>
              <h2>Fra idé til opplevelse.</h2>
            </div>
            <p>
              Utvikling, design og innovasjon — sammen for å skape digitale løsninger som folk ønsker å
              bruke.
            </p>
          </div>
          <div className={s.cards}>
            {chapters.map((c, i) => (
              <Link key={c.title} className={s.card} href={c.href}>
                <small>
                  0{i + 1} / {c.icon}
                </small>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className={s.arrow}>Utforsk ↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className={s.section} id="produkter">
        <div className={s.shell}>
          <div className={s.heading}>
            <div>
              <p className={s.kicker}>03 / WHAT WE BUILD</p>
              <h2>Enda en app eller tjeneste? Eller mindre?</h2>
            </div>
            <p>Vi utvikler et økosystem av løsninger som kan brukes hver for seg og sammen.</p>
          </div>
          <div className={s.cards}>
            {products.map((p) => (
              <Link key={p.title} className={s.card} href={p.href}>
                <div className={s.art} aria-hidden="true">
                  <span>{p.icon}</span>
                </div>
                <span className={s.status}>{p.status}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className={s.arrow}>Utforsk ↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className={s.section + " " + s.cta}>
        <div className={s.shell + " " + s.heading}>
          <div>
            <p className={s.kicker}>04 / LET'S BUILD TOGETHER</p>
            <h2>Din idé. Vår teknologi.</h2>
          </div>
          <Link className={s.button} href={contact}>
            Velg denne stilen ↗
          </Link>
        </div>
      </section>

      <footer className={s.shell + " " + s.footer}>
        <span>© Vedøy Studio · Designforhåndsvisning</span>
        <Link href="/#design">Se alternativer</Link>
        <Link href="/">Til forsiden ↗</Link>
      </footer>
    </main>
  );
}
