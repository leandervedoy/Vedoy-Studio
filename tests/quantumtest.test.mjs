import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:tls";
import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {domain,publicAddress,handshake,group} from "../app/api/quantumtest/check.mjs";

test("extract only hostname and exclude private targets",()=>{
  assert.equal(domain("https://Eksempel.no/privat?a=b"),"eksempel.no");
  for(const raw of ["localhost","127.1","https://[::1]","a.no:80","user@a.no","0x7f000001"]) assert.equal(domain(raw),"");
  for(const ip of ["0.0.0.0","127.0.0.1","10.0.0.1","100.64.0.1","169.254.169.254","172.16.1.1","192.168.1.1","::1","224.0.0.1"]) assert.equal(publicAddress(ip),false);
  assert.ok(publicAddress("1.1.1.1"));
});

test("local TLS 1.3, isolated hybrid group, classical fallback and wrong name",{skip:Number(process.versions.node.split(".")[0])<24},async t=>{
  const dir=mkdtempSync(join(tmpdir(),"qt-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  execFileSync("openssl",["req","-x509","-newkey","rsa:2048","-nodes","-subj","/CN=localhost","-addext","subjectAltName=DNS:localhost","-keyout","key","-out","cert"],{cwd:dir,stdio:"ignore"});
  const cert=readFileSync(join(dir,"cert"));
  for(const ecdhCurve of [group,"X25519"]) {
    const server=createServer({key:readFileSync(join(dir,"key")),cert,ecdhCurve},socket=>socket.end());
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    try {
      const run=(hybrid,name="localhost")=>handshake("127.0.0.1",name,hybrid,cert,server.address().port);
      assert.equal(await run(true),ecdhCurve===group);
      assert.equal(await run(false),ecdhCurve!==group);
      assert.equal(await run(true,"wrong.example"),false);
    } finally {server.close()}
  }
});
