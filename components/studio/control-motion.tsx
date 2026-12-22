"use client";
import {useEffect,useRef,type ReactNode} from "react";
import {animate,stagger} from "animejs";
export function ControlMotion({children,className}:{children:ReactNode;className:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const root=ref.current;if(!root)return;const media=window.matchMedia("(prefers-reduced-motion: reduce)");let stop=()=>{};
 const run=()=>{stop();if(media.matches)return;const targets=Array.from(root.querySelectorAll<HTMLElement>("[data-growth-motion]"));const animation=animate(targets,{opacity:[.75,1],translateY:[8,0],duration:420,delay:stagger(45),ease:"outQuad"});stop=()=>{animation.cancel();targets.forEach(el=>{el.style.removeProperty("opacity");el.style.removeProperty("transform");});};};
 run();media.addEventListener("change",run);return()=>{stop();media.removeEventListener("change",run);};},[]);
 return <div ref={ref} className={className}>{children}</div>;
}
