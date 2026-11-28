export const DEFAULT_HOUSE_SHARE = 30;
export type AllocatableCampaign = {house:boolean;weight:number};

export function selectWeighted<T extends AllocatableCampaign>(items:T[], random:()=>number=Math.random):T|null {
  if (!items.length) return null;
  const weights=items.map(c=>Number.isInteger(c.weight)&&c.weight>=1&&c.weight<=100?c.weight:1);
  const total=weights.reduce((a,b)=>a+b,0);
  let cursor=random()*total;
  for(let i=0;i<items.length;i++){
    cursor-=weights[i];
    if(cursor<0)return items[i];
  }
  return items[items.length-1];
}

// Per-request source allocation. No visitor identity or tracking cookie.
export function allocateCampaign<T extends AllocatableCampaign>(items:T[], houseShare:number, externalEnabled:boolean, random:()=>number=Math.random):T|null {
  const house=items.filter(c=>c.house);
  const external=externalEnabled?items.filter(c=>!c.house):[];
  const share=Number.isInteger(houseShare)&&houseShare>=0&&houseShare<=100?houseShare:DEFAULT_HOUSE_SHARE;
  if(!house.length)return selectWeighted(external,random);
  if(!external.length)return selectWeighted(house,random);
  return selectWeighted(random()*100<share?house:external,random);
}
