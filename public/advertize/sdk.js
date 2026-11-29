/* Vedoy Advertize SDK v1: no tracking, no automatic page injection. */
(function(){
"use strict";
var base="https://www.vedoystudio.no";
var selector="[data-vedoy-ad]";
function mount(el){
 if(el.querySelector("iframe[data-vedoy-frame]"))return;
 var slot=el.getAttribute("data-vedoy-ad")||"";
 if(!/^[a-z0-9-]{2,70}$/.test(slot))return;
 var format=el.getAttribute("data-vedoy-format");
 var frame=document.createElement("iframe");
 frame.setAttribute("data-vedoy-frame","1");
 frame.title="Annonse";frame.loading="lazy";frame.referrerPolicy="no-referrer";
 frame.setAttribute("sandbox","allow-popups allow-popups-to-escape-sandbox");
 frame.style.cssText="border:0;width:100%;display:block;height:"+(format==="sidebar"?300:180)+"px";
 frame.src=base+"/api/advertize/frame?slot="+encodeURIComponent(slot);
 el.appendChild(frame);
}
function scan(root){if(root.matches&&root.matches(selector))mount(root);if(root.querySelectorAll)root.querySelectorAll(selector).forEach(mount);}
function start(){scan(document);new MutationObserver(function(records){records.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n);});});}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
