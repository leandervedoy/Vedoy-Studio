"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";

type Reaction = "liked" | "did-not-like";
type Reveal = "questions" | "comment" | null;
type PromptPreference = "site" | "all";
type Question = { id: string; label: string; options: readonly string[] };
type Props = {
  verifiedForComments: boolean;
  signedIn: boolean;
  promptsDisabled: boolean;
  questions: readonly [Question, Question, Question, Question];
  reactToArticle: (reaction: Reaction) => Promise<void>;
  sendPrivateFeedback: (answers: Record<string, string>) => Promise<void>;
  sendPublicComment: (input: { body: string; hideName: boolean }) => Promise<void>;
  requestIdentityCheck: () => void;
  disablePrompts: (scope: PromptPreference) => Promise<void>;
  showPrivacySettings: () => void;
};

export function ArticleFeedback(props: Props) {
  const id = useId();
  const [area, setArea] = useState<Reveal>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [reaction, setReaction] = useState<Reaction>();
  const [hidden, setHidden] = useState(false);
  const [hideName, setHideName] = useState(true);

  async function run(action: () => Promise<void>, confirmation: string) {
    if (pending) return false;
    setPending(true);
    setNotice("");
    try { await action(); setNotice(confirmation); return true; }
    catch { setNotice("Det gikk ikke å lagre. Prøv igjen."); return false; }
    finally { setPending(false); }
  }

  async function privateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answers: Record<string, string> = {};
    for (const q of props.questions) {
      const answer = form.get(q.id);
      if (typeof answer === "string" && q.options.includes(answer)) answers[q.id] = answer;
    }
    if (!Object.keys(answers).length) { setNotice("Velg minst ett svar før du sender."); return; }
    if (await run(() => props.sendPrivateFeedback(answers), "Takk for tilbakemeldingen. Den blir ikke publisert.")) setArea(null);
  }

  async function publicSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Never trust this prop as server-side authorization.
    if (!props.verifiedForComments) return;
    const body = String(new FormData(event.currentTarget).get("body") ?? "").trim();
    if (!body || body.length > 2500) return;
    if (await run(() => props.sendPublicComment({body, hideName}), "Kommentaren er sendt til moderering.")) setArea(null);
  }

  return <section aria-labelledby={id}>
    <h2 id={id}>Hva syntes du om artikkelen?</h2>
    <div aria-label="Reaksjon">
      <button type="button" disabled={pending} aria-pressed={reaction==="liked"} onClick={async () => { if(await run(() => props.reactToArticle("liked"),"Reaksjonen er lagret.")) setReaction("liked"); }}>👍 Likte artikkelen</button>
      <button type="button" disabled={pending} aria-pressed={reaction==="did-not-like"} onClick={async () => { if(await run(() => props.reactToArticle("did-not-like"),"Reaksjonen er lagret.")) setReaction("did-not-like"); }}>👎 Likte den ikke</button>
    </div>
    {!hidden && !props.promptsDisabled && <div>
      <button type="button" aria-label="Lukk spørreundersøkelsen nå" onClick={() => {setHidden(true);setArea(null);}}>×</button>
      <button type="button" aria-expanded={area==="questions"} onClick={() => setArea(area==="questions"?null:"questions")}>Gi privat tilbakemelding</button>
      <details><summary>Innstillinger for spørreundersøkelser</summary>
        <button type="button" disabled={pending} onClick={async () => {if(await run(() => props.disablePrompts("site"),"Spørreundersøkelser er slått av her.")){setHidden(true);setArea(null);}}}>Ikke vis på dette nettstedet igjen</button>
        {props.signedIn && <button type="button" disabled={pending} onClick={async () => {if(await run(() => props.disablePrompts("all"),"Spørreundersøkelser er slått av på tilknyttede nettsteder.")){setHidden(true);setArea(null);}}}>Slå av på alle tilknyttede Vedøy-nettsteder</button>}
      </details>
    </div>}
    <button type="button" aria-expanded={area==="comment"} aria-describedby={`${id}-id-requirement`} onClick={() => setArea(area==="comment"?null:"comment")}>Skriv offentlig kommentar</button>
    <p id={`${id}-id-requirement`}>Krever én gangs BankID-verifisering, også hvis du publiserer uten navn.</p>
    {area==="questions" && !hidden && !props.promptsDisabled &&
      <form onSubmit={privateSubmit}>
        {props.questions.map(q => <fieldset key={q.id}>
          <legend>{q.label}</legend>
          {q.options.map(option => <label key={option}><input type="radio" name={q.id} value={option}/>{option}</label>)}
        </fieldset>)}
        <button disabled={pending} type="submit">Send privat tilbakemelding</button>
      </form>}
    {area==="comment" && (!props.verifiedForComments ? <div>
      <p>Bekreft identiteten før du begynner å skrive. Andre lesere ser ikke navnet ditt hvis du velger å publisere uten navn.</p>
      <button type="button" onClick={props.requestIdentityCheck}>Bekreft identiteten</button>
      <button type="button" onClick={() => setArea(null)}>Avbryt</button>
    </div> : <form onSubmit={publicSubmit}>
      <label>Kommentar<textarea required maxLength={2500} name="body" /></label>
      <label><input type="checkbox" checked={hideName} onChange={e => setHideName(e.currentTarget.checked)} /> Publiser uten navn</label>
      <p>Vedøy kan knytte kommentaren til kontoen din for moderering og sikkerhet.</p>
      <button disabled={pending} type="submit">Send til moderering</button>
    </form>)}
    <button type="button" onClick={props.showPrivacySettings}>Data og personvern</button>
    <p role="status">{notice}</p>
  </section>;
}
