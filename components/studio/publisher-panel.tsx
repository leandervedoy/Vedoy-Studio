"use client";
import { useEffect, useState } from "react";

type Connection = { configured: boolean; connected: boolean; scopes?: string; error?: string };
export function PublisherPanel() {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch("/api/studio/marketing/tiktok", { cache: "no-store" })
      .then(async (response) => response.json() as Promise<Connection>)
      .then(setConnection)
      .catch(() => setConnection({ configured: false, connected: false, error: "Status unavailable" }));
  }, []);
  async function sendDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/studio/marketing/tiktok/drafts", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl })
      });
      const data = await response.json() as { error?: string; message?: string };
      setMessage(response.ok ? (data.message ?? "Utkast sendt til TikTok.") : (data.error ?? "Kunne ikke sende utkast."));
      if (response.ok) setVideoUrl("");
    } catch {
      setMessage("Nettverksfeil. Prøv igjen senere.");
    } finally {
      setBusy(false);
    }
  }
  const channels = [
    { name: "TikTok", available: true },
    { name: "Instagram", available: false },
    { name: "Facebook", available: false },
    { name: "Threads", available: false },
    { name: "LinkedIn", available: false },
    { name: "YouTube", available: false }
  ];
  return <section className="dashboard-grid">
    <article className="studio-panel studio-panel--large">
      <div className="panel-heading"><div><small>VEDOY PUBLISHER</small><h2>Koble til sosiale medier</h2></div></div>
      <p>Koble organisasjonens egne kontoer til Vedoy Publisher med sikker pålogging. Bedriften trenger ingen API-nøkler.</p>
      <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>{channels.map(channel => <div key={channel.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 12, border: "1px solid #6b728055", borderRadius: 10 }}><strong>{channel.name}</strong>{channel.available ? (connection?.connected ? <span>Tilkoblet</span> : connection?.configured ? <a className="button button--dark" href="/api/studio/marketing/tiktok/connect">Koble til</a> : <span>Venter på plattformgodkjenning</span>) : <span>Ikke tilgjengelig ennå</span>}</div>)}</div>
      <p>Send en video til TikTok-innboksen som utkast. Du åpner deretter TikTok for å redigere og publisere selv.</p>
      <p aria-live="polite">{!connection ? "Kontrollerer TikTok …" : !connection.configured ? "TikTok-integrasjonen er ikke aktivert av Vedøy ennå." : connection.connected ? "TikTok-konto tilkoblet." : "TikTok er ikke koblet til."}</p>
      
      {connection?.connected && <form onSubmit={sendDraft} style={{ display: "grid", gap: 12, marginTop: 16 }}>
        <label htmlFor="tiktok-video-url">MP4-video fra verifisert domene</label>
        <input id="tiktok-video-url" type="url" required maxLength={2048} placeholder="https://media.eksempel.no/video.mp4" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} />
        <button className="button button--dark" type="submit" disabled={busy || !videoUrl}>{busy ? "Sender …" : "Send til TikTok-utkast"}</button>
      </form>}
      <p role="status" aria-live="polite">{message}</p>
    </article>
    <article className="studio-panel">
      <div className="panel-heading"><div><small>PLATTFORMER</small><h2>Videre utvikling</h2></div></div>
      <p>Én arbeidsflate for godkjenning, kampanjer og publisering. Flere plattformer blir tilgjengelige når deres API-tilganger er konfigurert.</p>
      <p><strong>Sikkerhet:</strong> Kun administratorer kan koble til TikTok eller sende videoer. Tilgangstokener lagres kryptert på serveren.</p>
      <p><strong>Begrensning:</strong> TikTok-utkast er ikke automatisk offentlig publisering.</p>
    </article>
  </section>;
}
