import type { Metadata } from "next";
import { Experience } from "./experience";
import type { Concept } from "./design-ratings";
export const metadata:Metadata={title:"Vedøy Studio – kommende design",description:"Utforsk en interaktiv forhåndsvisning av Vedøy Studio.",robots:{index:false,follow:false}};
export default async function ComingSoon({searchParams}:{searchParams:Promise<{concept?:string|string[]}>}){
 const params=await searchParams;const concept:Concept=params.concept==="nordic"?"nordic":params.concept==="lab"?"lab":"cinematic";
 return <Experience concept={concept}/>;
}
