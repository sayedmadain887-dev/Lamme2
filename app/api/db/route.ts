import fs from "fs";import path from "path";
import {seed} from "@/lib/seed";import {merge,act,ready} from "@/lib/server";
export const dynamic="force-dynamic";
const FILE=path.join(process.cwd(),"data","db.json");
function load():{v:number;data:any}{if(!fs.existsSync(FILE))return {v:0,data:seed};return JSON.parse(fs.readFileSync(FILE,"utf8"))}
export async function GET(r:Request){const s=load();return Response.json(Number(new URL(r.url).searchParams.get("v"))===s.v?{v:s.v}:s)}
export async function POST(r:Request){const m=await r.json();const s=load();
 if(s.data.ops?.includes(m.op))return Response.json({ok:true});
 const res=m.type==="merge"?merge(m.base,m.next,s.data):act(s.data,m);
 if(typeof res==="string")return Response.json({error:res});
 const data={...ready(res),ops:[...(s.data.ops??[]),m.op].slice(-500)};
 fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE,JSON.stringify({v:s.v+1,data}));
 return Response.json({ok:true})}
