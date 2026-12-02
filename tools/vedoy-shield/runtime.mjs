import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { platform, release } from "node:os";
import { connect } from "node:tls";
import { isIP } from "node:net";
import * as crypto from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";

export const runtimeCommands = new Set(["detect","status","scan","monitor","update","run.test","run.vedoy.quantumtest"]);
export const runtimeUsage = [
  "Infrastructure commands (read-only):",
  "  detect [--target DIR] [--json]",
  "  status [--target DIR] [--local-host] [--tls-host DNS_NAME] [--json]",
  "  scan [--target DIR] [--local-host] [--tls-host DNS_NAME] [--json]",
  "  monitor [--local-host] [--tls-host DNS_NAME] [--watch] [--interval SECONDS] [--json]",
  "  update [--target DIR] [--check-registry] [--json]",
  "  run.test [--local-host] [--tls-host DNS_NAME] [--include-quantum] [--json]",
  "  run.vedoy.quantumtest [--json]",
  "Host checks are for authorized infrastructure operators only; never expose to tenants.",
  "TLS checks contact only the explicitly supplied DNS name on port 443.",
  "Quantum requests are quotes/plans only; no external submission or charge."
].join("\n");

function validHost(host) {
  return typeof host === "string" && host.length <= 253 && !isIP(host) &&
    host.includes(".") && host.split(".").every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(x));
}
export function runtimeOptions(argv) {
  const [command,...args] = argv;
  if (!runtimeCommands.has(command)) throw Error("Unknown infrastructure command");
  const options = {command,target:".",json:false,localHost:false,tlsHost:null,watch:false,interval:60,checkRegistry:false,includeQuantum:false};
  const seen = new Set();
  for (let i=0;i<args.length;i++) {
    const flag=args[i];
    if (seen.has(flag)) throw Error("Repeated flag: "+flag);
    seen.add(flag);
    if (flag==="--target" || flag==="--tls-host" || flag==="--interval") {
      const value=args[++i];
      if (!value || value.startsWith("--")) throw Error(flag+" requires a value");
      if (flag==="--target") options.target=value;
      if (flag==="--tls-host") {
        if (!validHost(value)) throw Error("Expected a DNS hostname (no URL, IP, path or port)");
        options.tlsHost=value;
      }
      if (flag==="--interval") {
        if (!/^\d+$/.test(value) || +value<15 || +value>3600) throw Error("Interval must be 15–3600 seconds");
        options.interval=+value;
      }
    } else {
      const key={"--json":"json","--local-host":"localHost","--watch":"watch","--check-registry":"checkRegistry","--include-quantum":"includeQuantum"}[flag];
      if (!key) throw Error("Unknown flag: "+flag);
      options[key]=true;
    }
  }
  const hostCommands=["status","scan","monitor","run.test"];
  if ((options.localHost || options.tlsHost) && !hostCommands.includes(command)) throw Error("Host and TLS checks not supported for this command");
  if ((options.watch || seen.has("--interval")) && command!=="monitor") throw Error("Watch/interval are monitor-only");
  if (options.checkRegistry && command!=="update") throw Error("Registry check is update-only");
  if (options.includeQuantum && command!=="run.test") throw Error("Quantum option is run.test-only");
  if (command==="run.vedoy.quantumtest" && seen.has("--target")) throw Error("Quantum plan takes no target");
  return options;
}
const finding=(id,state,detail)=>({id,state,detail});
function readSmall(path) {
  try {
    const s=lstatSync(path);
    if (!s.isFile() || s.size>1024*1024) return null;
    return readFileSync(path,"utf8");
  } catch { return null; }
}
function present(path) { try { return lstatSync(path).isFile(); } catch { return false; } }
export function detect(target) {
  const dir=realpathSync(resolve(target));
  if (!lstatSync(dir).isDirectory()) throw Error("Target is not a directory");
  const raw=readSmall(join(dir,"package.json"));
  let pkg=null;
  if (raw) { try { pkg=JSON.parse(raw); } catch {} }
  const deps={...pkg?.dependencies,...pkg?.devDependencies};
  const frameworks=["next","express","fastify","react-native","expo","vue","@angular/core","vite"].filter(x=>Object.hasOwn(deps,x));
  const profiles=[];
  for (const x of ["nextjs","express","fastify","expo","react-native"]) if (frameworks.includes(x==="nextjs"?"next":x)) profiles.push(x);
  const dockerFiles=["Dockerfile","docker-compose.yml","docker-compose.yaml","compose.yml","compose.yaml"].filter(x=>present(join(dir,x)));
  const provider=[["vercel.json","Vercel"],["netlify.toml","Netlify"],["fly.toml","Fly.io"]].filter(([f])=>present(join(dir,f))).map(([,p])=>p);
  if (process.env.VERCEL==="1" && !provider.includes("Vercel")) provider.push("Vercel");
  return {dir,platform:platform(),kernel:release(),node:process.versions.node,container:present("/.dockerenv")||present("/run/.containerenv"),frameworks,profiles,dockerFiles,provider,manifest:pkg?"readable":raw?"invalid":"missing_or_unreadable"};
}
function runLocal(command,args,options={}) {
  const result=spawnSync(command,args,{encoding:"utf8",shell:false,timeout:12000,maxBuffer:2*1024*1024,stdio:["ignore","pipe","pipe"],...options});
  return {ok:!result.error&&result.status===0,stdout:result.stdout??"",stderr:result.stderr??"",status:result.status,error:result.error?.code};
}
export function projectChecks(environment) {
  const results=[];
  const raw=readSmall(join(environment.dir,"Dockerfile"));
  if (raw!==null) {
    const lines=raw.split(/\r?\n/).filter(x=>!/^\s*#/.test(x));
    const from=lines.filter(x=>/^\s*FROM\s/i.test(x));
    const lastStage=lines.slice(lines.lastIndexOf(from.at(-1))+1);
    const users=lastStage.filter(x=>/^\s*USER\s/i.test(x));
    results.push(finding("dockerfile.user",!users.length?"unknown":/^\s*USER\s+(?:root|0)(?::|\s|$)/i.test(users.at(-1))?"warn":"unknown",!users.length?"No explicit USER in final stage; image default not verified.":/^\s*USER\s+(?:root|0)(?::|\s|$)/i.test(users.at(-1))?"Final stage explicitly selects root.":"USER declared; actual runtime identity not verified."));
    results.push(finding("dockerfile.base",from.some(x=>/^\s*FROM\s+(?:--platform=\S+\s+)?\S+:latest(?:\s|$)/i.test(x))?"warn":"info","Explicit latest tags checked; unpinned images and build arguments require review."));
  } else results.push(finding("dockerfile","unknown","No readable Dockerfile; runtime may differ."));
  if (environment.dockerFiles.some(x=>x!=="Dockerfile")) results.push(finding("compose","info","Compose file detected; inspect deployed containers to verify effective security. No compose environment or secrets are read."));
  return results;
}
export function dockerChecks(run=runLocal) {
  // Force the local Unix socket. Never accept a remote Docker context or arbitrary commands.
  const prefix=["--host","unix:///var/run/docker.sock"];
  const listed=run("docker",[...prefix,"ps","--quiet","--no-trunc"]);
  if (!listed.ok) return [finding("docker","unknown","Local Docker socket unavailable or access denied.")];
  const ids=listed.stdout.trim().split(/\s+/).filter(Boolean);
  if (ids.some(x=>!/^[a-f0-9]{12,64}$/i.test(x)) || ids.length>200) return [finding("docker","unknown","Unexpected or excessive container inventory; inspect manually.")];
  if (!ids.length) return [finding("docker","info","No running containers on this local socket.")];
  const format=['{{json .HostConfig.Privileged}}','{{json .HostConfig.NetworkMode}}','{{json .HostConfig.PidMode}}','{{json .Config.User}}','{{json .HostConfig.ReadonlyRootfs}}','{{json .HostConfig.PortBindings}}','{{json .Mounts}}','{{json .HostConfig.CapAdd}}'].join("\t");
  const result=run("docker",[...prefix,"inspect","--format",format,...ids]);
  if (!result.ok) return [finding("docker","unknown","Could not inspect the complete running inventory.")];
  const count={privileged:0,hostNamespace:0,rootOrDefault:0,writableRoot:0,sensitivePort:0,sensitiveMount:0,extraCapabilities:0};
  try {
    const rows=result.stdout.trimEnd().split("\n");
    if (rows.length!==ids.length) throw Error("incomplete");
    for (const row of rows) {
      const values=row.split("\t").map(x=>JSON.parse(x));
      if (values.length!==8) throw Error("invalid");
      const [priv,net,pid,user,readonly,ports,mounts,capabilities]=values;
      if (priv===true) count.privileged++;
      if (net==="host"||pid==="host") count.hostNamespace++;
      if (!user || /^(?:root|0)(?::|$)/.test(user)) count.rootOrDefault++;
      if (!readonly) count.writableRoot++;
      if (Object.entries(ports??{}).some(([port,bindings])=>
        /^(?:5432|3306|6379|27017|9200|11211)\//.test(port) && (bindings??[]).some(b=>!["127.0.0.1","::1"].includes(b.HostIp)))) count.sensitivePort++;
      if ((mounts??[]).some(m=>[m.Source,m.Destination].some(p=>typeof p==="string"&&(p==="/"||p==="/var/run/docker.sock"||p==="/run/docker.sock")))) count.sensitiveMount++;
      if (Array.isArray(capabilities)&&capabilities.length) count.extraCapabilities++;
    }
  } catch { return [finding("docker","unknown","Container metadata could not be parsed safely.")]; }
  return [finding("docker.inventory","info",ids.length+" running containers inspected (aggregate only)."),
    ...Object.entries(count).map(([key,n])=>finding("docker."+key,n?"warn":"pass",n+" of "+ids.length+" inspected containers; limited configuration check."))];
}
export function firewallChecks(run=runLocal) {
  const ufw=run("ufw",["status"]);
  if (ufw.ok && /^Status:\s*active\b/im.test(ufw.stdout)) return [finding("firewall","info","UFW reports active; effective rules and tenant isolation require review.")];
  const firewalld=run("firewall-cmd",["--state"]);
  if (firewalld.ok && firewalld.stdout.trim()==="running") return [finding("firewall","info","firewalld reports running; effective rules require review.")];
  const nft=run("nft",["list","ruleset"]);
  if (nft.ok && /\b(?:hook input|hook forward)\b/.test(nft.stdout)) return [finding("firewall","info","nftables input/forward hook detected; no assertion of effective policy.")];
  if (ufw.ok && /^Status:\s*inactive\b/im.test(ufw.stdout)) return [finding("firewall","warn","UFW inactive; alternative firewall policy not verified.")];
  return [finding("firewall","unknown","No readable active firewall evidence; permission or provider filtering may apply.")];
}
export function sshSignals(run=runLocal) {
  const result=run("journalctl",["--since=15 minutes ago","-u","ssh","-u","sshd","--no-pager","-o","cat","-n","2000"]);
  if (!result.ok || /permission|not seeing messages|no journal/i.test(result.stderr) || !result.stdout.trim() || /-- No entries --/.test(result.stdout)) return finding("ids.ssh","unknown","No readable recent SSH journal evidence. This is not a full IDS.");
  const lines=result.stdout.split(/\r?\n/);
  const failed=lines.filter(x=>/Failed (?:password|publickey|keyboard-interactive)|authentication failure|Invalid user/i.test(x)).length;
  return finding("ids.ssh",failed>=10?"warn":"info",failed+" suspicious SSH log lines in the latest 15 minutes (max 2000 lines; not unique attacks). No raw logs or identifiers emitted.");
}
export function tlsProbe(host) {
  return new Promise(resolve=>{
    let socket;
    let finished=false;
    const done=(state,detail)=>{
      if(finished)return; finished=true; clearTimeout(timer); socket?.destroy(); resolve(finding("tls",state,detail));
    };
    const timer=setTimeout(()=>done("unknown","TLS connection timed out."),8000);
    try {
      socket=connect({host,port:443,servername:host,rejectUnauthorized:true,minVersion:"TLSv1.2"});
      socket.once("secureConnect",()=>{
        const cert=socket.getPeerCertificate();
        const days=Math.floor((Date.parse(cert.valid_to)-Date.now())/86400000);
        if (!socket.authorized || !Number.isFinite(days)) return done("warn","Certificate authorization or expiration unavailable.");
        done(days<30?"warn":"pass","Trusted hostname certificate; "+days+" days remaining; "+socket.getProtocol()+". Only this endpoint tested.");
      });
      socket.once("error",err=>done(/CERT|TLS|SSL|VERIFY|SELF_SIGNED|UNABLE_TO_GET/i.test(err.code??"")?"warn":"unknown","TLS verification or connection failed ("+(String(err.code??"ERROR").replace(/[^A-Z0-9_]/g,"").slice(0,80)||"ERROR")+")."));
    } catch { done("unknown","Unable to initialize TLS check."); }
  });
}
export function pqSelfTest() {
  if (typeof crypto.encapsulate!=="function"||typeof crypto.decapsulate!=="function") return finding("pq.mlkem","unknown","Node runtime lacks ML-KEM API; use supported Node/OpenSSL build. No post-quantum assurance.");
  let shared,received;
  try {
    const {publicKey,privateKey}=crypto.generateKeyPairSync("ml-kem-768");
    const result=crypto.encapsulate(publicKey);
    shared=result.sharedKey;
    received=crypto.decapsulate(privateKey,result.ciphertext);
    const ok=crypto.timingSafeEqual(shared,received);
    return finding("pq.mlkem",ok?"pass":"warn","Local ML-KEM-768 round-trip self-test only; not an audit of applications, protocols or quantum hardware.");
  } catch { return finding("pq.mlkem","unknown","ML-KEM self-test unavailable or failed to execute."); }
  finally {shared?.fill(0);received?.fill(0);}
}
export function quantumPlan(includeLocal=false) {
  return {state:"blocked",currency:"EUR",illustrativePrice:includeLocal?150:100,localSuiteIllustrativePrice:50,providerConfigured:false,charged:false,submitted:false,requires:["Verified provider and capabilities","Approved scope and data handling","Server-side quote and explicit purchase confirmation"],detail:"No quantum hardware provider or billing integration is configured. No job or payment initiated. These are proposed prices, not verified charges."};
}
export async function scan(options,{run=runLocal,probe=tlsProbe}={}) {
  const env=detect(options.target);
  const checks=projectChecks(env);
  if (options.localHost && env.platform==="linux") checks.push(...dockerChecks(run),...firewallChecks(run),sshSignals(run));
  else checks.push(finding("host","unknown",options.localHost?"Host checks support Linux only.":"Host checks disabled; opt in with --local-host as an authorized operator."));
  if (options.tlsHost) checks.push(await probe(options.tlsHost));
  else checks.push(finding("tls","unknown","No TLS hostname supplied."));
  if (options.command==="run.test") checks.push(pqSelfTest());
  return {timestamp:new Date().toISOString(),environment:{...env,dir:undefined},checks,...(options.includeQuantum?{quantum:quantumPlan(true)}:{})};
}
export function resultCode(report) {
  if (report.quantum?.state==="blocked" || report.state==="blocked") return 2;
  if (report.checks?.some(x=>x.state==="warn")) return 1;
  if (report.checks?.some(x=>x.state==="unknown")) return 2;
  return 0;
}
function emit(report,options,write) {
  if (options.json) {write(JSON.stringify(report));return;}
  if (report.timestamp) write("Vedoy Shield | "+report.timestamp);
  if(report.environment) write(JSON.stringify(report.environment,null,2));
  for(const x of report.checks??[]) write(x.state.toUpperCase()+" "+x.id+": "+x.detail);
  if(report.quantum)write(JSON.stringify(report.quantum,null,2));
  if(!report.checks&&!report.environment)write(JSON.stringify(report,null,2));
}
export async function runtimeMain(argv,write=console.log,{run=runLocal,probe=tlsProbe}={}) {
  const options=runtimeOptions(argv);
  if(options.command==="detect"){
    const {dir,...env}=detect(options.target);
    emit({environment:env},options,write);return 0;
  }
  if(options.command==="run.vedoy.quantumtest"){
    emit(quantumPlan(),options,write);return 2;
  }
  if(options.command==="update"){
    const env=detect(options.target);
    if(!options.checkRegistry){emit({state:"info",detail:"No update applied. Use --check-registry to query npm for outdated production dependencies; upgrade through reviewed lockfile changes."},options,write);return 0;}
    if(env.manifest!=="readable"){emit({state:"blocked",detail:"Readable package.json required."},options,write);return 2;}
    const r=run(process.platform==="win32"?"npm.cmd":"npm",["outdated","--omit=dev","--json","--ignore-scripts"],{cwd:env.dir});
    if(r.error || ![0,1].includes(r.status)){emit({state:"blocked",detail:"Registry query unavailable."},options,write);return 2;}
    try {
      const data=JSON.parse(r.stdout||"{}");
      if(!data||typeof data!=="object"||Array.isArray(data)||data.error)throw Error("invalid");
      const outdated=Object.entries(data).filter(([name,v])=>/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name)&&v&&typeof v==="object").map(([name,v])=>({name,current:v.current,wanted:v.wanted,latest:v.latest}));
      if(outdated.length!==Object.keys(data).length)throw Error("incomplete");
      emit({state:outdated.length?"review":"info",outdated,applied:false},options,write);return outdated.length?1:0;
    }catch{emit({state:"blocked",detail:"Registry output could not be validated."},options,write);return 2;}
  }
  if(options.command==="monitor"&&options.watch){
    const abort=new AbortController();
    const stop=()=>abort.abort();
    process.once("SIGINT",stop);process.once("SIGTERM",stop);
    let code=0;
    try {
      do {
        const report=await scan(options,{run,probe});
        emit(report,options,write);code=resultCode(report);
        if(abort.signal.aborted)break;
        try {await sleep(options.interval*1000,undefined,{signal:abort.signal});}catch(e){if(e.name!=="AbortError")throw e;}
      }while(!abort.signal.aborted);
      return code;
    } finally {process.removeListener("SIGINT",stop);process.removeListener("SIGTERM",stop);}
  }
  const report=await scan(options,{run,probe});
  emit(report,options,write);return resultCode(report);
}
