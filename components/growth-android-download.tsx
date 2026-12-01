"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function GrowthAndroidDownload() {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(/Android/i.test(navigator.userAgent) && /Mobile/i.test(navigator.userAgent));
  }, []);
  if (!mobile || !(["/", "/pricing", "/login", "/projects/growth"].includes(pathname) || pathname === "/studio" || pathname.startsWith("/studio/"))) return null;
  return <aside aria-label="Android-app" style={{background:"#183c30",color:"white",padding:"8px 16px",textAlign:"center"}}>
    <a href="/downloads/growth-internal-v1.apk" download style={{display:"inline-flex",alignItems:"center",minHeight:44,color:"inherit",fontWeight:650,textDecoration:"underline"}}>Last ned Vedøy Growth for Android (APK)</a>
    {pathname === "/" && <a href="/downloads/vedo-internal-v1.apk" download style={{display:"inline-flex",alignItems:"center",minHeight:44,marginInline:12,color:"inherit",fontWeight:650,textDecoration:"underline"}}>Last ned VeDo nettavis (APK)</a>}
  </aside>;
}
