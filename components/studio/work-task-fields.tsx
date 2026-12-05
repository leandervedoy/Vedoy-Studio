"use client";

import { useState } from "react";
import { routines, type RoutineStep } from "@/lib/work-routines";

type EditableTask = { title: string; tag: string; details: string; department: string; priority: string; estimatedHours: number; estimatedCostNok: number };
export function WorkTaskFields({ department, tags, task }: { department: string; tags: string[]; task?: EditableTask | null }) {
  const [sector, setSector] = useState("");
  const [title, setTitle] = useState(task?.title || "");
  const [tag, setTag] = useState(task?.tag || "");
  const [details, setDetails] = useState(task?.details || "");
  const [team, setTeam] = useState(task?.department || department);
  const [priority, setPriority] = useState(task?.priority || "normal");
  const [hours, setHours] = useState(String(task?.estimatedHours ?? 1));
  const steps = routines.filter(r => !sector || r.sector === sector).flatMap(r => r.steps);
  const suggestions = steps.filter(s => (s.title + " " + s.tag).toLocaleLowerCase("nb").includes(title.trim().toLocaleLowerCase("nb"))).slice(0, 6);

  function apply(step: RoutineStep) {
    setTitle(step.title);
    setTag(step.tag);
    setDetails(step.details);
    setTeam(step.department);
    setPriority(step.priority);
    setHours(String(step.hours));
  }

  return <>
    <label>Bransje for forslag<select value={sector} onChange={e => setSector(e.target.value)}>
      <option value="">Alle bransjer</option>
      {Array.from(new Set(routines.map(r => r.sector))).map(s => <option key={s}>{s}</option>)}
    </select></label>
    <label>Oppgave<input required minLength={3} maxLength={160} name="title" value={title} onChange={e => setTitle(e.target.value)} /></label>
    {suggestions.length > 0 && <div className="gw-suggestions" aria-label="Oppgaveforslag">{suggestions.map(s =>
      <button key={s.title} type="button" onClick={() => apply(s)}>{s.title}</button>
    )}</div>}
    <label>Tagg<input list="gw-tags" name="tag" maxLength={60} value={tag} onChange={e => setTag(e.target.value)} placeholder="Velg eller skriv en ny tagg" /></label>
    <datalist id="gw-tags">{Array.from(new Set([...tags, ...steps.map(s => s.tag)])).filter(Boolean).sort().map(t => <option key={t} value={t} />)}</datalist>
    <label>Beskrivelse<textarea name="details" maxLength={3000} rows={3} value={details} onChange={e => setDetails(e.target.value)} /></label>
    <div className="gw-form-grid">
      <label>Avdeling<input name="department" maxLength={100} value={team} onChange={e => setTeam(e.target.value)} /></label>
      <label>Prioritet<select name="priority" value={priority} onChange={e => setPriority(e.target.value)}>
        <option value="normal">Normal</option><option value="high">Høy</option><option value="critical">Kritisk</option><option value="low">Lav</option>
      </select></label>
      <label>Estimert tidsbruk (timer)<input name="estimatedHours" type="number" required min="0.25" max="1000" step="0.25" value={hours} onChange={e => setHours(e.target.value)} /></label>
      <label>Anslått direkte kostnad (kr)<input name="estimatedCostNok" type="number" min="0" max="100000000" step="1" defaultValue={task?.estimatedCostNok ?? 0} /></label>
    </div>
  </>;
}
