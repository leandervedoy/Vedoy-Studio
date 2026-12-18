import { Resolver } from "node:dns/promises";
import { domain, publicAddress, handshake } from "./check.mjs";

export const runtime = "nodejs";
const limits = new Map<string,number>();
let until = 0;
function allowed(key:string) {
  if (Date.now() >= until) {
    limits.clear();
    until = Date.now() + 60000;
  }
  if (limits.size >= 2000) return false;
  const count = (limits.get(key) || 0) + 1;
  limits.set(key,count);
  return count <= 6;
}

export async function POST(request: Request) {
  const host = domain(request.headers.get("x-quantum-domain") || "");
  const error = (message:string,status:number) => Response.json({error:message},{status});
  if (!host) return error("Oppgi et gyldig domenenavn.",400);
  const client = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-real-ip") || "local";
  if (!allowed("client:"+client) || !allowed("host:"+host))
    return error("For mange forsøk. Vent ett minutt og prøv igjen.",429);
  try {
    const resolver = new Resolver({timeout:2000,tries:1});
    const addresses = await resolver.resolve4(host + ".");
    if (!addresses.length || !addresses.every(publicAddress)) throw Error();
    const ip = addresses[0];
    const hybrid = await handshake(ip,host,true);
    const status = hybrid ? "confirmed" : await handshake(ip,host,false) ? "unconfirmed" : "unknown";
    return Response.json({host,status,at:new Date().toISOString()});
  } catch {
    return error("Testen kunne ikke fullføres. Kontroller at domenet har en offentlig IPv4-adresse, eller prøv igjen senere.",503);
  }
}
