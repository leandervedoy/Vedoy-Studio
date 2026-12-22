import type { Metadata } from "next";
import Link from "next/link";
import { requireVedoyOwnerSession } from "@/lib/auth";
import { ModuleHeader } from "@/components/studio/module-header";
import { SuperCustomerReview } from "./review";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Super Kunde · søknader",robots:{index:false,follow:false}};
export default async function SuperCustomersPage(){
 await requireVedoyOwnerSession();
 return <>
 <ModuleHeader eyebrow="VEDØY MANAGER / SUPER KUNDE" title="Søknader og medlemskap" description="Kontroller dokumentert kjøpshistorikk og behandle søknader til kundepanelet." badge="VEDØY OWNER"/>
 <Link href="/studio/vedoy-manager">← Til Vedøy Manager</Link>
 <SuperCustomerReview/>
 </>;
}
