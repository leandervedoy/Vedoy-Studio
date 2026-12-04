"use client";
import { useState } from "react";

export function CopyCodeButton({code}:{code:string}){
 const [label,setLabel]=useState("Kopier");
 async function copy(){
  try {
   if(!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
   await navigator.clipboard.writeText(code);setLabel("Kopiert");
  }catch{setLabel("Kunne ikke kopiere");}
 }
 return <button className="vd-code-block__copy" type="button" onClick={copy} aria-label="Kopier kode til utklippstavlen">{label}</button>;
}
