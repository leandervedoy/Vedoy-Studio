"use client";

import { useEffect, useState } from "react";

export function AcademyProgress({ courseCount }: { courseCount: number }) {
  const [completed, setCompleted] = useState(0);
  useEffect(() => {
    let active = true;
    fetch("/api/studio/people", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => {
      if (active && data?.completedCourseIds) setCompleted(data.completedCourseIds.length);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const percent = courseCount ? Math.min(100, Math.round(completed / courseCount * 100)) : 0;
  return <section className="academy-progress"><div><small>DIN FREMDRIFT</small><h2>Digital trygghet, litt etter litt.</h2><p>{courseCount} kurs med teori, øving og praktiske oppgaver. {completed} fullført.</p></div><div className="academy-ring" style={{ "--progress": `${percent}%` } as React.CSSProperties}><strong>{percent}%</strong><span>{completed ? "bra jobbet" : "start her"}</span></div></section>;
}
