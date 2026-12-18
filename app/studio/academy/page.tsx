import Image from "next/image";
import { ModuleHeader } from "@/components/studio/module-header";
import { AcademyLab } from "@/components/studio/academy-lab";
import { AcademyProgress } from "@/components/studio/academy-progress";
import { listAcademyCourses } from "@/lib/repository";

export default function AcademyPage() {
  const courses = listAcademyCourses();
  return <><ModuleHeader eyebrow="VOKS" title="Vedøy Academy" description="Lær teori og øv samtidig i en trygg virtuell PC eller telefon." badge="BETA" /><div style={{display:"flex",alignItems:"center",gap:"1rem",margin:"0 0 1rem"}}><Image src="/branding/academy.svg" alt="Vedøy Academy – lær, utvikle, sertifisere" width={128} height={128} unoptimized style={{borderRadius:16,maxWidth:"100%",height:"auto"}} /><span style={{fontSize:"0.875rem"}}>Lær · Utvikle · Sertifisere</span></div><AcademyProgress courseCount={courses.length} /><AcademyLab courses={courses} /></>;
}
