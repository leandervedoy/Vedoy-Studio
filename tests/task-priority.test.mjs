import test from "node:test";
import assert from "node:assert/strict";
import { rankTasks } from "../lib/task-priority.mjs";

test("overdue critical work is recommended before later normal tasks", () => {
 const [first] = rankTasks([
   {id:"later",priority:"normal",status:"todo",dueDate:"2026-12-12"},
   {id:"urgent",priority:"critical",status:"todo",dueDate:"2026-11-27"}
 ],new Date("2026-11-29T12:00:00Z"));
 assert.equal(first.id,"urgent");
});
test("completed and blocked are not recommended",()=>{
 assert.deepEqual(rankTasks([
  {id:"done",priority:"critical",status:"done"},
  {id:"blocked",priority:"critical",status:"blocked"},
  {id:"open",priority:"low",status:"todo"}
 ]).map(x=>x.id),["open"]);
});
test("equal scores have a stable order",()=>{
 assert.deepEqual(rankTasks([{id:"b",priority:"normal",status:"todo"},{id:"a",priority:"normal",status:"todo"}]).map(x=>x.id),["a","b"]);
});