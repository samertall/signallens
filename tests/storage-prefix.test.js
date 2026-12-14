import test from "node:test";
import assert from "node:assert/strict";
import {config} from "../api/summary.js";
test("Recognize STORAGE-prefixed Marketplace credentials without mixing pairs",()=>{
 const e={VERCEL:"1",VERCEL_OIDC_TOKEN:"mock-oidc",SIGNALLENS_AI_ENABLED:"true",SIGNALLENS_RESEARCH_KEY:"mock-secret-32-characters-only-for-test",STORAGE_KV_REST_API_URL:"https://test.upstash.io",STORAGE_KV_REST_API_TOKEN:"mock-storage-token",KV_REST_API_URL:"https://other.upstash.io"};
 const c=config(e);assert.equal(c.ready,true);assert.equal(c.redis,e.STORAGE_KV_REST_API_URL);assert.equal(c.redisToken,e.STORAGE_KV_REST_API_TOKEN);
 assert.equal(config({...e,STORAGE_KV_REST_API_TOKEN:""}).ready,false);
});
