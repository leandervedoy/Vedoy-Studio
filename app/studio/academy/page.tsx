import { ModuleHeader } from "@/components/studio/module-header";
import { AcademyLab } from "@/components/studio/academy-lab";
import { AcademyProgress } from "@/components/studio/academy-progress";
import { listAcademyCourses } from "@/lib/repository";

export default function AcademyPage() {
  const courses = listAcademyCourses();
  return <><ModuleHeader eyebrow="VOKS" title="Vedøy Academy" description="Lær teori og øv samtidig i en trygg virtuell PC eller telefon." badge="BETA" /><AcademyProgress courseCount={courses.length} /><AcademyLab courses={courses} /></>;
}
