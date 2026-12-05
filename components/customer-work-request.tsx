"use client";

import { FormEvent, useState } from "react";

export function CustomerWorkRequest({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/work-request/${encodeURIComponent(token)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Kunne ikke sende forespørselen.");
      setSent(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Kunne ikke sende forespørselen."); }
    finally { setBusy(false); }
  }
  return <main className="gw-public"><div className="gw-public-brand"><span>V</span><div><strong>VEDØY GROWTH</strong><small>Enklere arbeid, tydeligere fremdrift</small></div></div><section className="gw-public-card studio-panel"><small>KUNDEPORTAL</small><h1>Hva trenger dere hjelp med?</h1><p>Beskriv behovet, så vurderer teamet det og følger opp på e-post.</p>{sent ? <div className="gw-public-success" role="status"><strong>Takk, forespørselen er sendt.</strong><span>Teamet vurderer den før det blir avtalt arbeid eller levering.</span></div> : <form onSubmit={submit}><label>Navn<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label><label>E-post<input type="email" name="email" autoComplete="email" required /></label><label>Emne<input name="subject" required minLength={3} maxLength={160} placeholder="For eksempel: Jeg har glemt passordet" /></label><label>Beskriv behovet<textarea name="details" required minLength={8} maxLength={3000} rows={5} /></label><label className="gw-honeypot" aria-hidden="true">Nettsted<input name="website" tabIndex={-1} autoComplete="off" /></label>{error && <p className="gw-alert" role="alert">{error}</p>}<button className="button button--dark" disabled={busy}>{busy ? "Sender …" : "Send forespørsel"}</button><p className="gw-public-note">Innsendingen er ikke en bekreftelse på pris, kapasitet eller leveringstid.</p></form>}</section><footer>«Enda en app eller tjeneste? Eller mindre?»</footer></main>;
}
