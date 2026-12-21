import { CompanySettings } from "@/components/studio/company-settings";
import { GrowthSettings } from "@/components/studio/growth-settings";
import { StudioAppearance } from "@/components/studio/studio-appearance";
import { ModuleHeader } from "@/components/studio/module-header";
import { requireSession } from "@/lib/auth";
import { getIntegrationStatuses } from "@/lib/integration-status";
import { getGrowthCompanyProfile, getGrowthPreferences } from "@/lib/repository";
import { listTeamMembers } from "@/lib/repository";
import { TeamHierarchy } from "@/components/studio/team-hierarchy";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireSession();
  const [integrations, preferences, profile, teamMembers] = await Promise.all([
    getIntegrationStatuses(), getGrowthPreferences(session.email), getGrowthCompanyProfile(), listTeamMembers()
  ]);
  const emailConfigured = Boolean(process.env.RESEND_API_KEY);
  return <>
    <ModuleHeader eyebrow="VEDØY GROWTH" title="Innstillinger" description="Virksomhet, varslingsvalg, standarder og integrasjoner." />
    <div className="settings-layout">
      <nav><a href="#organisasjonsprofil" className="is-active">Virksomhet</a><a href="#merkevare">Merkevare</a><a href="#standarder">Standarder</a><a href="/studio/organization">Organisasjon →</a></nav>
      <div className="settings-content">
        <div id="organisasjonsprofil" style={{ scrollMarginTop: "6rem" }}><CompanySettings initialProfile={profile} /></div>
        <div id="merkevare" style={{ scrollMarginTop: "6rem" }}><StudioAppearance /></div>
        <GrowthSettings initialPreferences={preferences} emailConfigured={emailConfigured} />
        <TeamHierarchy initialMembers={teamMembers} canManage={session.role === "owner" || session.role === "admin" || session.role === "vedoy_owner"} />
        <section><div className="panel-heading"><div><small>INTEGRASJONER</small><h2>Leverandørstatus</h2></div></div><p>Ingen integrasjon markeres som aktiv uten gyldig konfigurasjon. Demo-funksjoner fortsetter å virke uten eksterne nøkler.</p><div className="toggle-list">{integrations.map((integration) => <div key={integration.id}><span><strong>{integration.name}</strong><small>{integration.detail}</small></span><code>{integration.status}</code></div>)}</div><p><a href="https://status.stripe.com" target="_blank" rel="noreferrer">Stripe Status ↗</a></p></section>
        <section id="standarder" style={{ scrollMarginTop: "6rem" }}><div className="panel-heading"><div><small>STANDARDER</small><h2>Nye prosjekter</h2></div></div><div className="toggle-list"><label><span><strong>Automatisk SSL</strong><small>Aktiver HTTPS på nye domener</small></span><input type="checkbox" defaultChecked /></label><label><span><strong>Daglig backup</strong><small>Opprett sikkerhetskopi automatisk</small></span><input type="checkbox" defaultChecked /></label><label><span><strong>Vedi-innsikt</strong><small>Lag forslag fra aggregert aktivitet</small></span><input type="checkbox" defaultChecked /></label></div></section>
        <section className="danger-zone"><div><strong>Demomodus</strong><p>Når demomodus er på, kan prosjektet brukes uten eksterne leverandører. Skru den av før ekte kundedrift.</p></div><code>NEXT_PUBLIC_DEMO_MODE=false</code></section>
      </div>
    </div>
  </>;
}
