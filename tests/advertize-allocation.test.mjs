import test from "node:test";
import assert from "node:assert/strict";
import { allocateCampaign, selectWeighted } from "../lib/advertize-allocation.ts";

const house={id:"h",house:true,weight:1};
const external={id:"e",house:false,weight:1};

test("external remains disabled regardless of configured share",()=>{
  assert.equal(allocateCampaign([house,external],0,false,()=>0.99),house);
  assert.equal(allocateCampaign([external],0,false),null);
});
test("source percentage boundaries and fallback",()=>{
  assert.equal(allocateCampaign([house,external],30,true,()=>0.29),house);
  assert.equal(allocateCampaign([house,external],30,true,()=>0.30),external);
  assert.equal(allocateCampaign([house,external],0,true,()=>0),external);
  assert.equal(allocateCampaign([house,external],100,true,()=>0.99),house);
  assert.equal(allocateCampaign([house],0,true),house);
  assert.equal(allocateCampaign([external],100,true),external);
  assert.equal(allocateCampaign([],30,true),null);
});
test("weight is proportional within a source",()=>{
  const heavy={...house,id:"heavy",weight:3};
  assert.equal(selectWeighted([house,heavy],()=>0.24),house);
  assert.equal(selectWeighted([house,heavy],()=>0.25),heavy);
  assert.equal(selectWeighted([],()=>0),null);
});
