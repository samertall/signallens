function arr(v){if(Array.isArray(v))return v;try{const a=JSON.parse(v);return Array.isArray(a)?a:[]}catch{return []}}
function num(v){if(v===null||v===undefined||v==="")return null;const n=Number(v);return Number.isFinite(n)?n:null;}
export function classifyTopic(m){
 const e=Array.isArray(m.events)?m.events[0]:null;
 const source=[m.category,e?.category,e?.subcategory].find(x=>typeof x==="string"&&x.trim()&&!/^(other|uncategorized|unknown)$/i.test(x.trim()));
 if(source)return {category:source.trim().slice(0,80),categorySource:"source"};
 const q=[m.question,e?.title,m.slug,e?.slug].filter(Boolean).join(" ").replace(/-/g," ").toLowerCase();
 const topics=[
 ["Sports",/\b(nfl|nba|nhl|mlb|fifa|uefa|premier league|champions league|world cup|tennis|ufc|formula 1|super bowl|olympics|ncaa|cricket|playoffs|stanley cup|basketball|baseball|football|soccer|golf|mvp|touchdowns?|goals?|match|game|championship)\b/],
 ["Politics",/\b(election|presiden(?:t|tial|cy)|senate|senator|governor|prime minister|congress|parliament|republican|democrat|nominee|cabinet|trump|biden|gabbard|vote|regime|ceasefire|sanctions|government|minister|supreme court|war|nato|invasion|peace deal)\b/],
 ["Crypto",/\b(bitcoin|btc|ethereum|eth|solana|sol|crypto|xrp|dogecoin|doge|token|blockchain|stablecoin)\b/],
 ["Economy",/\b(federal reserve|fed rate|inflation|recession|interest rate|gdp|unemployment|cpi|s&p|nasdaq|oil price|gold price|tariff|stock market)\b/],
 ["Technology",/\b(openai|chatgpt|artificial intelligence|ai model|nvidia|apple|google|spacex|tesla|software|gpt|robot|satellite)\b/],
 ["Culture",/\b(oscar|academy award|grammy|emmy|box office|film|movie|album|billboard|music|celebrity|netflix)\b/],
 ["Science & environment",/\b(climate|temperature|hurricane|earthquake|wildfire|space mission|vaccine|weather|rainfall|science)\b/]
 ];
 for(const [name,pattern] of topics)if(pattern.test(q))return {category:name+" (inferred)",categorySource:"inferred"};
 return {category:"Other",categorySource:"unclassified"};
}
export function normalizeMarket(m){
 const v=String(m.version??"").toLowerCase();
 const legacy=arr(m.clobTokenIds),positions=arr(m.positionIds);
 const ids=(["2","v2"].includes(v)&&positions.length?positions:legacy.length?legacy:positions).map(x=>String(x));
 return {id:String(m.id),question:String(m.question).slice(0,500),description:String(m.description||"").slice(0,7000),
  outcomes:arr(m.outcomes).map(x=>String(x).slice(0,100)),prices:arr(m.outcomePrices).map(v=>{const n=num(v);return n!==null&&n>=0&&n<=1?n:null}),
  volume:num(m.volume24hr),end:m.endDate||m.endDateIso||null,tokens:ids,...classifyTopic(m),token:ids[0]||""};
}
export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 try{
  const url=new URL("https://gamma-api.polymarket.com/markets");
  for(const [k,v] of Object.entries({active:"true",closed:"false",limit:"80",order:"volume24hr",ascending:"false"}))url.searchParams.set(k,v);
  const r=await fetch(url,{headers:{accept:"application/json"},signal:AbortSignal.timeout(8000),redirect:"error"});
  if(!r.ok)throw Error("Upstream status "+r.status);const raw=await r.json();if(!Array.isArray(raw))throw Error("Unexpected payload");
  const markets=raw.filter(m=>m&&m.id&&m.question).map(normalizeMarket);
  res.setHeader("Cache-Control","public, s-maxage=60, stale-while-revalidate=120");
  return res.status(200).json({source:"Polymarket Gamma API",fetchedAt:new Date().toISOString(),markets});
 }catch(e){console.error("Market data unavailable",e.message);return res.status(502).json({error:"Public market data unavailable"});}
}