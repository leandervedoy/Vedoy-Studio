import type { Concept } from "./designs";
import styles from "./experience.module.css";

export function ConceptArt({ concept }: { concept: Concept }) {
  if (concept === "nordic") {
    return (
      <svg
        viewBox="0 0 1440 640"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className={styles.scenery}
      >
        <circle cx="1190" cy="185" r="128" fill="#efcc8e" />
        <path d="M0 95Q330 250 695 500Q1120 420 1440 145V640H0" fill="#c5d1bf" />
        <path d="M0 215Q340 430 945 552L1440 230V640H0" fill="#a4bba8" />
        <path d="M1440 311Q1246 402 885 515T0 640H1440" fill="#7e9d8e" />
        <path d="M0 357Q230 474 763 564T1440 640H0" fill="#587766" />
        <path d="M1440 421Q1090 594 411 640H1440" fill="#385b49" />
        <path d="M0 473Q520 631 1100 640H0" fill="#2d4d41" />
      </svg>
    );
  }
  if (concept === "lab") {
    return (
      <svg
        className={styles.wire}
        viewBox="0 0 500 500"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        <g opacity=".3" strokeDasharray="3 5">
          <path d="M250 0V500M0 250H500M17 120L483 380M17 380L483 120" />
          <circle cx="250" cy="250" r="228" />
        </g>
        {Array.from({ length: 17 }, (_, i) => (
          <g
            key={i}
            transform={"translate(250 " + (128 + i * 14.5) + ") scale(1 .56) rotate(" + (45 + i * 4) + ")"}
          >
            <rect
              x="-120"
              y="-120"
              width="240"
              height="240"
              strokeWidth="1.25"
              strokeOpacity={1 - i * 0.031}
            />
            <circle cx="120" cy="120" r="3.5" fill="currentColor" />
            <circle cx="-120" cy="-120" r="3.5" fill="currentColor" />
          </g>
        ))}
        <path d="M4 41V4H41M496 41V4H459M4 459V496H41M496 459V496H459" />
      </svg>
    );
  }
  return (
    <svg className={styles.eclipse} viewBox="0 0 600 600" aria-hidden="true">
      <defs>
        <radialGradient id="halo">
          <stop offset=".52" stopColor="#f5fcff" />
          <stop offset=".55" stopColor="#accbff" />
          <stop offset=".62" stopColor="#6375fe" stopOpacity=".55" />
          <stop offset="1" stopColor="#383fb8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="planet" cx=".75" cy=".72" r=".84">
          <stop offset=".72" stopColor="#060914" />
          <stop offset=".93" stopColor="#162347" />
          <stop offset="1" stopColor="#6282c1" />
        </radialGradient>
        <linearGradient id="ring">
          <stop stopColor="#cbd6ff" stopOpacity=".1" />
          <stop offset=".55" stopColor="#e3f4ff" />
          <stop offset="1" stopColor="#bacbff" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="300" fill="url(#halo)" />
      <circle cx="308" cy="307" r="166" fill="url(#planet)" />
      <g fill="none" transform="rotate(-27 300 300)" stroke="url(#ring)">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M135 264C${-30 - i * 8} 272 ${-6 - i * 5} ${360 + i * 3} 300 ${359 + i * 3} S${650 + i * 6} 280 470 264`}
            strokeWidth={i === 3 ? 1.7 : 0.56}
          />
        ))}
      </g>
      {Array.from({ length: 68 }, (_, i) => {
        const a = i * 2.4,
          r = 194 + (i % 13) * 8;
        return (
          <circle
            key={i}
            cx={Math.round(300 + Math.cos(a) * r)}
            cy={Math.round(300 + Math.sin(a) * r)}
            r={i % 5 === 0 ? 1.4 : 0.65}
            fill="#d7e3ff"
          />
        );
      })}
    </svg>
  );
}
