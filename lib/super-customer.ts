import { getSql } from "@/lib/db";
import type { SessionPayload } from "@/lib/types";

export type SuperCustomerStatus = "none" | "pending" | "approved" | "rejected" | "revoked";
let ready: Promise<void> | undefined;

export async function superCustomerDb() {
 const sql=getSql();
 if(!sql) throw new Error("Database unavailable");
 if(!ready) ready=(async()=>{
  await sql`CREATE TABLE IF NOT EXISTS studio_super_customers (
    user_id text PRIMARY KEY,
    email text NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','revoked')),
    honest_review boolean NOT NULL CHECK (honest_review),
    applied_at timestamptz NOT NULL DEFAULT now(),
    first_purchase_on date,
    verified_garments integer CHECK (verified_garments>=0),
    reviewed_at timestamptz,
    reviewed_by text,
    CHECK (status <> 'approved' OR (first_purchase_on IS NOT NULL AND verified_garments IS NOT NULL AND verified_garments>=5))
  )`;
  await sql`CREATE TABLE IF NOT EXISTS studio_super_customer_invites (
    code_hash text PRIMARY KEY,
    recipient_email text NOT NULL,
    issued_by text NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    redeemed_by text,
    redeemed_at timestamptz
  )`;
  await sql`CREATE INDEX IF NOT EXISTS studio_super_customer_invites_email_idx ON studio_super_customer_invites(recipient_email)`;
  await sql`CREATE TABLE IF NOT EXISTS studio_super_customer_design_ratings (
    concept text NOT NULL CHECK (concept IN ('cinematic','nordic','lab')),
    user_id text NOT NULL REFERENCES studio_super_customers(user_id) ON DELETE CASCADE,
    ease smallint NOT NULL CHECK (ease BETWEEN 1 AND 5),
    appearance smallint NOT NULL CHECK (appearance BETWEEN 1 AND 5),
    freedom smallint NOT NULL CHECK (freedom BETWEEN 1 AND 5),
    design smallint NOT NULL CHECK (design BETWEEN 1 AND 5),
    ux smallint NOT NULL CHECK (ux BETWEEN 1 AND 5),
    motion smallint NOT NULL CHECK (motion BETWEEN 1 AND 5),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(concept,user_id)
  )`;
 })().catch(error=>{ready=undefined;throw error});
 await ready;
 return sql;
}
export function accountId(session:SessionPayload|null):string|null {
 return session?.userId || null;
}
export async function superCustomerStatus(session:SessionPayload|null):Promise<SuperCustomerStatus>{
 const id=accountId(session);
 if(!id)return "none";
 const sql=await superCustomerDb();
 const rows=await sql`SELECT status FROM studio_super_customers WHERE user_id=${id}`;
 return (rows[0]?.status as SuperCustomerStatus|undefined)??"none";
}
