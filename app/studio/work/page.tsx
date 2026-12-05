import { ModuleHeader } from "@/components/studio/module-header";
import { WorkManagement } from "@/components/studio/work-management";
import "@/app/growth-work.css";

export const dynamic = "force-dynamic";

export default function WorkPage() {
  return <>
    <ModuleHeader eyebrow="GROWTH · ARBEID" title="Prosjekter og oppgaver" description="Samle arbeid, kundeforespørsler og prioriteringer. Se hvilke oppgaver som gir mest forventet verdi per time." />
    <WorkManagement />
  </>;
}
