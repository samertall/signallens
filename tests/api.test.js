import test from "node:test";
import assert from "node:assert/strict";
import history,{normalizeHistory} from "../api/history.js";
import markets,{normalizeMarket} from "../api/markets.js";
import summary,{config,matches,parseBrief} from "../api/summary.js";
function res(){return {code:0,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
test("v2 normalization sorts, deduplicates and excludes invalid prices",()=>{
 assert.deepEqual(normalizeHistory({data:[{timestamp:20,price:"0.2"},{timestamp:10,price:0},{timestamp:20,price:".3"},{timestamp:30,price:null},{timestamp:40,price:2}]}),[{t:10,p:0},{t:20,p:.3}]);
 assert.throws(()=>normalizeHistory({history:[]}));
});
test("history rejects malformed requests",async()=>{const r=res();await history({method:"GET",query:{token:"../",interval:"1w"}},r);assert.equal(r.code,400);});
test("history requests new v2 endpoint",async()=>{const original=globalThis.fetch;try{globalThis.fetch=async url=>{assert.equal(url.hostname,"data-api.polymarket.com");assert.equal(url.pathname,"/v2/prices-history");assert.equal(url.searchParams.get("token_id"),"123");assert.equal(url.searchParams.get("bucket_seconds"),"3600");return new Response(JSON.stringify({data:[{timestamp:10,price:"0.5"}]}));};const r=res();await history({method:"GET",query:{token:"123",interval:"1w"}},r);assert.equal(r.code,200);assert.equal(r.body.history[0].p,.5);}finally{globalThis.fetch=original;}});
test("market normalization handles v1 and v2 tokens without inventing prices",()=>{assert.deepEqual(normalizeMarket({id:1,question:"Example",outcomes:'["Yes","No"]',outcomePrices:'[null,"0.4"]',clobTokenIds:'["12","34"]'}).prices,[null,.4]);assert.deepEqual(normalizeMarket({id:2,question:"Example",version:"v2",clobTokenIds:["old"],positionIds:["new"]}).tokens,["new"]);});
test("market endpoint rejects unsupported methods",async()=>{const r=res();await markets({method:"POST"},r);assert.equal(r.code,405);});
test("AI fails closed without configuration",async()=>{assert.equal(config({}).ready,false);const r=res();await summary({method:"POST"},r);if(!config().ready)assert.equal(r.code,503);});
test("AI access and structured validation",()=>{assert.equal(matches("foo","bar"),false);assert.equal(matches("foo","foo"),true);assert.throws(()=>parseBrief('{"overview":"x"}'));assert.deepEqual(parseBrief('{"overview":"a","resolution":"b","limitations":"c","extra":"x"}'),{overview:"a",resolution:"b",limitations:"c"});});
