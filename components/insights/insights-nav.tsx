import Link from "next/link";
import {InsightsBrand} from "./insights-brand";
import styles from "@/app/insights/insights.module.css";
export function InsightsNav({companyName="Vedoy",home="/insights",color}:{companyName?:string;home?:string;color?:string}){
return <nav className={styles.navigation} aria-label="Hovednavigasjon"><Link href={home} className={styles.brand}><InsightsBrand companyName={companyName} color={color} compact/></Link><div className={styles.navlinks}><Link href="/insights">Artikler</Link><Link href="/news">Nyheter</Link><Link href="/">Studio</Link></div></nav>;
}
