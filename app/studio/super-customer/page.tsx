import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { ModuleHeader } from "@/components/studio/module-header";
import { SuperCustomerApplication } from "./application";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Super Kunde",robots:{index:false,follow:false}};

export default async function SuperCustomerPage(){
 await requireSession();
 return <>
 <ModuleHeader eyebrow="VEDØY COLLECTIVE / CUSTOMER PANEL" title="Super Kunde" description="Søk om å delta i utviklingen av Vedøy Studio med ærlige, uavhengige vurderinger." badge="Medlemskap" />
 <SuperCustomerApplication/>
 </>;
}
