import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const concepts = ["cinematic", "nordic", "lab"] as const;
const categories = ["ease", "appearance", "freedom", "design", "ux", "motion"] as const;
type Category = typeof categories[number];
type Ratings = Record<Category, number>;
let ready: Promise<void> | undefined;

async function db() {
  const sql = getSql();
  if (!sql) throw new Error("Database unavailable");
  if (!ready) ready = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS studio_design_ratings (
      concept text NOT NULL CHECK (concept IN ('cinematic','nordic','lab')),
      voter_hash text NOT NULL,
      ease smallint NOT NULL CHECK (ease BETWEEN 1 AND 5),
      appearance smallint NOT NULL CHECK (appearance BETWEEN 1 AND 5),
      freedom smallint NOT NULL CHECK (freedom BETWEEN 1 AND 5),
      design smallint NOT NULL CHECK (design BETWEEN 1 AND 5),
      ux smallint NOT NULL CHECK (ux BETWEEN 1 AND 5),
      motion smallint NOT NULL CHECK (motion BETWEEN 1 AND 5),
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (concept, voter_hash)
    )`;
  })().catch(error => { ready = undefined; throw error; });
  await ready;
  return sql;
}

async function summary() {
  const sql = await db();
  const rows = await sql`SELECT concept, count(*)::int AS count,
    avg(ease)::float AS ease, avg(appearance)::float AS appearance,
    avg(freedom)::float AS freedom, avg(design)::float AS design,
    avg(ux)::float AS ux, avg(motion)::float AS motion
    FROM studio_design_ratings GROUP BY concept`;
  return concepts.map(concept => {
    const row = rows.find(r => r.concept === concept);
    const averages = Object.fromEntries(categories.map(key => [key, row ? Number(row[key]) : null]));
    return {concept, count: row ? Number(row.count) : 0, averages,
      overall: row ? categories.reduce((sum,key)=>sum+Number(row[key]),0)/categories.length : null};
  });
}

export async function GET() {
  try { return NextResponse.json({results: await summary()}, {headers: {"Cache-Control":"no-store"}}); }
  catch { return NextResponse.json({error:"Vurderingstjenesten er utilgjengelig."},{status:503}); }
}

export async function POST(request: Request) {
  try {
    const raw = await request.text();
    if (raw.length > 2048) return NextResponse.json({error:"For stor forespørsel."},{status:413});
    let data: {concept?:unknown; voter?:unknown; ratings?:unknown};
    try { data = JSON.parse(raw); } catch { return NextResponse.json({error:"Ugyldig JSON."},{status:400}); }
    if (!data || typeof data !== "object" || !concepts.some(c=>c===data.concept) ||
        typeof data.voter !== "string" || !/^[a-f0-9-]{36}$/i.test(data.voter) ||
        !data.ratings || typeof data.ratings !== "object") {
      return NextResponse.json({error:"Ugyldig vurdering."},{status:400});
    }
    const ratings = data.ratings as Ratings;
    if (!categories.every(k=>Number.isInteger(ratings[k]) && ratings[k]>=1 && ratings[k]<=5)) {
      return NextResponse.json({error:"Velg 1–5 stjerner i alle seks kategorier."},{status:400});
    }
    const hash = createHash("sha256").update(data.voter).digest("hex");
    const sql = await db();
    await sql`INSERT INTO studio_design_ratings (concept,voter_hash,ease,appearance,freedom,design,ux,motion)
      VALUES (${String(data.concept)},${hash},${ratings.ease},${ratings.appearance},${ratings.freedom},${ratings.design},${ratings.ux},${ratings.motion})
      ON CONFLICT (concept,voter_hash) DO UPDATE SET ease=EXCLUDED.ease,appearance=EXCLUDED.appearance,
      freedom=EXCLUDED.freedom,design=EXCLUDED.design,ux=EXCLUDED.ux,motion=EXCLUDED.motion,updated_at=now()`;
    return NextResponse.json({results:await summary()},{headers:{"Cache-Control":"no-store"}});
  } catch { return NextResponse.json({error:"Kunne ikke lagre vurderingen."},{status:503}); }
}
