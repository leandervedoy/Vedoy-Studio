/* Vedoy Advertize v1.1: explicit placements and opt-in automatic containers. */
(function(){
"use strict";
if(window.__vedoyAdvertizeLoaded)return;
window.__vedoyAdvertizeLoaded=true;
var base="https://www.vedoystudio.no", selector="[data-vedoy-ad],[data-vedoy-auto]", pending=false;
function mount(el){
 if(el.closest("[data-vedoy-disabled]")||el.querySelector("iframe[data-vedoy-frame]"))return;
 var slot=el.getAttribute("data-vedoy-ad")||el.getAttribute("data-vedoy-auto")||"";
 if(!/^[a-z0-9-]{2,70}$/.test(slot))return;
 if(!el.hasAttribute("data-vedoy-ad")&&document.querySelectorAll("iframe[data-vedoy-auto-frame]").length>=3)return;
 var frame=document.createElement("iframe");
 frame.setAttribute("data-vedoy-frame","1");
 if(!el.hasAttribute("data-vedoy-ad"))frame.setAttribute("data-vedoy-auto-frame","1");
 frame.title="Annonse";frame.loading="lazy";frame.referrerPolicy="no-referrer";
 frame.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox");
 frame.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'");
 frame.style.cssText="border:0;width:100%;max-width:100%;display:block;height:"+(el.getAttribute("data-vedoy-format")==="sidebar"?300:180)+"px";
 frame.src=base+"/api/advertize/frame?slot="+encodeURIComponent(slot);
 el.appendChild(frame);
}
function scan(){pending=false;document.querySelectorAll(selector).forEach(mount);}
function schedule(){if(!pending){pending=true;window.requestAnimationFrame(scan);}}
function start(){scan();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();