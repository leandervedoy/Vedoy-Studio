import {requireSession} from "@/lib/auth";
import {privilegedSupabase,isVedoyOwner} from "@/lib/vedoy-manager";
import {checkoutEnabled} from "@/lib/advertize-orders";
import {OrderClient} from "./order-client";
import Link from "next/link";
export const dynamic="force-dynamic";
export default async function Orders(){
 const user=await requireSession();const admin=isVedoyOwner(user);
 try{const db=privilegedSupabase();let q=db.from("advertize_orders").select("id,advertiser,headline,body,destination_url,slot_key,budget_nok,requested_percent,quote_ore,status").order("created_at",{ascending:false}).limit(100);
 if(!admin)q=q.eq("organization_id",user.organizationId).eq("owner_email",user.email.trim().toLowerCase());
 const [orders,slots]=await Promise.all([q,db.from("advertize_slots").select("key").eq("enabled",true).order("key")]);
 if(orders.error||slots.error)throw Error("Database unavailable");
 return <main style={{maxWidth:900,margin:"auto",padding:24}}><Link href="/monetize/advertize">Til Advertize</Link><h1>Vedoy Advertize · Bestillinger</h1><OrderClient orders={orders.data??[]} slots={(slots.data??[]).map(s=>s.key)} admin={admin} enabled={checkoutEnabled()}/></main>;
 }catch{return <main style={{padding:24}}><h1>Vedoy Advertize</h1><p>Bestillinger er midlertidig utilgjengelige. Ingen betaling kan startes.</p><Link href="/monetize/advertize">Tilbake</Link></main>;}
}
