import {NextResponse} from "next/server";
import {getSession} from "@/lib/auth";
import {isVedoyOwner,privilegedSupabase,sameOriginWrite,logManagerAction} from "@/lib/vedoy-manager";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(){
 if(!isVedoyOwner(await getSession()))return NextResponse.json({error:"Ingen tilgang"},{status:403});
 const db=privilegedSupabase();
 const [sites,slots]=await Promise.all([db.from("advertize_sites").select("slug,enabled,allowed_origins"),db.from("advertize_slots").select("key,site_slug,enabled")]);
 if(sites.error||slots.error)return NextResponse.json({error:"Kunne ikke hente innstillinger"},{status:503});
 return NextResponse.json({sites:sites.data,slots:slots.data},{headers:{"Cache-Control":"no-store"}});
}
export async function PATCH(request:Request){
 const session=await getSession();
 if(!isVedoyOwner(session)||!sameOriginWrite(request))return NextResponse.json({error:"Ingen tilgang"},{status:403});
 try{
 const raw=await request.text();
 if(raw.length>2048)return NextResponse.json({error:"For stor forespørsel"},{status:413});
 const {kind,key,enabled}=JSON.parse(raw);
 if(!["site","slot"].includes(kind)||typeof key!=="string"||! /^[a-z0-9-]{2,70}$/.test(key)||typeof enabled!=="boolean")return NextResponse.json({error:"Ugyldig innstilling"},{status:400});
 const {data,error}=await privilegedSupabase().from(kind==="site"?"advertize_sites":"advertize_slots").update({enabled}).eq(kind==="site"?"slug":"key",key).select().maybeSingle();
 if(error||!data)return NextResponse.json({error:"Kunne ikke lagre"},{status:503});
 await logManagerAction(session.email,"advertize.toggle",kind,key,{enabled}).catch(()=>{});
 return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Ugyldig forespørsel"},{status:400});}
}
