import test from "node:test";
import assert from "node:assert/strict";
import {config} from "../api/summary.js";
test("Use Vercel runtime OIDC token without requiring a build-time secret",()=>{
 const env={VERCEL:"1",SIGNALLENS_AI_ENABLED:"true",SIGNALLENS_RESEARCH_KEY:"mock-secret-32-characters-only-for-test",STORAGE_KV_REST_API_URL:"https://test.upstash.io",STORAGE_KV_REST_API_TOKEN:"mock-redis-token",AI_GATEWAY_API_KEY:"mock-gateway-key"};
 assert.equal(config(env).ready,false);
 const c=config(env,{"x-vercel-oidc-token":"mock-runtime-token"});
 assert.equal(c.ready,true);assert.equal(c.gateway,"mock-runtime-token");
 assert.equal(config({...env,VERCEL:"0",AI_GATEWAY_API_KEY:""},{"x-vercel-oidc-token":"untrusted-local-header"}).ready,false);
 assert.equal(config({...env,VERCEL_OIDC_TOKEN:"mock-build-token"},{"x-vercel-oidc-token":"mock-runtime-token"}).gateway,"mock-runtime-token");
});
