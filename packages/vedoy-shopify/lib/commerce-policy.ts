export const categories = ["electronics","fashion","home","art","gaming","music","sports","books","adult","alcohol","tobacco"] as const;
export type Category = typeof categories[number];
export const permanentlyBlocked = ["gambling","betting","lottery","casino","illegal","fraud","weapons","drugs"] as const;
export type StorePolicy = { enabled:boolean; categories:Category[]; blockedAdvertisers:string[]; minimumCommissionBps:number; maximumProducts:number };
export const defaultPolicy:StorePolicy = {enabled:false,categories:["electronics","fashion","home","art","gaming","music","sports","books"],blockedAdvertisers:[],minimumCommissionBps:1000,maximumProducts:5};
export type Placement = { id:string; advertiserId:string; category:string; adult:boolean; commissionBps:number; moderation:"pending"|"approved"|"rejected"; storeApproval:boolean; payment:"pending"|"paid"|"refunded"; expiresAt:string };
export function placementAllowed(p:Placement,s:StorePolicy,activeCount:number,now=Date.now()):boolean {
 return s.enabled && Number.isInteger(activeCount) && activeCount>=0 && activeCount<s.maximumProducts &&
 (categories as readonly string[]).includes(p.category) && s.categories.includes(p.category as Category) &&
 (!p.adult || s.categories.includes("adult")) && !s.blockedAdvertisers.includes(p.advertiserId) &&
 Number.isInteger(p.commissionBps) && p.commissionBps>=s.minimumCommissionBps && p.commissionBps<=10000 &&
 p.moderation==="approved" && p.storeApproval===true && p.payment==="paid" && Date.parse(p.expiresAt)>now;
}
