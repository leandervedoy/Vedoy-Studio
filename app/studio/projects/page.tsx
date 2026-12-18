import { ModuleHeader } from "@/components/studio/module-header";
import { ProjectManager } from "@/components/studio/project-manager";
import { HostingOverview } from "@/components/studio/hosting-overview";
import { listProjectsForOrganization } from "@/lib/repository";
import { requireSession } from "@/lib/auth";
import { verifyOrgMember } from "@/lib/organization-records";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const session=await requireSession();
  if(!(await verifyOrgMember(session))) return <p>Ingen aktivt organisasjonsmedlemskap.</p>;
  const projects = await listProjectsForOrganization(session.organizationId);
  return <><ModuleHeader eyebrow="BYGG" title="Hosting og prosjekter" description="Nettsider og API-er samlet med deploystatus, region og trafikk." badge="BETA" /><HostingOverview projects={projects} /><ProjectManager initialProjects={projects} organizationId={session.organizationId} canManage={["owner","admin","vedoy_owner"].includes(session.role)} /></>;
}
