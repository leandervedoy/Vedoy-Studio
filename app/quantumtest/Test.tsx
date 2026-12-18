"use client";
import {useState, type FormEvent} from "react";

const results = {
  confirmed:["Hybrid støtte bekreftet","Forbindelsen brukte TLS 1.3 med X25519MLKEM768. Be leverandøren sjekke om beskyttelsen også gjelder videre til den underliggende serveren."],
  unconfirmed:["Hybrid støtte ikke bekreftet","Vanlig TLS 1.3 fungerte, men forsøket med X25519MLKEM768 lyktes ikke. Prøv igjen eller spør leverandøren om denne innstillingen."],
  unknown:["Ingen konklusjon","Vi fikk ingen gyldig TLS 1.3-forbindelse. Sjekk domenet og sertifikatet, og prøv igjen senere."]
};
type Report = {host:string;status:keyof typeof results;at:string};

export default function Test() {
  const [report,setReport]=useState<Report>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const message=encodeURIComponent("Hei Vedøy Studio! Jeg ønsker hjelp med QuantumTest"+(report ? " for "+report.host+". Resultat fra testen – "+results[report.status][0] : "")+". Kan dere kontakte meg?");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy) return;
    const value=String(new FormData(event.currentTarget).get("url")).trim();
    setReport(undefined);
    setError("");
    let url;
    try {
      url=new URL(/^https?:\/\//i.test(value)?value:"https://"+value);
      if(!url.hostname.includes(".") || url.username || url.password || url.port) throw Error();
    } catch {setError("Skriv inn et domenenavn, for eksempel vedoystudio.no.");return}
    setBusy(true);
    try {
      const response=await fetch("/api/quantumtest",{method:"POST",headers:{"x-quantum-domain":url.hostname},signal:AbortSignal.timeout(14000)});
      const data=await response.json();
      if(response.ok && Object.hasOwn(results,data.status)) setReport(data);
      else setError(data.error || "Prøv igjen om litt.");
    } catch {setError("Fikk ikke svar fra testen. Prøv igjen senere.")}
    finally {setBusy(false)}
  }
  return <>
    <form onSubmit={submit}>
      <label htmlFor="qt-url">Nettadresse</label>
      <div><input id="qt-url" required maxLength={512} type="text" inputMode="url" autoCapitalize="none" spellCheck={false} name="url" placeholder="dinbedrift.no" readOnly={busy} onChange={()=>{setError("");setReport(undefined)}}/>
      <button disabled={busy}>{busy?"Tester …":"Test gratis →"}</button></div>
    </form>
    <p className="qt-note">Test bare domener du har tillatelse til å sjekke. Kun domenenavnet sendes til testen. Vi sjekker ett offentlig IPv4-endepunkt på port 443. Resultatet gjelder denne forbindelsen og sier ingenting om lagrede data, signaturer eller interne systemer.</p>
    <div aria-live="polite">
      {error && <p role="alert">{error}</p>}
      {report && <div className="qt-report"><strong>{results[report.status][0]}</strong><p>{report.host} · {new Date(report.at).toLocaleString("nb-NO")}</p><p>{results[report.status][1]}</p></div>}
    </div>
    <nav aria-label="Kontakt Vedøy Studio">
      <a href={"sms:+4745917041?body="+message}>Åpne SMS-utkast</a>
      <a href={"mailto:leander@vedoystudio.no?subject=QuantumTest&body="+message}>E-post</a>
      <a href="tel:+4745917041">Ring 459 17 041</a>
    </nav>
    {report && <p className="qt-note">SMS- og e-postutkastet inkluderer domenet og resultatet. Du velger selv om du vil sende det.</p>}
  </>;
}
