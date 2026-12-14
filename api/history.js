const windows={"1d":60,"1w":3600,"1m":10800};
export function normalizeHistory(payload){
  if(!Array.isArray(payload?.data))throw new Error("Unexpected v2 history payload");
  const points=new Map();
  for(const row of payload.data){
    if(row.timestamp===null||row.price===null||row.timestamp===""||row.price==="")continue;
    let t=Number(row.timestamp);
    if(!Number.isFinite(t)&&typeof row.timestamp==="string")t=Date.parse(row.timestamp)/1000;
    if(t>1e12)t/=1000;
    const p=Number(row.price);
    if(Number.isFinite(t)&&t>0&&Number.isFinite(p)&&p>=0&&p<=1)points.set(Math.floor(t),{t:Math.floor(t),p});
  }
  return [...points.values()].sort((a,b)=>a.t-b.t).slice(-2000);
}
export default async function handler(req,res){
  if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
  const {token,interval}=req.query||{};
  if(typeof token!=="string"||!/^\d{1,80}$/.test(token)||!Object.hasOwn(windows,interval))return res.status(400).json({error:"Invalid history request"});
  try{
    const url=new URL("https://data-api.polymarket.com/v2/prices-history");
    url.searchParams.set("token_id",token);url.searchParams.set("interval",interval);
    url.searchParams.set("bucket_seconds",String(windows[interval]));
    url.searchParams.set("limit","2000");
    const r=await fetch(url,{headers:{accept:"application/json"},signal:AbortSignal.timeout(8000),redirect:"error"});
    if(!r.ok)throw Error("Upstream status "+r.status);
    const payload=await r.json(),history=normalizeHistory(payload);
    res.setHeader("Cache-Control","public, s-maxage=120, stale-while-revalidate=300");
    return res.status(200).json({source:"Polymarket Data API v2",history});
  }catch(e){console.error("History unavailable",e.message);return res.status(502).json({error:"Public price history unavailable"});}
}