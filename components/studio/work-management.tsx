"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { routines } from "@/lib/work-routines";
import { WorkFocus } from "./work-focus";
import { WorkTaskFields } from "./work-task-fields";

type Project = { revision: string; revenueNok: string | null; directCostNok: string | null; id: string; name: string; description: string; requestToken: string; status: string; createdAt: string };
type Task = { canEdit: boolean; revision: string; id: string; projectId: string | null; title: string; details: string; department: string; visibility: "organization" | "department"; assigneeEmail: string; priority: string; status: "todo" | "doing" | "done"; dueDate: string | null; tag: string; estimatedCostNok: number; estimatedValueNok: number; estimatedHours: number };
type RequestItem = { id: string; projectId: string | null; customerName: string; customerEmail: string; subject: string; details: string; department: string; status: string; assignedTo: string | null; taskId: string | null; createdAt: string };
type Data = { projects: Project[]; tasks: Task[]; requests: RequestItem[]; department?: string; canReview?: boolean };
type Tab = "focus" | "overview" | "tasks" | "projects" | "requests";
const empty: Data = { projects: [], tasks: [], requests: [] };
const priorityLabels: Record<string, string> = { critical: "Kritisk", high: "Høy", normal: "Normal", low: "Lav" };
const statusLabels = { todo: "Ikke startet", doing: "Pågår", done: "Fullført" };

export function WorkManagement() {
  const [data, setData] = useState<Data>(empty);
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<"task" | "project" | "request" | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [routineId, setRoutineId] = useState("");
  const routine = routines.find(r => r.id === routineId);
  const [editing, setEditing] = useState<Task | null>(null);
  function editTask(task: Task) { setEditing(task); setDialog("task"); }
  const [query, setQuery] = useState("");

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/studio/work", { cache: "no-store" });
      const payload = await response.json() as Data & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Kunne ikke laste arbeidsflaten.");
      setData(payload);
      return true;
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Kunne ikke laste arbeidsflaten."); return false; }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const projectName = useMemo(() => new Map(data.projects.map(project => [project.id, project.name])), [data.projects]);
  const openTasks = data.tasks.filter(task => task.status !== "done");
  const score = (task: Task) => {
    const priority = { critical: 2.4, high: 1.7, normal: 1, low: 0.7 }[task.priority] || 1;
    const days = task.dueDate ? (new Date(`${task.dueDate}T23:59:59`).getTime() - Date.now()) / 86400000 : Infinity;
    const urgency = days < 0 ? 1.6 : days <= 2 ? 1.3 : 1;
    return (task.estimatedValueNok - task.estimatedCostNok) / Math.max(task.estimatedHours, 0.25) * priority * urgency;
  };
  const inactiveProjects = new Set(data.projects.filter(p => p.status !== "active").map(p => p.id));
  const orderedTasks = openTasks.filter(t => !t.projectId || !inactiveProjects.has(t.projectId)).sort((a, b) => Number(b.priority === "critical") - Number(a.priority === "critical") || Number(b.estimatedValueNok > 0) - Number(a.estimatedValueNok > 0) || score(b) - score(a));
  const bestValue = orderedTasks[0];
  const pendingRequests = data.requests.filter(item => item.status === "pending");
  const visibleTasks = data.tasks.filter(task => (!statusFilter || task.status === statusFilter) && `${task.title} ${task.tag} ${task.department} ${task.assigneeEmail} ${projectName.get(task.projectId || "") || ""}`.toLocaleLowerCase("nb-NO").includes(query.toLocaleLowerCase("nb-NO")));

  async function send(payload: Record<string, unknown>, method = "POST") {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/studio/work", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Lagringen feilet.");
      setDialog(null);
      if (tab !== "focus") setNotice("Oppdatert i Growth.");
      return await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Lagringen feilet."); return false; }
    finally { setBusy(false); }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    void send({ ...values, kind: dialog, ...(dialog === "task" && editing ? { id: editing.id, revision: editing.revision } : {}) });
  }

  return <div className="growth-work">
    <div className="gw-toolbar"><div className="gw-tabs" role="tablist" aria-label="Arbeidsflate">{([ ["overview", "Oversikt"], ["focus", "Fokus"], ["tasks", "Oppgaver"], ["projects", "Prosjekter"], ["requests", `Kundebehov${pendingRequests.length ? ` · ${pendingRequests.length}` : ""}`] ] as [Tab, string][]).map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>{label}</button>)}</div><div className="gw-actions"><button className="button button--ghost" type="button" onClick={() => setDialog("request")}>+ Kundeforespørsel</button><button className="button button--dark" type="button" onClick={() => { setEditing(null); setRoutineId(""); setDialog(tab === "projects" ? "project" : "task"); }}>+ {tab === "projects" ? "Prosjekt" : "Oppgave"}</button></div></div>
    {error && <div className="gw-alert" role="alert">{error}</div>}{notice && <div className="gw-notice" role="status">{notice}</div>}
    {loading ? <div className="studio-panel gw-loading">Henter Growth-arbeidsflaten …</div> : <>
      <div hidden={tab !== "focus"}><WorkFocus tasks={data.tasks} orderedTasks={orderedTasks} projects={projectName} busy={busy} update={(id, status) => send({ kind: "task", id, status }, "PATCH")} /></div>
      {tab === "overview" && <>
        <section className="gw-stats"><article><small>Aktive prosjekter</small><strong>{data.projects.filter(p => p.status === "active").length}</strong><span>{data.projects.length} totalt</span></article><article><small>Åpne oppgaver</small><strong>{openTasks.length}</strong><span>{data.tasks.length - openTasks.length} fullført</span></article><article><small>Kundebehov til vurdering</small><strong>{pendingRequests.length}</strong><span>Vurder før du lover levering</span></article><article><small>Oppgaver med verdimål</small><strong>{openTasks.filter(t => t.estimatedValueNok > 0).length}</strong><span>Estimater, ikke garantert inntekt</span></article></section>
        <section className="gw-grid"><article className="studio-panel gw-panel gw-next"><div className="gw-panel-heading"><div><small>NESTE GODE STEG</small><h2>{bestValue ? bestValue.title : "Gi arbeidet en retning"}</h2></div>{bestValue && <span className={`gw-priority gw-priority--${bestValue.priority}`}>{priorityLabels[bestValue.priority] || bestValue.priority}</span>}</div>{bestValue ? <><p>{bestValue.details || "Ingen tilleggsbeskrivelse."}</p><div className="gw-value"><strong>{new Intl.NumberFormat("nb-NO").format(bestValue.estimatedValueNok)} kr</strong><span>estimert verdi · {bestValue.estimatedHours} t</span><b>{new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 }).format((bestValue.estimatedValueNok - bestValue.estimatedCostNok) / Math.max(bestValue.estimatedHours, 0.25))} kr / time etter direkte kostnader</b></div><div className="gw-task-meta"><span>{projectName.get(bestValue.projectId || "") || "Uten prosjekt"}</span><span>{bestValue.department}</span><span>{bestValue.dueDate ? `Frist ${new Date(`${bestValue.dueDate}T12:00:00`).toLocaleDateString("nb-NO")}` : "Ingen frist"}</span></div><button className="button button--dark" type="button" onClick={() => void send({ kind: "task", id: bestValue.id, status: bestValue.status === "todo" ? "doing" : "done" }, "PATCH")}>{bestValue.status === "todo" ? "Start oppgaven" : "Marker ferdig"}</button></> : <p>Opprett oppgaver med tidsbruk og forventet verdi for å se hva som kan være verdt å prioritere.</p>}</article>
          <article className="studio-panel gw-panel"><div className="gw-panel-heading"><div><small>ARBEID I BEVEGELSE</small><h2>Statusfordeling</h2></div></div>{(["todo", "doing", "done"] as const).map(status => { const count = data.tasks.filter(t => t.status === status).length; const width = data.tasks.length ? `${Math.max(count ? 6 : 0, count / data.tasks.length * 100)}%` : "0%"; return <div className="gw-progress-row" key={status}><div><span>{statusLabels[status]}</span><b>{count}</b></div><i><b style={{ width }} /></i></div>; })}<div className="gw-progress-foot">Kritiske oppgaver kommer først. Deretter vektes estimert verdi etter direkte kostnader per time, prioritet og frist. Verdi og tidsbruk er teamets egne estimater.</div></article></section>
        <section className="studio-panel gw-panel gw-recent"><div className="gw-panel-heading"><div><small>OPPGAVER</small><h2>Nylig arbeid</h2></div><button className="text-link" type="button" onClick={() => setTab("tasks")}>Se alle</button></div><TaskList onEdit={editTask} tasks={openTasks.slice(0, 5)} projectName={projectName} onStatus={(task, status) => void send({ kind: "task", id: task.id, status }, "PATCH")} /></section>
      </>}
      {tab === "tasks" && <section className="studio-panel gw-panel"><div className="gw-list-toolbar"><div><small>PLANLEGG OG FØLG OPP</small><h2>Oppgaver ({data.tasks.length})</h2></div><label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">Alle</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Søk etter oppgave, team eller prosjekt" aria-label="Søk etter oppgave, team eller prosjekt" /></div><TaskList onEdit={editTask} tasks={visibleTasks} projectName={projectName} onStatus={(task, status) => void send({ kind: "task", id: task.id, status }, "PATCH")} /></section>}
      {tab === "projects" && <section className="studio-panel gw-panel"><div className="gw-panel-heading"><div><small>ARBEID SOM HENGER SAMMEN</small><h2>Prosjekter ({data.projects.length})</h2></div></div>{data.projects.length ? <div className="gw-project-list">{data.projects.map(project => <article key={project.id}><div><strong>{project.name}</strong><p>{project.description || "Ingen beskrivelse."}</p>{project.status === "active" && <><a className="gw-intake-link" href={`/work-request/${project.requestToken}`} target="_blank" rel="noreferrer">Åpne kundeforespørsel ↗</a><button className="gw-copy-link" type="button" onClick={() => { void navigator.clipboard.writeText(`${window.location.origin}/work-request/${project.requestToken}`).then(() => setNotice("Koblingslenken er kopiert.")); }}>Kopier delbar lenke</button></>}{data.canReview && <ProjectAccounts key={JSON.stringify([project.status, project.revenueNok, project.directCostNok])} project={project} busy={busy} save={values => void send({ ...values, kind: "project", id: project.id, revision: project.revision }, "PATCH")} />}</div><span>{data.tasks.filter(task => task.projectId === project.id && task.status !== "done").length} åpne oppgaver</span><span className="gw-project-state">{project.status === "active" ? "Aktiv" : project.status === "paused" ? "På pause" : "Fullført"}</span></article>)}</div> : <p className="gw-empty">Ingen interne prosjekter ennå. Opprett et prosjekt for å samle relaterte oppgaver. Hvert prosjekt får en egen lenke kunden kan bruke til å sende inn behov.</p>}</section>}
      {tab === "requests" && <section className="studio-panel gw-panel"><div className="gw-panel-heading"><div><small>KUNDEBEHOV</small><h2>Vurdering før tildeling</h2></div></div>{data.requests.length ? <div className="gw-request-list">{data.requests.map(item => <article key={item.id}><div className="gw-request-head"><div><strong>{item.subject}</strong><span>{item.customerName} · <a href={`mailto:${item.customerEmail}`}>{item.customerEmail}</a></span></div><b className={`gw-request-state gw-request-state--${item.status}`}>{item.status === "pending" ? "Venter" : item.status === "approved" ? "Godkjent" : item.status === "rejected" ? "Avslått" : item.status}</b></div><p>{item.details || "Ingen detaljer."}</p><div className="gw-task-meta"><span>{projectName.get(item.projectId || "") || "Uten prosjekt"}</span><span>{item.department}</span><span>{new Date(item.createdAt).toLocaleDateString("nb-NO")}</span></div>{data.canReview && item.status === "pending" && <form className="gw-approve" onSubmit={e => { e.preventDefault(); void send({ kind: "request", id: item.id, status: "approved", assignedTo: new FormData(e.currentTarget).get("assignedTo") }, "PATCH"); }}><input name="assignedTo" type="email" placeholder="Tildel til (valgfritt e-post)" aria-label="E-post til den ansatte som får oppgaven" /><button className="button button--dark" disabled={busy}>Godkjenn og opprett oppgave</button><button className="button button--ghost" type="button" disabled={busy} onClick={() => void send({ kind: "request", id: item.id, status: "rejected" }, "PATCH")}>Avslå</button></form>}{item.taskId && <span className="gw-task-created">Oppgave er opprettet</span>}</article>)}</div> : <p className="gw-empty">Ingen kundeforespørsler er registrert.</p>}</section>}
    </>}
    {dialog && <div className="gw-dialog-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setDialog(null); }}><section className="gw-dialog studio-panel" role="dialog" aria-modal="true" aria-labelledby="gw-dialog-title"><div className="gw-dialog-head"><div><small>{dialog === "task" ? (editing ? "REDIGER OPPGAVE" : "NY OPPGAVE") : dialog === "project" ? "NYTT PROSJEKT" : "KUNDEHENVENDELSE"}</small><h2 id="gw-dialog-title">{dialog === "task" ? (editing ? "Endre oppgaven" : "Gjør neste steg tydelig") : dialog === "project" ? "Samle arbeidet" : "Registrer et behov"}</h2></div><button className="icon-button" type="button" aria-label="Lukk" onClick={() => setDialog(null)}>×</button></div>
      <form onSubmit={create}>
        {dialog === "project" ? <><label>Start med en arbeidsmal<select name="routineId" value={routineId} onChange={e => setRoutineId(e.target.value)}><option value="">Tomt prosjekt</option>{routines.map(r => <option key={r.id} value={r.id}>{r.sector} · {r.title}</option>)}</select></label>{routine && <ol>{routine.steps.map(step => <li key={step.title}>{step.title} · {step.hours} t</li>)}</ol>}<label>Prosjektnavn<input name="name" required minLength={2} maxLength={120} placeholder="Kundens bestillingsside" /></label><label>Hva skal oppnås?<textarea name="description" maxLength={1000} rows={3} /></label></> : dialog === "task" ? <><WorkTaskFields task={editing} department={data.department || "Generelt"} tags={data.tasks.map(task => task.tag)} /><label>Prosjekt<select name="projectId" defaultValue={editing?.projectId || ""}><option value="">Uten prosjekt</option>{data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="gw-form-grid"><label>Synlig for<select name="visibility" defaultValue={editing?.visibility || "organization"}><option value="organization">Hele virksomheten</option><option value="department">Kun avdelingen</option></select></label><label>Frist<input type="date" name="dueDate" defaultValue={editing?.dueDate || ""} /></label><label>Ansvarlig e-post<input name="assigneeEmail" type="email" defaultValue={editing?.assigneeEmail || ""} /></label><label>Forventet verdi (NOK)<input name="estimatedValueNok" type="number" min="0" step="1" max="100000000" defaultValue={editing?.estimatedValueNok || 0} /></label></div><p className="gw-form-help">Verdien er et internt estimat som hjelper teamet å prioritere. Den er ikke en inntektsgaranti.</p></> : <><label>Kunde / kontakt<input name="customerName" required minLength={2} maxLength={120} /></label><label>E-post<input name="customerEmail" required type="email" /></label><label>Emne<input name="subject" required minLength={3} maxLength={160} /></label><label>Knytt til prosjekt<select name="projectId"><option value="">Uten prosjekt</option>{data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Avdeling som bør vurdere<input name="department" maxLength={100} defaultValue={data.department || "Generelt"} /></label><label>Beskrivelse<textarea name="details" maxLength={3000} rows={4} /></label></>}
        {error && <p className="gw-alert" role="alert">{error}</p>}<div className="gw-dialog-actions"><button className="button button--ghost" type="button" onClick={() => setDialog(null)}>Avbryt</button><button className="button button--dark" disabled={busy}>{busy ? "Lagrer …" : dialog === "request" ? "Registrer behov" : dialog === "project" ? "Opprett prosjekt" : editing ? "Lagre endringer" : "Opprett oppgave"}</button></div>
      </form>
    </section></div>}
    <p className="gw-privacy">Oppgaver vises bare for tilgangsberettigede brukere i egen Growth-virksomhet. Kundebehov må godkjennes før de blir interne oppgaver.</p>
  </div>;
}

function TaskList({ tasks, projectName, onStatus, onEdit }: { onEdit: (task: Task) => void; tasks: Task[]; projectName: Map<string, string>; onStatus: (task: Task, status: Task["status"]) => void }) {
  if (!tasks.length) return <p className="gw-empty">Ingen oppgaver her ennå. Opprett en oppgave for å komme i gang.</p>;
  return <div className="gw-task-list">{tasks.map(task => <article key={task.id}><div className="gw-task-main"><span className={`gw-priority gw-priority--${task.priority}`}>{priorityLabels[task.priority] || task.priority}</span><strong>{task.title}</strong>{task.tag && <small>{task.tag}</small>}<p>{task.details || "Ingen beskrivelse."}</p><div className="gw-task-meta"><span>{projectName.get(task.projectId || "") || "Uten prosjekt"}</span><span>{task.department}{task.visibility === "department" ? " · avdeling" : " · hele virksomheten"}</span><span>{task.assigneeEmail || "Ikke tildelt"}</span><span>{task.dueDate ? `Frist ${new Date(`${task.dueDate}T12:00:00`).toLocaleDateString("nb-NO")}` : "Ingen frist"}</span></div></div><div className="gw-task-side"><strong>{new Intl.NumberFormat("nb-NO").format(task.estimatedValueNok)} kr</strong><small>estimat · {task.estimatedHours} t</small>{task.canEdit && <button className="text-link" type="button" onClick={() => onEdit(task)}>Rediger</button>}<select aria-label={`Status for ${task.title}`} value={task.status} onChange={e => onStatus(task, e.target.value as Task["status"])}><option value="todo">Ikke startet</option><option value="doing">Pågår</option><option value="done">Fullført</option></select></div></article>)}</div>;
}

function ProjectAccounts({ project, busy, save }: {
  project: Project;
  busy: boolean;
  save: (values: Record<string, FormDataEntryValue>) => void;
}) {
  const contribution = Number(project.revenueNok) - Number(project.directCostNok);
  return <details className="gw-accounts">
    <summary>Prosjektoppgjør · {contribution.toLocaleString("nb-NO")} kr i dekningsbidrag</summary>
    <form onSubmit={event => {
      event.preventDefault();
      if (!busy) save(Object.fromEntries(new FormData(event.currentTarget)));
    }}>
      <label>Registrert inntekt uten mva. (kr)<input name="revenueNok" type="number" min="0" max="999999999999.99" step="0.01" required defaultValue={project.revenueNok ?? "0"} /></label>
      <label>Registrerte direkte kostnader uten mva. (kr)<input name="directCostNok" type="number" min="0" max="999999999999.99" step="0.01" required defaultValue={project.directCostNok ?? "0"} /></label>
      <label>Prosjektstatus<select name="status" defaultValue={project.status}><option value="active">Aktiv</option><option value="paused">På pause</option><option value="done">Fullført</option></select></label>
      <small>Kundeskjemaet tar imot henvendelser mens prosjektet er aktivt.</small>
      <button type="submit" className="button button--dark" disabled={busy}>Lagre oppgjør</button>
    </form>
  </details>;
}
