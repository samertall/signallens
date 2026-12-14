import test from "node:test";
import assert from "node:assert/strict";
import {classifyTopic} from "../api/markets.js";
import summary,{config} from "../api/summary.js";
function res(){return {code:0,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
test("topic classification preserves source or marks inference",()=>{
 assert.deepEqual(classifyTopic({question:"Will Bitcoin increase?",category:"Crypto"}),{category:"Crypto",categorySource:"source"});
 assert.deepEqual(classifyTopic({question:"Will Bitcoin increase?"}),{category:"Crypto (inferred)",categorySource:"inferred"});
 assert.equal(classifyTopic({question:"Will an unknown outcome happen?"}).category,"Other");
});
test("AI authorization, quota and grounded summary with mocked upstreams",async()=>{
 const prior={},env={SIGNALLENS_AI_ENABLED:"true",SIGNALLENS_RESEARCH_KEY:"test-only-key-not-a-real-secret-0000000",AI_GATEWAY_API_KEY:"mock-gateway-key",VERCEL_OIDC_TOKEN:"mock-oidc-token",UPSTASH_REDIS_REST_URL:"https://test.upstash.io",UPSTASH_REDIS_REST_TOKEN:"mock-redis-token"};
 for(const k of Object.keys(env)){prior[k]=process.env[k];process.env[k]=env[k];}
 const original=globalThis.fetch;let calls=[],quota=1;
 try{
  assert.equal(config().ready,true);
  globalThis.fetch=async (input,opts={})=>{
   const u=new URL(input);calls.push(u.hostname);
   if(u.hostname==="test.upstash.io"){assert.equal(JSON.parse(opts.body)[0],"EVAL");return new Response(JSON.stringify({result:quota}));}
   if(u.hostname==="gamma-api.polymarket.com"){assert.equal(u.pathname,"/markets/123");return new Response(JSON.stringify({id:"123",question:"Will the fictional report be released?",description:"Resolve upon release of the report",outcomes:'["Yes","No"]',outcomePrices:'["0.5","0.5"]'}));}
   if(u.hostname==="ai-gateway.vercel.sh"){const b=JSON.parse(opts.body);assert.equal(b.model,"openai/gpt-5.4-mini");assert.equal(opts.headers.authorization,"Bearer mock-oidc-token");assert.ok(b.messages[1].content.includes("fictional report"));assert.ok(!b.messages[1].content.includes("mock-gateway-key"));return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({overview:"Report release",resolution:"Release the report",limitations:"No independent evidence"})}}]}));}
   throw Error("Unexpected host");
  };
  let r=res();await summary({method:"POST",headers:{authorization:"Bearer invalid"},body:{id:"123",lang:"en"}},r);assert.equal(r.code,401);assert.equal(calls.length,0);
  const headers={authorization:"Bearer "+env.SIGNALLENS_RESEARCH_KEY};
  r=res();await summary({method:"POST",headers,body:{id:"123",lang:"en",prompt:"untrusted"}},r);assert.equal(r.code,400);assert.equal(calls.length,0);
  r=res();await summary({method:"POST",headers,body:{id:"123",lang:"en"}},r);assert.equal(r.code,200);assert.equal(r.body.brief.overview,"Report release");assert.deepEqual(calls,["test.upstash.io","gamma-api.polymarket.com","ai-gateway.vercel.sh"]);
  quota=11;calls=[];r=res();await summary({method:"POST",headers,body:{id:"123",lang:"ar"}},r);assert.equal(r.code,429);assert.deepEqual(calls,["test.upstash.io"]);
 }finally{globalThis.fetch=original;for(const k of Object.keys(env))if(prior[k]===undefined)delete process.env[k];else process.env[k]=prior[k];}
});

test("Marketplace Redis variables and Vercel OIDC budget enforcement",()=>{
 const env={VERCEL:"1",SIGNALLENS_AI_ENABLED:"true",SIGNALLENS_RESEARCH_KEY:"test-only-key-not-a-real-secret-0000000",KV_REST_API_URL:"https://test.upstash.io",KV_REST_API_TOKEN:"mock-redis-token",AI_GATEWAY_API_KEY:"mock-gateway-key"};
 assert.equal(config(env).ready,false);
 const c=config({...env,VERCEL_OIDC_TOKEN:"mock-oidc-token"});
 assert.equal(c.ready,true);assert.equal(c.gateway,"mock-oidc-token");assert.equal(c.redis,env.KV_REST_API_URL);assert.equal(c.redisToken,env.KV_REST_API_TOKEN);
});
