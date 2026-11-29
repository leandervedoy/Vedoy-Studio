import { ModuleHeader } from "@/components/studio/module-header";
import { PeopleDevelopment } from "@/components/studio/people-development";
import { requireSession } from "@/lib/auth";
import { listAcademyCourses } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const session = await requireSession();
  const courses = listAcademyCourses();
  return <>
    <ModuleHeader eyebrow="VEDØY GROWTH · HR" title="People & Development" description="En arbeidsprofil, læringsplan og tydelig fremdrift — på den ansattes egne premisser." badge="BETA" />
    <PeopleDevelopment courses={courses} user={{ name: session.name, email: session.email, avatarUrl: session.avatarUrl || "" }} />
  </>;
}
