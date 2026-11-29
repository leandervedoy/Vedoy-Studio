"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { AcademyCourse } from "@/lib/types";
import styles from "./people-development.module.css";

type Accent = "leaf" | "ocean" | "sunset" | "violet";
type Profile = { headline: string; about: string; skills: string[]; interests: string[]; portfolioUrl: string; visibility: "team" | "private"; accent: Accent };
type Goal = { id: string; title: string; dueDate: string | null; status: "active" | "completed" };
type DirectoryProfile = { id: string; name: string; avatarUrl?: string; role: string; teamName: string; headline: string; about: string; skills: string[]; interests: string[]; accent: Accent };
const blankProfile: Profile = { headline: "", about: "", skills: [], interests: [], portfolioUrl: "", visibility: "team", accent: "leaf" };
const labels: Record<string, string> = { vedoy_owner: "Vedøy", owner: "Eier", admin: "Administrator", manager: "Leder", editor: "Redaktør", member: "Medarbeider", employee: "Medarbeider" };
const accentClasses: Record<Accent, string> = { leaf: styles.accentLeaf, ocean: styles.accentOcean, sunset: styles.accentSunset, violet: styles.accentViolet };
const swatchClasses: Record<Accent, string> = { leaf: styles.swatchLeaf, ocean: styles.swatchOcean, sunset: styles.swatchSunset, violet: styles.swatchViolet };
function splitList(value: string) { return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))].slice(0, 12); }
function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase(); }
function shortDate(value: string | null) { if (!value) return "Ingen frist"; return new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`)); }

export function PeopleDevelopment({ courses, user }: { courses: AcademyCourse[]; user: { name: string; email: string; avatarUrl: string } }) {
  const [profile, setProfile] = useState<Profile>(blankProfile);
  const [skillsText, setSkillsText] = useState("");
  const [interestsText, setInterestsText] = useState("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [directory, setDirectory] = useState<DirectoryProfile[]>([]);
  const [draftGoal, setDraftGoal] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/studio/people", { cache: "no-store" }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Kunne ikke hente People & Development.");
      if (!active) return;
      const next = { ...blankProfile, ...data.profile } as Profile;
      setProfile(next); setSkillsText((next.skills || []).join(", ")); setInterestsText((next.interests || []).join(", "));
      setGoals(data.goals || []); setCompleted(data.completedCourseIds || []); setDirectory(data.directory || []);
    }).catch((error) => { if (active) setNotice(error.message || "Kunne ikke koble til Growth-databasen."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const doneCount = useMemo(() => courses.filter((course) => completed.includes(course.id)).length, [courses, completed]);
  const activeGoals = goals.filter((goal) => goal.status === "active").length;
  const publicAccent = accentClasses[profile.accent];

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice("");
    try {
      const next = { ...profile, skills: splitList(skillsText), interests: splitList(interestsText) };
      const response = await fetch("/api/studio/people", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: next }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Profilen kunne ikke lagres.");
      setProfile({ ...next, ...data.profile }); setNotice("Profilen din er lagret.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Profilen kunne ikke lagres."); }
    finally { setSaving(false); }
  }

  async function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!draftGoal.trim()) return; setSaving(true); setNotice("");
    try {
      const response = await fetch("/api/studio/people", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: draftGoal, dueDate }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Målet kunne ikke legges til.");
      setGoals((items) => [data.goal, ...items]); setDraftGoal(""); setDueDate(""); setNotice("Utviklingsmålet er lagt til.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Målet kunne ikke legges til."); }
    finally { setSaving(false); }
  }

  async function updateGoal(goal: Goal, status: Goal["status"]) {
    const response = await fetch("/api/studio/people", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ goalId: goal.id, status }) });
    const data = await response.json(); if (!response.ok) { setNotice(data.error || "Målet kunne ikke oppdateres."); return; }
    setGoals((items) => items.map((item) => item.id === goal.id ? { ...item, status } : item));
  }

  async function removeGoal(goal: Goal) {
    const response = await fetch("/api/studio/people", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ goalId: goal.id }) });
    const data = await response.json(); if (!response.ok) { setNotice(data.error || "Målet kunne ikke fjernes."); return; }
    setGoals((items) => items.filter((item) => item.id !== goal.id));
  }

  async function toggleCourse(courseId: string) {
    const wasCompleted = completed.includes(courseId);
    setCompleted((items) => wasCompleted ? items.filter((id) => id !== courseId) : [...items, courseId]);
    const response = await fetch("/api/studio/people", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId, completed: !wasCompleted }) });
    if (!response.ok) { setCompleted((items) => wasCompleted ? [...items, courseId] : items.filter((id) => id !== courseId)); const data = await response.json(); setNotice(data.error || "Kursfremdriften ble ikke lagret."); }
  }

  return <div className={styles.page}>
    <section className={styles.hero}>
      <div><span className={styles.eyebrow}>DIN UTVIKLING · PÅ DINE PREMISSER</span><h2>Bygg kompetanse. Vis hva du kan.</h2><p>Samle ferdigheter, mål og læring på ett sted. Du velger selv om profilen din vises til teamet.</p></div>
      <div className={styles.heroStats}><div><strong>{doneCount}<small>/{courses.length}</small></strong><span>Kurs fullført</span></div><div><strong>{activeGoals}</strong><span>Aktive mål</span></div><div><strong>{directory.length}</strong><span>Profiler i teamet</span></div></div>
    </section>

    {notice && <p className={styles.notice} role="status">{notice}</p>}
    {loading ? <div className={styles.loading}>Henter profilen din …</div> : <div className={styles.columns}>
      <section className={styles.mainColumn}>
        <article className={styles.panel}>
          <header className={styles.panelHeader}><div><span className={styles.eyebrow}>01 · PROFILEN DIN</span><h3>Gjør den til din.</h3></div><span className={styles.privateBadge}>Bare teamet ditt</span></header>
          <div className={styles.profilePreview}>
            <div className={`${styles.cover} ${publicAccent}`}><span>VEDØY PEOPLE</span><i>✳</i></div>
            <div className={styles.previewBody}><div className={styles.avatar}>{user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials(user.name)}</div><div className={styles.previewIdentity}><strong>{user.name}</strong><span>{profile.headline || "Legg til en kort overskrift om arbeidet ditt"}</span></div><span className={styles.visibility}>{profile.visibility === "team" ? "● Synlig for teamet" : "◉ Privat"}</span>
              {profile.about && <p>{profile.about}</p>}
              {(profile.skills || []).length > 0 && <div className={styles.tags}>{profile.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}
              {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noreferrer">Se porteføljen ↗</a>}
            </div>
          </div>
          <form className={styles.profileForm} onSubmit={saveProfile}>
            <label>Kort overskrift<input maxLength={100} value={profile.headline} onChange={(event) => setProfile({ ...profile, headline: event.target.value })} placeholder="For eksempel: Kundeservice og digital markedsføring" /></label>
            <label>Om meg<textarea maxLength={500} rows={3} value={profile.about} onChange={(event) => setProfile({ ...profile, about: event.target.value })} placeholder="Hva liker du å jobbe med? Hva vil du lære mer om?" /></label>
            <label>Ferdigheter <small>Skill med komma</small><input value={skillsText} onChange={(event) => setSkillsText(event.target.value)} placeholder="Kundeservice, foto, prosjektarbeid" /></label>
            <label>Interesser <small>Skill med komma</small><input value={interestsText} onChange={(event) => setInterestsText(event.target.value)} placeholder="Natur, design, teknologi" /></label>
            <label>Portefølje eller prosjektlenke<input type="url" value={profile.portfolioUrl} onChange={(event) => setProfile({ ...profile, portfolioUrl: event.target.value })} placeholder="https:// …" /></label>
            <div className={styles.formRow}><label>Synlighet<select value={profile.visibility} onChange={(event) => setProfile({ ...profile, visibility: event.target.value as Profile["visibility"] })}><option value="team">Synlig internt for teamet</option><option value="private">Bare synlig for meg</option></select></label><fieldset><legend>Profilfarge</legend><div className={styles.swatches}>{(["leaf", "ocean", "sunset", "violet"] as Accent[]).map((accent) => <button key={accent} type="button" aria-label={`Velg ${accent}-farge`} aria-pressed={profile.accent === accent} className={`${styles.swatch} ${swatchClasses[accent]}`} onClick={() => setProfile({ ...profile, accent })} />)}</div></fieldset></div>
            <footer><span>{user.email} · Profilen er knyttet til din innlogging</span><button className={styles.primaryButton} disabled={saving}>{saving ? "Lagrer …" : "Lagre profilen"}</button></footer>
          </form>
        </article>

        <article className={styles.panel}>
          <header className={styles.panelHeader}><div><span className={styles.eyebrow}>02 · UTVIKLINGSPLAN</span><h3>Små mål, tydelig fremdrift.</h3></div><span className={styles.count}>{activeGoals} aktive</span></header>
          <form className={styles.goalForm} onSubmit={addGoal}><input aria-label="Nytt utviklingsmål" maxLength={120} value={draftGoal} onChange={(event) => setDraftGoal(event.target.value)} placeholder="Hva vil du lære eller få til?"/><input aria-label="Frist" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)}/><button disabled={saving || draftGoal.trim().length < 3}>Legg til mål</button></form>
          <div className={styles.goalList}>{goals.length ? goals.map((goal) => <article key={goal.id} className={goal.status === "completed" ? styles.goalDone : ""}><button aria-label={goal.status === "completed" ? "Gjenåpne mål" : "Marker som fullført"} className={styles.check} onClick={() => updateGoal(goal, goal.status === "completed" ? "active" : "completed")}>{goal.status === "completed" ? "✓" : ""}</button><div><strong>{goal.title}</strong><small>{shortDate(goal.dueDate)} · {goal.status === "completed" ? "Fullført" : "Under arbeid"}</small></div><button className={styles.removeGoal} aria-label="Fjern mål" onClick={() => removeGoal(goal)}>×</button></article>) : <p className={styles.empty}>Legg til et mål som er viktig for deg. Det kan være et kurs, en ny ferdighet eller noe du vil prøve i jobben.</p>}</div>
        </article>
      </section>

      <aside className={styles.sideColumn}>
        <article className={styles.panel}>
          <header className={styles.panelHeader}><div><span className={styles.eyebrow}>03 · VEDØY ACADEMY</span><h3>Lær i ditt tempo.</h3></div><span className={styles.academyMark}>V</span></header>
          <p className={styles.panelIntro}>Kursene dine følger profilen på tvers av Growth og Academy.</p>
          <div className={styles.courseList}>{courses.map((course) => { const isDone = completed.includes(course.id); return <article key={course.id}><span className={styles.courseIcon}>{course.category === "Sikkerhet" ? "◇" : course.category === "KI" ? "✦" : course.category === "Analyse" ? "↗" : "▤"}</span><div><strong>{course.title}</strong><small>{course.minutes} min · {course.category}</small></div><button type="button" aria-label={`${isDone ? "Fjern fullført" : "Marker fullført"}: ${course.title}`} className={isDone ? styles.courseDone : styles.courseAction} onClick={() => toggleCourse(course.id)}>{isDone ? "✓" : "→"}</button></article>; })}</div>
          <Link className={styles.textLink} href="/studio/academy">Åpne hele Vedøy Academy ↗</Link>
        </article>
        <article className={styles.directoryPanel}>
          <header className={styles.panelHeader}><div><span className={styles.eyebrow}>04 · TEAMPROFILER</span><h3>Kompetansen i laget.</h3></div><span className={styles.count}>{directory.length}</span></header>
          <p className={styles.panelIntro}>Bare profiler med intern synlighet vises her. Private mål og notater deles ikke.</p>
          <div className={styles.directory}>{directory.length ? directory.map((person) => <article key={person.id}><div className={styles.directoryAvatar}>{person.avatarUrl ? <img src={person.avatarUrl} alt=""/> : initials(person.name)}</div><div><strong>{person.name}</strong><small>{person.headline || `${person.teamName} · ${labels[person.role] || "Medarbeider"}`}</small>{person.skills?.length > 0 && <div className={styles.tags}>{person.skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div>}</div></article>) : <p className={styles.empty}>Teamprofiler vises her når ansatte velger intern synlighet.</p>}</div>
        </article>
        <p className={styles.privacyNote}>Din profil er frivillig. Utviklingsmål og kursfremdrift er bare synlig for deg; delbare profilopplysninger kan skjules når som helst.</p>
      </aside>
    </div>}
  </div>;
}
