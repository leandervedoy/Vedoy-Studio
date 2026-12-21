"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { NotificationCenter } from "@/components/studio/notification-center";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/types";

type NavItem = { href: string; icon: string; label: string; exact?: boolean; adminOnly?: boolean; locked?: boolean; vedoyOwnerOnly?: boolean };
type NavSection = { label: string; items: NavItem[] };

const sections: NavSection[] = [
  {
    label: "Oversikt",
    items: [{ href: "/studio", icon: "⌂", label: "Dashboard", exact: true }]
  },
  {
    label: "Organisasjon",
    items: [{ href: "/studio/organization", icon: "◌", label: "Organisasjon" }]
  },
  {
    label: "Bygg",
    items: [
      { href: "/studio/services", icon: "≡", label: "Tjenester", adminOnly: true, locked: true },
      { href: "/studio/domains", icon: "◎", label: "Domener" },
      { href: "/studio/projects", icon: "△", label: "Hosting og prosjekter" },
      { href: "/prosjekter", icon: "◇", label: "Vedoy Cloud / Mine prosjekter" },
      { href: "/studio/builder", icon: "▦", label: "Nettsidebygger", locked: true }
    ]
  },
  {
    label: "Drift",
    items: [
      { href: "/studio/requests", icon: "✦", label: "Henvendelser" },
      { href: "/studio/canvas", icon: "▤", label: "Vedøy Canvas" },
      { href: "/studio/hours", icon: "◷", label: "Timeregistrering" },
      { href: "/studio/booking", icon: "□", label: "Booking" },
      { href: "/studio/customers", icon: "◉", label: "Kunder og CRM" },
      { href: "https://mail.vedoystudio.no", icon: "✉", label: "E-post" },
      { href: "/studio/support", icon: "☺", label: "Vedøy Assist" }
    ]
  },
  {
    label: "Organisasjon",
    items: [{ href: "/studio/marketing", icon: "✺", label: "Markedsføring", adminOnly: true }]
  },
  {
    label: "Voks",
    items: [
      { href: "/studio/analytics", icon: "↗", label: "Statistics" },
      { href: "/studio/advertize", icon: "◉", label: "Advertize", vedoyOwnerOnly: true },
      { href: "/studio/cashback", icon: "◈", label: "Cashback" },
 { href: "/studio/news", icon: "▤", label: "Vedøy News" },
      { href: "/studio/insights", icon: "▤", label: "Insights" },
 { href: "/studio/account", icon: "◎", label: "Konto og profil" },
      { href: "/studio/vedi", icon: "✦", label: "Vedi AI", locked: true },
    ]
  },
  {
    label: "Vedøy administrasjon",
    items: [{ href: "/studio/vedoy-manager", icon: "✦", label: "Vedøy Manager", vedoyOwnerOnly: true }, { href: "/studio/companies", icon: "✦", label: "Bedriftsregistreringer", adminOnly: true }]
  },
  {
    label: "Utvikle",
    items: [
      { href: "/studio/apis", icon: "{}", label: "API og nøkler", locked: true },
      { href: "/studio/databases", icon: "◫", label: "Databaser", locked: true },
      { href: "/studio/monitoring", icon: "⌁", label: "Overvåkning", locked: true }
    ]
  }
];

export function StudioShell({
  children,
  userName,
  userRole,
  organizationName
}: {
  children: React.ReactNode;
  userName: string;
  userRole: SessionPayload["role"];
  organizationName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [compactViewport, setCompactViewport] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const organizationSearch = [
    { href: "/studio/team", label: "Team og struktur", icon: "◌", section: "Organisasjon" },
    { href: "/studio/people", label: "People & Development · Medarbeiderutvikling", icon: "✦", section: "Organisasjon" },
    { href: "/studio/academy", label: "Academy", icon: "◇", section: "Organisasjon" },
    { href: "/studio/settings#organisasjonsprofil", label: "Organisasjonsprofil", icon: "◎", section: "Organisasjon" },
    { href: "/studio/settings#standarder", label: "Standarder", icon: "≡", section: "Organisasjon" },
    { href: "/studio/settings#merkevare", label: "Merkevare · Branding", icon: "◇", section: "Organisasjon" },
    ...((userRole === "owner" || userRole === "vedoy_owner") ? [{ href: "/studio/roles", label: "Roller og tilganger", icon: "♙", section: "Organisasjon" }] : [])
  ];
  const searchItems = [...sections.flatMap((section) => section.items.filter((item) => (!item.vedoyOwnerOnly || userRole === "vedoy_owner") && (!item.adminOnly || userRole === "owner" || userRole === "admin" || userRole === "vedoy_owner")).map((item) => ({ ...item, section: section.label }))), ...organizationSearch];
  const searchResults = searchItems.filter((item) => item.label.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 6);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1050px)");
    const update = () => setCompactViewport(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => document.getElementById("studio-global-search")?.focus(), 0);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const applyAppearance = () => {
      try {
        const value = JSON.parse(localStorage.getItem("vedoy-studio-appearance") || "{}");
        if (value.accent) document.documentElement.style.setProperty("--studio-accent", value.accent);
        if (value.surface) document.documentElement.style.setProperty("--studio-panel", value.surface);
        document.documentElement.classList.toggle("studio-compact", Boolean(value.compact));
      } catch { /* brukerens lokale innstilling er valgfri */ }
    };
    applyAppearance();
    window.addEventListener("vedoy-studio-appearance", applyAppearance);
    return () => window.removeEventListener("vedoy-studio-appearance", applyAppearance);
  }, []);

  function toggleSidebar() {
    if (compactViewport) setSidebarOpen((value) => !value);
    else setSidebarCollapsed((value) => !value);
  }

  function closeSidebar() {
    if (compactViewport) setSidebarOpen(false);
    else setSidebarCollapsed(true);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function goToResult(href: string) {
    setSearch(""); setSearchOpen(false);
    if (href.startsWith("http")) window.location.href = href;
    else router.push(href);
  }

  return (
    <div className={cn("studio-shell", sidebarCollapsed && "is-sidebar-collapsed")}>
      <aside className={cn("studio-sidebar", sidebarOpen && "is-open")}> 
        <div className="studio-sidebar__brand">
          <Brand />
          <button type="button" className="sidebar-close" onClick={closeSidebar} aria-label="Lukk meny">×</button>
        </div>
        <div className="organization-switcher">
          <span className="organization-switcher__mark">VØ</span>
          <div><strong>{organizationName}</strong><small>Vedøy Growth</small></div>
          <span aria-hidden>⌄</span>
        </div>
        <nav className="studio-nav" aria-label="Studio-meny">
          {sections.map((section) => (
            <div className="studio-nav__section" key={section.label}>
              <small>{section.label}</small>
              {section.items.filter((item) => (!item.vedoyOwnerOnly || userRole === "vedoy_owner") && (!item.adminOnly || userRole === "owner" || userRole === "admin" || userRole === "vedoy_owner")).map((item) => {
                const target = item.locked ? `/studio/locked?module=${encodeURIComponent(item.label)}` : item.href;
                const active = item.href === "/studio/organization" ? ["/studio/organization", "/studio/team", "/studio/people", "/studio/roles", "/studio/academy"].some(path => pathname === path || pathname.startsWith(path + "/")) : item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link key={item.href} href={target} title={item.label} className={cn(active && "is-active")} onClick={() => setSidebarOpen(false)}>
                    <i>{item.icon}</i><span>{item.label}</span>{item.locked ? <em aria-label="Låst">⌑</em> : active && <b />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="studio-sidebar__footer">
          <Link href="/studio/settings"><i>⚙</i><span>Innstillinger</span></Link>
          <div className="usage-meter">
            <div><span>Studio-kapasitet</span><strong>34%</strong></div>
            <i><b style={{ width: "34%" }} /></i>
            <small>34 210 av 100 000 API-kall</small>
          </div>
          <small className="studio-version">Vedøy Growth · v0.1.0 beta</small>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Lukk meny" onClick={() => setSidebarOpen(false)} />}
      <div className="studio-content">
        <header className="studio-topbar">
          <button type="button" className="studio-menu-button" onClick={toggleSidebar} aria-label={compactViewport ? (sidebarOpen ? "Lukk meny" : "Åpne meny") : (sidebarCollapsed ? "Utvid meny" : "Gjør meny smalere")} aria-expanded={compactViewport ? sidebarOpen : !sidebarCollapsed}>☰</button>
          <div className="studio-search-wrap">
            <div className="studio-search"><span>⌕</span><input id="studio-global-search" value={search} onFocus={() => setSearchOpen(true)} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onKeyDown={(event) => { if (event.key === "Enter" && searchResults[0]) goToResult(searchResults[0].href); }} placeholder="Søk i Studio …" aria-label="Søk i Studio" /><kbd>⌘ K</kbd></div>
            {searchOpen && <div className="studio-search-results" role="listbox">{searchResults.length ? searchResults.map((item) => <button key={item.href} type="button" onClick={() => goToResult(item.href)}><i>{item.icon}</i><span><strong>{item.label}</strong><small>{item.section}</small></span><b>↵</b></button>) : <p>Ingen treff i Studio.</p>}</div>}
          </div>
          <div className="studio-topbar__actions">
            <NotificationCenter />
            <div className="account-menu">
              <button type="button" onClick={() => setAccountOpen((value) => !value)} aria-expanded={accountOpen}>
                <span>EL</span><div><strong>{userName}</strong><small>{userRole === "vedoy_owner" ? "Vedøy Owner" : userRole === "owner" ? "Eier" : userRole === "admin" ? "Administrator" : "Ansatt"}</small></div><i>⌄</i>
              </button>
              {accountOpen && (
                <div className="account-popover">
                  <Link href="/studio/settings" onClick={() => setAccountOpen(false)}>Kontoinnstillinger</Link>
                  <Link href="/docs" onClick={() => setAccountOpen(false)}>Dokumentasjon</Link>
                  <button type="button" onClick={logout}>Logg ut</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="studio-main">{children}</main>
      </div>
    </div>
  );
}
