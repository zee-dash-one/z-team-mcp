// Deterministic UI fixture; does not run agents or change an application.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { beginLiveRun, emitLiveEvent } from "../src/live-dashboard.ts";
const appRoot = resolve("graphify-out/live-preview");
await mkdir(join(appRoot, ".docs"), {recursive:true});
await mkdir(join(appRoot, "src"), {recursive:true});
await writeFile(join(appRoot,".docs/todo.md"),"- [x] events: Reliable events\n- [x] links: Observer links\n- [ ] dashboard: Accessible dashboard\n");
await writeFile(join(appRoot,"src/example.ts"),"// Preview fixture only\n");
const links=await beginLiveRun(appRoot,"full","core","preview-fixture");
for (const [stage,role,message] of [["sa-requirements","systemArchitect","Acceptance criteria recorded"],["ta-stack","technologyArchitect","Event contract and observer links approved"],["ux-design-system","uiUxDesigner","Z-Team colors and responsive activity panel ready"],["qa-tdd-red:dashboard","qaEngineer","Regression cases prepared"]]) {
  await emitLiveEvent({appRoot,stage,role,status:"start",message:"Starting "+stage,charsIn:1200});
  await emitLiveEvent({appRoot,stage,role,status:"done",message,charsOut:800});
}
await emitLiveEvent({appRoot,stage:"se-implement:dashboard",role:"softwareEngineer",status:"start",message:"PREVIEW FIXTURE — implementing the activity panel; no agents are running"});
console.log(links.dashboard);
