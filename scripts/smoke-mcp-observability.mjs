import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
const root=await mkdtemp(join(tmpdir(),'zteam-mcp-observe-'));
const client=new Client({name:'observability-smoke',version:'1.0.0'});
try {
 await mkdir(join(root,'.zteam'));
 await writeFile(join(root,'.zteam/config.json'),JSON.stringify({provider:'cursor-task',projectType:'core',models:Object.fromEntries(['systemArchitect','technologyArchitect','uiUxDesigner','softwareEngineer','qaEngineer'].map(r=>[r,'inherit']))}));
 await client.connect(new StdioClientTransport({command:process.execPath,args:['--import','tsx','src/orchestrator.ts'],cwd:process.cwd(),stderr:'pipe'}));
 const result=await client.callTool({name:'run_development_pipeline',arguments:{workspaceRoot:root,userIdea:'A small task tracker',workflow:'docs'}});
 const data=JSON.parse(result.content.find(c=>c.type==='text').text);
 assert(!result.isError, JSON.stringify(data));
 assert(data.observability.dashboard.startsWith('file:'));
 assert(data.observability.studio.includes('studio'));
 assert(data.delegationPlaybook.stages.length>0);
 assert.equal(data.delegationPlaybook.stages.length,1,'compact startup returns one stage');
 assert(data.delegationPlaybook.playbookPath);
 const next=await client.callTool({name:'get_development_step',arguments:{workspaceRoot:root}});
 const nextData=JSON.parse(next.content[0].text);
 assert.equal(nextData.stage.id,data.delegationPlaybook.stages[0].id);
 const writer=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'se-implement:room',recordStatus:'start'}});
 const writerData=JSON.parse(writer.content[0].text);
 assert(writerData.writerToken);
 const duplicate=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'se-implement:room',recordStatus:'start'}});
 assert(duplicate.isError,'second writer must be rejected');
 const release=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'se-implement:room',recordStatus:'error',writerToken:writerData.writerToken}});
 assert(!release.isError);
 const missingVerify=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'qa-tdd-verify',recordStatus:'done',testExitCode:0}});
 assert.equal(JSON.parse(missingVerify.content[0].text).gate.ok,false,'a claimed zero exit is insufficient without the scripted receipt');
 const earlyFinish=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'pipeline',recordStatus:'done'}});
 assert.equal(JSON.parse(earlyFinish.content[0].text).gate.ok,false,'unfinished scripted stages block pipeline completion');


 const update=await client.callTool({name:'get_pipeline_state',arguments:{workspaceRoot:root,compact:true,recordStage:'sa-requirements',recordRole:'systemArchitect',recordStatus:'start',recordMessage:'Smoke fixture',charsIn:123}});
 const current=JSON.parse(update.content.find(c=>c.type==='text').text);
 assert.equal(current.liveSummary.kpis.charsIn,123);
 assert.equal(current.state,undefined);
 assert(current.runId);
 assert.equal(current.liveSummary.activeNode,'systemArchitect');
 console.log('PASS MCP: startup observer links, delegated playbook, compact telemetry and measured usage');
} finally {
 await client.close();
 assert(resolve(root).startsWith(resolve(tmpdir())) && root.includes('zteam-mcp-observe-'));
 await rm(root,{recursive:true,force:true});
}
