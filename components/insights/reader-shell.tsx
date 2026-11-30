"use client";
import {useEffect,useState,useRef} from "react";
import type {ReactNode} from "react";
import styles from "@/app/insights/insights.module.css";
const themes=["Midnight","Nordic","Ocean","Editorial","Forest","Royal"] as const;
type Theme=typeof themes[number];
export function ReaderShell({children,article=false,defaultTheme="Midnight",scope="vedoy"}:{children:ReactNode;article?:boolean;defaultTheme?:string;scope?:string}){
 const [theme,setTheme]=useState<Theme>(themes.includes(defaultTheme as Theme)?defaultTheme as Theme:"Midnight");
 const [progress,setProgress]=useState(0);
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{try{const saved=localStorage.getItem("insights-theme-"+scope);if(themes.includes(saved as Theme))setTheme(saved as Theme);}catch{}},[scope]);
 useEffect(()=>{if(!article)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const el=root.current?.querySelector("article");if(!el)return;const rect=el.getBoundingClientRect();const distance=Math.max(1,rect.height-window.innerHeight);setProgress(Math.min(100,Math.max(0,(-rect.top+80)/distance*100)));});};update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);const observer=new ResizeObserver(update);if(root.current)observer.observe(root.current);return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};},[article]);
 return <main ref={root} className={styles.page} data-insights-theme={theme}>
 {article&&<div className={styles.progress} role="progressbar" aria-label="Lesefremdrift" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:progress+"%"}}/></div>}
 <div className={styles.themeControl}><label htmlFor="insights-theme">Tema</label><select id="insights-theme" value={theme} onChange={e=>{const next=e.target.value as Theme;setTheme(next);try{localStorage.setItem("insights-theme-"+scope,next);}catch{}}}>{themes.map(t=><option key={t}>{t}</option>)}</select></div>
 {children}</main>;
}
