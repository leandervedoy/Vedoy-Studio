"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useLocale } from "next-intl";
import { designs, designInquiry, type DesignId } from "./designs";
import styles from "./gallery.module.css";
import palette from "./palette.module.css";

export function DesignGallery({ active }: { active?: DesignId }) {
  const en = useLocale() === "en";
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      designs.findIndex((item) => item.id === active),
    ),
  );
  const [phone, setPhone] = useState(false);
  const design = designs[selected];
  const current = active === design.id;
  const href = current ? "#toppen" : "/design/" + design.id;
  const device = phone ? (en ? "mobile" : "mobil") : "PC";
  const open = current ? (en ? "Back to top" : "Til toppen") : en ? "Open demo" : "Åpne demo";

  return (
    <section className={styles.gallery} id="design" aria-labelledby="design-title">
      <div className={styles.wrap}>
        <div className={styles.top}>
          <div>
            <p className={styles.kicker}>{en ? "DESIGN GALLERY" : "DESIGNGALLERI"}</p>
            <h2 id="design-title">{en ? "Which style suits you?" : "Hvilken stil passer deg?"}</h2>
          </div>
          <div className={styles.devices} role="group" aria-label={en ? "Screen size" : "Skjermstørrelse"}>
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M12 17v4m-5 0h10" />
              </svg>
              PC
            </button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="6" y="2" width="12" height="20" rx="2.5" />
                <path d="M11 18h2" />
              </svg>
              {en ? "Mobile" : "Mobil"}
            </button>
          </div>
        </div>
        <div className={styles.layout}>
          <div className={styles.choices} role="group" aria-label={en ? "Choose a design" : "Velg design"}>
            {designs.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
              >
                <span aria-hidden="true">0{index + 1}</span>
                {item.name}
                <i className={palette[item.id]} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className={styles.stage} data-phone={phone}>
            <Link
              key={design.id + device}
              href={href}
              prefetch={false}
              className={styles.frame}
              aria-label={open + " · " + design.name}
            >
              <Image
                src={"/designs/" + design.id + (phone ? "-mobile" : "") + ".webp"}
                alt={design.name + " · " + device}
                width={phone ? 780 : 1440}
                height={phone ? 1580 : 900}
                unoptimized
              />
            </Link>
          </div>
          <div className={styles.info}>
            <p aria-live="polite" aria-atomic="true">
              <strong>{design.name}</strong> · {en ? design.en : design.description}
            </p>
            <div className={styles.actions}>
              <Link href={href} className={styles.open} prefetch={false}>
                {open}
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
              <Link href={designInquiry(design.id, active)} className={styles.ask} prefetch={false}>
                {en ? "I like this style" : "Jeg liker denne stilen"}
              </Link>
            </div>
          </div>
        </div>
        <noscript>
          {designs.map((d) => (
            <a href={"/design/" + d.id} key={d.id}>
              {d.name} ↗{" "}
            </a>
          ))}
        </noscript>
      </div>
    </section>
  );
}
