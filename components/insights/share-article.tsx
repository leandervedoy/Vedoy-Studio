"use client";
import {useState} from "react";
export function ShareArticle({title,url}:{title:string;url:string}){
 const [message,setMessage]=useState("");
 async function share(){
  try {
   if(typeof navigator.share==="function"){await navigator.share({title,url});return;}
   if(navigator.clipboard){await navigator.clipboard.writeText(url);setMessage("Lenken er kopiert.");return;}
   setMessage("Kopier lenken nedenfor.");
  }catch(error){if(error instanceof Error&&error.name==="AbortError")return;setMessage("Kopier lenken nedenfor.");}
 }
 return <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",marginBlock:"16px 28px"}}>
 <button type="button" onClick={share} style={{display:"inline-flex",alignItems:"center",gap:8,border:"1px solid var(--line,#8495ff)",borderRadius:10,padding:"10px 16px",background:"var(--surface,transparent)",color:"var(--fg,inherit)",font:"inherit",cursor:"pointer"}}>
 <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>Del artikkel</button>
 <span role="status">{message}</span>{message==="Kopier lenken nedenfor."&&<input aria-label="Artikkellenke" readOnly value={url} onFocus={e=>e.target.select()} style={{maxWidth:"100%"}}/>}
 </div>;
}
