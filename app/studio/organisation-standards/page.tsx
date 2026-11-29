import { requireAdminSession } from "@/lib/auth";
import { ModuleHeader } from "@/components/studio/module-header";
import { OrganisationStandards } from "@/components/studio/organisation-standards";
export default async function Page() {
 await requireAdminSession();
 return <><ModuleHeader eyebrow="ORGANISASJON" title="Standards, Policies & Templates" description="Administrer virksomhetens krav, lisenser og gjenbrukbare maler." badge="BETA" /><OrganisationStandards /></>;
}
