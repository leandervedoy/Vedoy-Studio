import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";
const clean = (value: unknown, max = 1000) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(request.url).host) return NextResponse.json({ error: "Ugyldig forespørsel." }, { status: 403 });
    const { token } = await params;
    if (!/^gw_[a-f0-9]{64}$/.test(token)) return NextResponse.json({ error: "Forespørselslenken er ugyldig." }, { status: 404 });
    const sql = getSql();
    if (!sql) return NextResponse.json({ error: "Skjemaet er midlertidig utilgjengelig." }, { status: 503 });
    const body = await request.json() as Record<string, unknown>;
    if (clean(body.website, 200)) return NextResponse.json({ received: true });
    const customerName = clean(body.name, 120);
    const customerEmail = clean(body.email, 180).toLowerCase();
    const subject = clean(body.subject, 160);
    const details = clean(body.details, 3000);
    if (customerName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || subject.length < 3 || details.length < 8) {
      return NextResponse.json({ error: "Fyll inn navn, gyldig e-post, emne og en kort beskrivelse." }, { status: 400 });
    }
    const [project] = await sql`select id, organization_id as "organizationId" from growth_work_projects where request_token = ${token} and status = 'active' limit 1`;
    if (!project) return NextResponse.json({ error: "Forespørselslenken er utløpt eller ugyldig." }, { status: 404 });
    await sql`insert into growth_work_requests (id, organization_id, project_id, customer_name, customer_email, subject, details, department, created_by) values (${"req_" + crypto.randomUUID()}, ${project.organizationId}, ${project.id}, ${customerName}, ${customerEmail}, ${subject}, ${details}, 'Generelt', 'kundeportal')`;
    return NextResponse.json({ received: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Forespørselen kunne ikke sendes akkurat nå." }, { status: 503 });
  }
}
