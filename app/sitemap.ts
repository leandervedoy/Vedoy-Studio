import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
 const base=(process.env.NEXT_PUBLIC_APP_URL || "https://www.vedoystudio.no").replace(/\/$/,"");
 const routes=["/","/pricing","/booking","/contact","/about","/developers","/docs","/news","/nettside-haugesund","/tjenester/nettsider","/tjenester/webapper","/tjenester/ecommerce","/tjenester/profilprodukter","/tjenester/hosting-og-domene","/tjenester/vedoy-growth","/monetize","/monetize/advertize","/monetize/advertize/priser","/monetize/advertize/integrasjon","/monetize/engage","/monetize/rewards","/monetize/statistics"];
 return routes.map(route=>({url:base+route,changeFrequency:"weekly",priority:route==="/"?1:0.7}));
}