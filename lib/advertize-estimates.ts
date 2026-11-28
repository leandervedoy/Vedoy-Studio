export const EXAMPLE_CPM_NOK=60;
export const EXAMPLE_PUBLISHER_PERCENT=70;
export function estimateAllocation(requests:number,houseShare:number,cpmNok:number,publisherPercent=EXAMPLE_PUBLISHER_PERCENT){
 const paidRequests=Math.max(0,requests)*(100-houseShare)/100;
 const gross=paidRequests/1000*cpmNok;
 return {paidRequests,gross,publisher:gross*publisherPercent/100,platform:gross*(100-publisherPercent)/100};
}
