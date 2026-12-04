import { ModuleHeader } from "@/components/studio/module-header";
import { OrganizationDirectory } from "@/components/studio/organization-directory";
import { requireSession } from "@/lib/auth";
import { OrganizationRecords } from "@/components/studio/organization-records";
import "./organization.css";

export const dynamic = "force-dynamic";

export default async function OrganizationPage() {
  const session = await requireSession();
  return <>
    <ModuleHeader eyebrow="VEDØY GROWTH" title="Organisasjon" description="Mennesker, rammer og identitet. Finn det du trenger uten å lete i flere menyer." />
    <OrganizationDirectory canManageRoles={session.role === "owner" || session.role === "vedoy_owner"} />
    <OrganizationRecords organizationId={session.organizationId} canManage={["owner","admin","vedoy_owner"].includes(session.role)} />
  </>;
}
