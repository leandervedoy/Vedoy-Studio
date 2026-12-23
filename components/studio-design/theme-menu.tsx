"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { designs, type DesignId } from "./designs";
import palette from "./palette.module.css";
import s from "./theme-menu.module.css";

export function ThemeMenu({ active }: { active?: DesignId }) {
  const en = useLocale() === "en";
  const title = en ? "Choose theme" : "Velg tema";
  const home = en ? "Home" : "Forsiden";
  const selected = designs.find((d) => d.id === active);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function close() {
    if (open) {
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
  }

  return (
    <nav className={s.dock} ref={root} aria-label={title} data-home={!active} data-theme={active ?? "home"}>
      <button
        type="button"
        ref={trigger}
        className={s.trigger}
        aria-expanded={open}
        aria-label={selected ? title + " · " + selected.name : title}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {selected ? (
          <i className={palette[selected.id]} aria-hidden="true" />
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path d="M12 3a9 9 0 1 0 0 18c1.7 0 2.5-1.4 1.7-2.8-1.1-2 .1-3.2 2.1-3.2H18c2.1 0 3-1.2 3-3.2C21 7 17 3 12 3Z" />
            <g fill="currentColor" stroke="none">
              <circle cx="7" cy="12" r="1.3" />
              <circle cx="9" cy="8" r="1.3" />
              <circle cx="13.5" cy="7.5" r="1.3" />
              <circle cx="17" cy="10.5" r="1.3" />
            </g>
          </svg>
        )}
        {title}
        {selected && <strong>{selected.name}</strong>}
        <svg
          className={s.arrow}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 10l5-5 5 5" />
        </svg>
      </button>
      <div id={panelId} className={s.panel} data-open={open}>
        <Link
          className={s.home}
          href="/"
          prefetch={false}
          aria-label={home}
          title={home}
          onClick={close}
          aria-current={!active ? "page" : undefined}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10 12 3l9 7v10h-6v-7H9v7H3Z" />
          </svg>
          <span>{home}</span>
        </Link>
        <span className={s.caption} aria-hidden="true">
          {title}
        </span>
        {designs.map((d) => (
          <Link
            key={d.id}
            href={"/design/" + d.id}
            prefetch={false}
            onClick={close}
            aria-current={d.id === active ? "page" : undefined}
          >
            <i className={palette[d.id]} aria-hidden="true" />
            <Image src={"/designs/" + d.id + ".webp"} width={64} height={40} alt="" unoptimized />
            {d.name}
            {d.id === active && (
              <svg
                className={s.check}
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="m3 9 4 4 8-8" />
              </svg>
            )}
          </Link>
        ))}
      </div>
    </nav>
  );
}
