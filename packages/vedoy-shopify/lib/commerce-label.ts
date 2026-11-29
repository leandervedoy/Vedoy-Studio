export type CommerceDisclosure = {
 sellerName: string;
 advertiserName: string;
 publisherName: string;
 paidPlacement: boolean;
 commission: boolean;
};
export function commerceLabel(d: CommerceDisclosure) {
 const seller=d.sellerName.trim(), advertiser=d.advertiserName.trim(), publisher=d.publisherName.trim();
 if (!seller || !advertiser || !publisher || [seller,advertiser,publisher].some(s=>s.length>160)) throw new Error("Missing or invalid merchant identity");
 if(typeof d.paidPlacement!=="boolean" || typeof d.commission!=="boolean") throw new Error("Invalid commercial relationship");
 const commercial=d.paidPlacement||d.commission;
 return {
  heading: commercial ? "ANNONSE · PARTNERPRODUKT" : "PARTNERPRODUKT",
  seller: "Selges av "+seller,
  sponsor: d.paidPlacement ? "Betalt plassering av "+advertiser : null,
  commission: d.commission ? publisher+" kan motta provisjon ved kjøp." : null,
  metafields: [
   {namespace:"vedoy_labely",key:"seller_name",type:"single_line_text_field",value:seller},
   {namespace:"vedoy_labely",key:"advertiser_name",type:"single_line_text_field",value:advertiser},
   {namespace:"vedoy_labely",key:"publisher_name",type:"single_line_text_field",value:publisher},
   {namespace:"vedoy_labely",key:"paid_placement",type:"boolean",value:String(d.paidPlacement)},
   {namespace:"vedoy_labely",key:"commission",type:"boolean",value:String(d.commission)},
   {namespace:"vedoy_labely",key:"disclosure",type:"single_line_text_field",value:commercial?"ANNONSE · PARTNERPRODUKT":"PARTNERPRODUKT"}
  ]
 };
}
