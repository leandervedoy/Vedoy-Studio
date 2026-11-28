import "server-only";
import type Stripe from "stripe";
import { privilegedSupabase } from "@/lib/vedoy-manager";
import { getStripeMode } from "@/lib/stripe";
export const CHECKOUT_APP="vedoy-advertize";
export function checkoutEnabled(){
 // Test-only until fulfillment, terms, refund workflow and fraud controls are verified.
 return process.env.ADVERTIZE_TEST_CHECKOUT_ENABLED==="true"&&getStripeMode()==="test"&&!!process.env.STRIPE_WEBHOOK_SECRET;
}
export async function handleAdvertizeCheckout(session:Stripe.Checkout.Session,eventType:string){
 if(session.metadata?.application!==CHECKOUT_APP)return;
 const id=session.metadata.order_id;
 if(!id||!session.id||session.mode!=="payment"||session.currency!=="nok"||session.livemode)return;
 const db=privilegedSupabase();
 const {data:order,error}=await db.from("advertize_orders").select("id,status,quote_ore,stripe_session_id").eq("id",id).maybeSingle();
 if(error)throw error;
 if(!order||order.quote_ore!==session.amount_total||order.stripe_session_id!==session.id)return;
 if(eventType==="checkout.session.expired"){
  const {error}=await db.from("advertize_orders").update({status:"expired"}).eq("id",id).eq("status","approved");
  if(error)throw error;
  return;
 }
 if(session.payment_status!=="paid"||!session.payment_intent)return;
 const intent=typeof session.payment_intent==="string"?session.payment_intent:session.payment_intent.id;
 const {error:updateError}=await db.from("advertize_orders").update({status:"paid",stripe_payment_intent_id:intent,paid_at:new Date().toISOString()}).eq("id",id).eq("status","approved").eq("stripe_session_id",session.id);
 if(updateError)throw updateError;
}
