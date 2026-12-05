"use client";

import { FormEvent, useMemo, useState } from "react";
import type { WorkProject, WorkTask, WorkTaskTag } from "@/lib/growth-tasks";

type Props = { initialProjects: WorkProject[]; initialTasks: WorkTask[]; initialTags: WorkTaskTag[]; databaseReady: boolean };
type Template = { title: string; tag: string; department: string; details: string; keywords: string };
const templates: Template[] = [
  { title: "Håndtere nye bestillinger", tag: "Bestillinger", department: "Drift", details: "Gå gjennom nye bestillinger, kontroller betaling og lagerstatus, og følg opp ordrene til de er sendt.", keywords: "ordre bestilling ordrebehandling utsending" },
  { title: "Føre og avstemme regnskap", tag: "Regnskap", department: "Økonomi", details: "Registrer bilag, avstem innbetalinger og utgifter, og noter det som må følges opp.", keywords: "bokføring bilag mva økonomi avstemming faktura" },
  { title: "Planlegge og publisere innhold", tag: "Innhold", department: "Markedsføring", details: "Oppdater innhold på nettsiden og planlegg publisering i kanalene bedriften bruker.", keywords: "tekst innlegg sosiale medier publisering" },
  { title: "Gjennomgå og oppdatere priser", tag: "Priser", department: "Nettbutikk", details: "Kontroller kostnader og marginer, og oppdater prisene der produktene selges.", keywords: "prising margin rabatt kostnad" },
  { title: "Følge opp kundeservice", tag: "Kundeservice", department: "Kundeservice", details: "Svar på åpne spørsmål, prioriter saker med frist og noter hva kunden trenger videre.", keywords: "kunde spørsmål support svar klage hjelp" },
  { title: "Legge til nye produkter", tag: "Nye produkter", department: "Nettbutikk", details: "Legg inn produktinformasjon, varianter, pris, lagerstatus og bilder i nettbutikken.", keywords: "produkt vare sortiment kolleksjon" },
  { title: "Forbedre SEO for produkter", tag: "SEO", department: "Markedsføring", details: "Oppdater sidetittel, metabeskrivelse, produkttekst og søkeord for relevante sider.", keywords: "søkemotor google søkeord synlighet organisk" },
  { title: "Kontrollere lagerbeholdning", tag: "Lager", department: "Drift", details: "Sjekk lagerstatus, finn varer som bør bestilles inn, og oppdater beholdningen.", keywords: "beholdning lagerstatus inventar stock" },
  { title: "Behandle retur og bytte", tag: "Retur og bytte", department: "Kundeservice", details: "Vurder returen, avklar eventuell refusjon eller bytte, og oppdater ordrestatus.", keywords: "retur bytte refusjon reklamasjon" },
  { title: "Planlegge en kampanje", tag: "Kampanjer", department: "Markedsføring", details: "Velg produkter, mål, kanal og tidsrom. Avklar kampanjepris før publisering.", keywords: "salg annonser rabatt lansering" },
  { title: "Følge opp levering og frakt", tag: "Levering", department: "Drift", details: "Kontroller forsendelser, spor forsinkelser og gi kunden oppdatert leveringsstatus.", keywords: "frakt sending sporing transport" },
  { title: "Kontrollere betalinger", tag: "Betalinger", department: "Økonomi", details: "Kontroller betalinger, avklar avvik og følg opp ubetalte ordre.", keywords: "stripe oppgjør ubetalt betaling" },
  { title: "Følge opp kundehenvendelser", tag: "Kundeoppfølging", department: "Salg", details: "Følg opp aktive kunder og potensielle kunder med tydelig neste steg.", keywords: "salg leads tilbud crm" },
  { title: "Levere avtalt kundetjeneste", tag: "Tjenesteleveranse", department: "Leveranse", details: "Fullfør avtalt arbeid, dokumenter resultatet og avklar neste steg med kunden.", keywords: "tjeneste leveranse service oppdrag konsulent" },
  { title: "Vedlikeholde nettside og booking", tag: "Nettside", department: "Utvikling", details: "Kontroller at viktige sider, skjemaer og bestillingsflyter fungerer som de skal.", keywords: "nettside booking skjema vedlikehold" },
  { title: "Oppdatere programvare og dokumentasjon", tag: "Utvikling", department: "Utvikling", details: "Planlegg forbedringer, dokumenter endringene og kontroller at de er klare for bruk.", keywords: "programvare app utvikling kode feil dokumentasjon" },
];
const departments = ["Generelt", "Drift", "Økonomi", "Nettbutikk", "Markedsføring", "Kundeservice", "Innhold", "Salg", "Leveranse", "Utvikling", "Nettverk", "Design"];
const priorityLabels: Record<WorkTask["priority"], string> = { critical: "Kritisk", high: "Høy", normal: "Normal", low: "Lav" };
function normalize(value: string) { return value.toLocaleLowerCase("nb-NO").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }

export function GrowthWorkManagement({ initialProjects, initialTasks, initialTags, databaseReady }: Props) {
  const [projects, setProjects] = useState(initialProjects);
  const [tasks, setTasks] = useState(initialTasks);
  const [tags, setTags] = useState(initialTags);
  const [view, setView] = useState<"tasks" | "projects">("tasks");
  const [dialog, setDialog] = useState<"project" | "task" | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [department, setDepartment] = useState("Generelt");
  const [priority, setPriority] = useState<WorkTask["priority"]>("normal");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const suggestions = useMemo(() => {
    const custom = tags.filter((item) => !templates.some((template) => normalize(template.tag) === normalize(item.name))).map((item) => ({ title: item.name, tag: item.name, department: item.department, details: item.details, keywords: item.name }));
    const terms = normalize(title).split(/\s+/).filter((word) => word.length > 1);
    return [...templates, ...custom].map((item) => {
      const searchText = normalize(item.title + " " + item.tag + " " + item.department + " " + item.keywords);
      const score = searchText.includes(normalize(title)) ? 100 : terms.reduce((total, term) => total + (searchText.includes(term) ? term.length : 0), 0);
      return { ...item, score };
    }).filter((item) => normalize(title).length > 1 && item.score > 0).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "nb")).slice(0, 5);
  }, [tags, title]);

  function closeDialog() { setDialog(null); setTitle(""); setDetails(""); setDepartment("Generelt"); setPriority("normal"); setSelectedTags([]); setSuggestionsOpen(false); setMessage(""); }
  function addTag(value: string) { const name = value.trim().slice(0, 50); if (name && !selectedTags.some((tag) => normalize(tag) === normalize(name))) setSelectedTags((current) => [...current, name]); setSuggestionsOpen(false); }
  function chooseSuggestion(item: Template) { addTag(item.tag); setDepartment(item.department); if (item.details) setDetails(item.details); if (!tags.some((tag) => normalize(tag.name) === normalize(item.tag))) setTitle(item.title); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const kind = dialog;
    const payload = kind === "project"
      ? { kind, name: String(form.get("name") || ""), description: String(form.get("description") || ""), status: String(form.get("status") || "active") }
      : { kind, projectId: String(form.get("projectId") || ""), title, details, department, priority, assignee: String(form.get("assignee") || ""), dueDate: String(form.get("dueDate") || ""), tags: selectedTags };
    try {
      const response = await fetch("/api/studio/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Kunne ikke lagre.");
      if (kind === "project") setProjects((current) => [data.project, ...current]);
      else { setTasks((current) => [data.task, ...current]); setTags((current) => { const next = [...current]; for (const tag of selectedTags) if (!next.some((item) => normalize(item.name) === normalize(tag))) next.push({ id: tag, name: tag, department, details, createdAt: new Date().toISOString() }); return next; }); }
      closeDialog();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Kunne ikke lagre."); }
    finally { setBusy(false); }
  }

  async function updateStatus(task: WorkTask, status: WorkTask["status"]) {
    const response = await fetch("/api/studio/tasks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: task.id, status }) });
    const data = await response.json();
    if (response.ok) setTasks((current) => current.map((item) => item.id === task.id ? data.task : item));
    else setMessage(data.error || "Kunne ikke oppdatere oppgaven.");
  }

  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  const filteredTasks = tasks.filter((task) => (task.title + " " + task.details + " " + task.department + " " + task.tags.join(" ") + " " + (projectNames.get(task.projectId) || "")).toLocaleLowerCase("nb-NO").includes(query.toLocaleLowerCase("nb-NO")));
  const openCount = tasks.filter((task) => task.status !== "done").length;

  return <section className="growth-work">
    <div className="growth-work__summary"><article><small>AKTIVE PROSJEKTER</small><strong>{projects.filter((project) => project.status === "active").length}</strong><span>{projects.length} totalt</span></article><article><small>ÅPNE OPPGAVER</small><strong>{openCount}</strong><span>{tasks.length ? Math.round((tasks.filter((task) => task.status === "done").length / tasks.length) * 100) + "% fullført" : "Start med neste konkrete steg"}</span></article><article><small>EGNE TAGGER</small><strong>{tags.length}</strong><span>Gjenbrukes på nye oppgaver</span></article></div>
    <div className="growth-work__toolbar"><div className="growth-work__tabs"><button type="button" className={view === "tasks" ? "is-active" : ""} onClick={() => setView("tasks")}>Oppgaver</button><button type="button" className={view === "projects" ? "is-active" : ""} onClick={() => setView("projects")}>Prosjekter</button></div><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={view === "tasks" ? "Søk i oppgaver og tagger" : "Søk i prosjekter"} aria-label="Søk" /><button className="button button--dark" type="button" onClick={() => setDialog(view === "projects" ? "project" : "task")}>＋ {view === "projects" ? "Nytt prosjekt" : "Ny oppgave"}</button></div>
    {message && !dialog ? <p className="growth-work__message" role="status">{message}</p> : null}
    {!databaseReady && <div className="growth-work__notice"><strong>Databasen er ikke tilkoblet.</strong><span>Legg inn prosjektdata før oppgaver kan lagres varig.</span></div>}
    {view === "projects" ? <div className="growth-work__projects">{projects.filter((project) => (project.name + " " + project.description).toLocaleLowerCase("nb-NO").includes(query.toLocaleLowerCase("nb-NO"))).map((project) => <article key={project.id}><header><div><small>{project.status === "active" ? "AKTIVT" : project.status === "planned" ? "PLANLAGT" : "PAUSET"}</small><h2>{project.name}</h2></div><span>{tasks.filter((task) => task.projectId === project.id && task.status !== "done").length} åpne</span></header><p>{project.description || "Samle mål og konkrete neste steg her."}</p><button type="button" onClick={() => { setView("tasks"); setQuery(project.name); }}>Se oppgaver →</button></article>)}{!projects.length && <p className="growth-work__empty">Ingen arbeidsprosjekter ennå. Opprett et prosjekt for å samle oppgaver og fremdrift.</p>}</div> : <div className="growth-work__list">{filteredTasks.map((task) => <article key={task.id}><div className="growth-work__task-title"><button type="button" aria-label={task.status === "done" ? "Marker som ikke startet" : "Marker som fullført"} className={task.status === "done" ? "is-done" : ""} onClick={() => void updateStatus(task, task.status === "done" ? "todo" : "done")}>{task.status === "done" ? "✓" : ""}</button><div><strong>{task.title}</strong><p>{task.details}</p><div className="growth-work__tags">{task.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div></div><div><small>PROSJEKT / AVDELING</small><strong>{projectNames.get(task.projectId) || "Ukjent prosjekt"} · {task.department}</strong></div><div><small>ANSVARLIG</small><strong>{task.assignee}</strong></div><div><small>PRIORITET / FRIST</small><strong>{priorityLabels[task.priority]} · {task.dueDate ? new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "short" }).format(new Date(task.dueDate + "T12:00:00")) : "Ingen frist"}</strong></div><select aria-label={"Status for " + task.title} value={task.status} onChange={(event) => void updateStatus(task, event.target.value as WorkTask["status"])}><option value="todo">Ikke startet</option><option value="doing">Pågår</option><option value="done">Fullført</option></select></article>)}{!filteredTasks.length && <p className="growth-work__empty">{tasks.length ? "Ingen oppgaver passer med søket." : "Ingen oppgaver ennå. Opprett en oppgave og velg forslag som passer arbeidet."}</p>}</div>}
    {dialog && <div className="growth-work__backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialog(); }}><section className="growth-work__dialog" role="dialog" aria-modal="true" aria-labelledby="growth-work-dialog-title"><header><div><small>VEDØY GROWTH · OPPFØLGING</small><h2 id="growth-work-dialog-title">{dialog === "project" ? "Nytt prosjekt" : "Ny oppgave"}</h2><p>{dialog === "project" ? "Samle mål, ansvar og neste steg." : "Beskriv arbeidet. Forslag hjelper med tagger og avdeling."}</p></div><button type="button" className="icon-button" onClick={closeDialog} aria-label="Lukk">×</button></header><form onSubmit={submit}>
      {dialog === "project" ? <><label>Prosjektnavn<input name="name" required minLength={2} maxLength={120} placeholder="For eksempel Nettbutikk" /></label><label>Beskrivelse<textarea name="description" rows={3} maxLength={2000} placeholder="Mål og ønsket resultat" /></label><label>Status<select name="status"><option value="active">Aktivt</option><option value="planned">Planlagt</option><option value="paused">Satt på vent</option></select></label></> : <>
        <label>Prosjekt<select name="projectId" required defaultValue=""><option value="" disabled>Velg prosjekt</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        {!projects.length && <p className="growth-work__notice">Opprett et prosjekt før du legger inn oppgaver.</p>}
        <label>Oppgave<input name="title" required minLength={2} maxLength={200} value={title} onChange={(event) => { setTitle(event.target.value); setSuggestionsOpen(true); }} onFocus={() => setSuggestionsOpen(true)} autoComplete="off" placeholder="Skriv for eksempel «håndtere bestillinger»" /></label>
        {suggestionsOpen && normalize(title).length > 1 && <div className="growth-work__suggestions"><div><strong>FORSLAG TIL OPPGAVE OG TAGG</strong><span>Velg et forslag eller legg til egen tagg</span></div>{suggestions.map((item) => <button type="button" key={item.tag + item.title} onClick={() => chooseSuggestion(item)}><span><strong>{item.title}</strong><small>{item.department} · tagg: {item.tag}</small></span><b>+</b></button>)}{!selectedTags.some((tag) => normalize(tag) === normalize(title)) && <button type="button" className="growth-work__create-tag" onClick={() => addTag(title)}>＋ Opprett ny tagg «{title.trim().slice(0, 36)}{title.trim().length > 36 ? "…" : ""}»</button>}</div>}
        <div className="growth-work__tag-field"><span>KATEGORI-TAGGER</span>{selectedTags.length ? selectedTags.map((tag) => <button type="button" key={tag} onClick={() => setSelectedTags((current) => current.filter((item) => item !== tag))}>{tag} ×</button>) : <p>Tagger gjør det enklere å samle samme type arbeid.</p>}</div>
        <label>Beskrivelse<textarea name="details" rows={3} maxLength={4000} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Kort kontekst eller forventet resultat" /></label>
        <div className="growth-work__form-row"><label>Avdeling<select value={department} onChange={(event) => setDepartment(event.target.value)}>{departments.map((item) => <option key={item}>{item}</option>)}</select></label><label>Prioritet<select value={priority} onChange={(event) => setPriority(event.target.value)}><option value="normal">Normal</option><option value="critical">Kritisk</option><option value="high">Høy</option><option value="low">Lav</option></select></label></div>
        <div className="growth-work__form-row"><label>Ansvarlig<input name="assignee" placeholder="Ikke tildelt" /></label><label>Frist<input name="dueDate" type="date" /></label></div>
      </>}
      {message && dialog ? <p className="growth-work__message" role="alert">{message}</p> : null}
      <footer><button type="button" className="button button--ghost" onClick={closeDialog}>Avbryt</button><button className="button button--dark" disabled={busy || (dialog === "task" && !projects.length)}>{busy ? "Lagrer …" : dialog === "project" ? "Opprett prosjekt" : "Opprett oppgave"}</button></footer>
    </form></section></div>}
  </section>;
}
