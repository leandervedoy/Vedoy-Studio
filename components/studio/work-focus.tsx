"use client";

import { useEffect, useRef, useState } from "react";

type FocusTask = {
  id: string;
  title: string;
  details: string;
  status: "todo" | "doing" | "done";
  projectId: string | null;
  estimatedHours: number;
};

type Props = {
  tasks: FocusTask[];
  orderedTasks: FocusTask[];
  projects: Map<string, string>;
  busy: boolean;
  update: (id: string, status: FocusTask["status"]) => Promise<boolean>;
};

export function WorkFocus({ tasks, orderedTasks, projects, busy, update }: Props) {
  const [minutes, setMinutes] = useState(0);
  const [selected, setSelected] = useState("");
  const [active, setActive] = useState("");
  const [finished, setFinished] = useState("");
  const [paused, setPaused] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const pending = useRef(false);
  const task = tasks.find(item => item.id === (finished || active));
  const options = orderedTasks.filter(item => !minutes || Number(item.estimatedHours) * 60 <= minutes);
  const choice = options.find(item => item.id === selected) ?? options[0];
  const isDone = task?.status === "done";
  const project = task?.projectId ? projects.get(task.projectId) : undefined;
  const peers = project ? tasks.filter(item => item.projectId === task?.projectId) : [];
  const done = peers.filter(item => item.status === "done").length;

  useEffect(() => {
    if (mounted.current) heading.current?.focus();
    mounted.current = true;
  }, [active, finished, paused]);

  async function start() {
    if (!choice || pending.current) return;
    pending.current = true;
    try {
      if (choice.status === "doing" || await update(choice.id, "doing")) {
        setActive(choice.id);
        setPaused(false);
      }
    } finally { pending.current = false; }
  }

  async function complete() {
    if (!task || pending.current) return;
    pending.current = true;
    try {
      if (await update(task.id, "done")) {
        setFinished(task.id);
        setActive("");
      }
    } finally { pending.current = false; }
  }

  function leave() {
    setActive("");
    setFinished("");
    setSelected("");
    setPaused(true);
  }

  return <section className="studio-panel gw-focus" aria-label="Fokus">
    {task ? <>
      <p className="gw-focus-label">{isDone ? "Fullført" : "I fokus"}{project && <> · {project}</>}</p>
      <h2 tabIndex={-1} ref={heading}>{isDone && <span className="gw-focus-check" aria-hidden="true">✓</span>}{task.title}</h2>
      {!isDone && task.details && <p className="gw-focus-details">{task.details}</p>}
      {project && <div className="gw-focus-progress">
        <label htmlFor="gw-project-progress">{done} av {peers.length} synlige prosjektoppgaver fullført</label>
        <progress id="gw-project-progress" max={peers.length} value={done} />
      </div>}
      <div className="gw-actions">
        {isDone ? <>
          <button className="button button--dark" type="button" onClick={leave}>Avslutt økten</button>
          <button className="button button--ghost" type="button" onClick={() => { setActive(""); setFinished(""); setSelected(""); }}>Velg ny oppgave</button>
        </> : <>
          <button className="button button--dark" type="button" disabled={busy} onClick={() => void complete()}>Marker som fullført</button>
          <button className="button button--ghost" type="button" disabled={busy} onClick={leave}>Avslutt fokus</button>
        </>}
      </div>
    </> : paused ? <>
      <h2 tabIndex={-1} ref={heading}>Fokusøkten er avsluttet</h2>
      <button className="button button--ghost" type="button" onClick={() => setPaused(false)}>Velg en oppgave</button>
    </> : <>
      <h2 tabIndex={-1} ref={heading}>Hva vil du få gjort?</h2>
      <label>Tid til rådighet<select value={minutes} onChange={event => setMinutes(Number(event.target.value))}>
        <option value={0}>Alle tidsestimater</option>{[15, 30, 60, 120].map(value => <option key={value} value={value}>Opptil {value} min</option>)}
      </select></label>
      {choice ? <>
        <label>Velg én oppgave<select value={choice.id} onChange={event => setSelected(event.target.value)}>
          {options.map(item => <option key={item.id} value={item.id}>{item.title} · {Math.ceil(Number(item.estimatedHours) * 60)} min</option>)}
        </select></label>
        {choice.details && <p className="gw-focus-details">{choice.details}</p>}
        <button className="button button--dark" type="button" disabled={busy} onClick={() => void start()}>Start fokus</button>
      </> : <p>{orderedTasks.length ? "Ingen oppgaver passer tidsestimatet. Du kan velge et større tidsrom." : "Ingen åpne oppgaver å velge. Du kan opprette en under Oppgaver."}</p>}
    </>}
  </section>;
}
