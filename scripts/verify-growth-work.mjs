import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

const base = "http://127.0.0.1:3022";
const secret = process.env.SESSION_SECRET;
if (!secret || process.env.CI !== "true") throw new Error("Expected the isolated Growth CI job");
function fixtureCookie(organizationId, role) {
  const data = Buffer.from(JSON.stringify({ organizationId, role, email: "fixture@example.test", expiresAt: Math.floor(Date.now() / 1000) + 600 })).toString("base64url");
  return "vedoy_studio_session=" + data + "." + createHmac("sha256", secret).update(data).digest("base64url");
}
const owner = fixtureCookie("org_ci_a", "owner");
const other = fixtureCookie("org_ci_b", "owner");
const member = fixtureCookie("org_ci_a", "member");
const work = "/api/studio/work";
async function call(method, payload, expected, cookie = owner, path = work) {
  const result = await fetch(base + path, {
    method, headers: { "Content-Type": "application/json", Cookie: cookie },
    body: payload ? JSON.stringify(payload) : undefined
  });
  const body = await result.json();
  assert.equal(result.status, expected, JSON.stringify(body));
  return body;
}

const { project } = await call("POST", { kind: "project", name: "Vår lansering", routineId: "store-launch" }, 201);
const view = await call("GET", null, 200);
assert.equal(view.tasks.filter(task => task.projectId === project.id).length, 4);
assert.equal((await call("GET", null, 200, other)).projects.length, 0);
const first = view.tasks[0];
const edit = { ...first, kind: "task", title: "Klargjør produktdetaljer", dueDate: "2027-01-12", assigneeEmail: "butikk@example.test" };
await call("POST", edit, 200);
await call("POST", edit, 409);
const revised = (await call("GET", null, 200)).tasks.find(item => item.id === first.id);
assert.equal(revised.dueDate, edit.dueDate);
assert.equal(revised.assigneeEmail, edit.assigneeEmail);
const { task } = await call("POST", { kind: "task", projectId: project.id, title: "Analyser salg", priority: "normal", visibility: "organization", tag: "Mersalg", estimatedValueNok: 500, estimatedCostNok: 100 }, 201);
assert.equal(task.tag, "Mersalg");
assert.equal(Number(task.estimatedCostNok), 100);
await call("PATCH", { kind: "task", id: task.id, status: "done" }, 200);
const intake = "/api/work-request/" + project.requestToken;
const request = { name: "Testkunde", email: "test@example.test", subject: "Leveranse", details: "Kan dere følge opp leveransen?" };
await call("POST", request, 201, "", intake);
const { requests } = await call("GET", null, 200);
const approval = { kind: "request", id: requests[0].id, status: "approved" };
await call("PATCH", approval, 403, member);
await call("PATCH", approval, 200);
await call("PATCH", approval, 404);
const accounts = { kind: "project", id: project.id, revision: view.projects[0].revision, revenueNok: "4500.50", directCostNok: "1250.50", status: "done" };
await call("PATCH", accounts, 403, member);
await call("PATCH", accounts, 200);
await call("PATCH", accounts, 409);
const saved = (await call("GET", null, 200)).projects[0];
assert.equal(Number(saved.revenueNok) - Number(saved.directCostNok), 3250);
assert.equal((await call("GET", null, 200, member)).projects[0].revenueNok, null);
await call("POST", request, 404, "", intake);
