"use client";
import { useState } from "react";
import s from "./home.module.css";
export default function Showcase(){
 const [hours,setHours]=useState(5),[rate,setRate]=useState(450);
 const money=(n:number)=>n.toLocaleString("nb-NO",{style:"currency",currency:"NOK",maximumFractionDigits:0});
 return <article className={s.calc}><div><p className={s.kicker}>INTERAKTIVT EKSEMPEL / ØKONOMI</p><h3>Hva koster manuell administrasjon?</h3><label>Timer per uke: <strong>{hours}</strong><input type="range" min="1" max="40" value={hours} onChange={e=>setHours(Number(e.target.value))}/></label><label>Arbeidskostnad per time: <strong>{rate} kr</strong><input type="range" min="200" max="1200" step="50" value={rate} onChange={e=>setRate(Number(e.target.value))}/></label></div><div className={s.result} aria-live="polite"><small>ÅRLIG ESTIMERT ARBEIDSVERDI</small><strong>{money(hours*rate*52)}</strong><small>Ved 50 % frigjort tid: {money(hours*rate*26)}</small><p>Forenklet regneeksempel basert på 52 uker, ikke garantert besparelse.</p></div></article>;
}
