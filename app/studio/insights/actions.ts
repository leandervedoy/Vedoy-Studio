"use server";
import { requireAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
function db() { const sql = getSql(); if (!sql) throw new Error("Database unavailable"); return sql; }
export async function saveInsightsColor(form: FormData) {
 const session = await requireAdminSession();
 const color = String(form.get("color") ?? "");
 if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new Error("Invalid color");
 await db()`insert into insights_brand_settings (organization_id,color) values (${session.organizationId},${color}) on conflict (organization_id) do update set color=excluded.color`;
 revalidatePath("/studio/insights");
}
export async function createInsightsArticle(form: FormData) {
 const session = await requireAdminSession();
 const title = String(form.get("title") ?? "").trim();
 const body = String(form.get("body") ?? "").trim();
 if (!title || title.length > 200 || !body || body.length > 50000) throw new Error("Invalid article");
 await db()`insert into insights_tenant_articles (id,organization_id,title,body) values (${randomUUID()},${session.organizationId},${title},${body})`;
 revalidatePath("/studio/insights");
}
export async function setInsightsArticleStatus(form: FormData) {
 const session = await requireAdminSession();
 const id = String(form.get("id") ?? "");
 const status = String(form.get("status") ?? "");
 if (!id || !["draft","published"].includes(status)) throw new Error("Invalid status");
 await db()`update insights_tenant_articles set status=${status} where id=${id} and organization_id=${session.organizationId}`;
 revalidatePath("/studio/insights");
}
