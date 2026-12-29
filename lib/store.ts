"use client";
import type {Task,Settings} from "./ops";
import {uid,today} from "./util";
export {uid,today};
import {useEffect,useState} from "react";
export type Vehicle={id:string;owner:string;phone:string;brand:string;model:string;color:string;plate:string;consent:boolean;notes:string[];outside:{date:string;text:string}[]};
export type Booking={id:string;vid:string;cat:string;services:string[];total:number;date:string;time:string;notes:string;image?:string;status:number;paid:boolean;photos?:string[];source?:"walk"|"web";urgent?:boolean;queue?:number;condition?:string;tasks?:Task[];added?:{name:string;price:number}[];skipped?:string[];expense?:number;final?:number;method?:string;paidAt?:string;cancelled?:boolean;delivered?:boolean};
export type DB={users?:{user:string;pass:string;name:string;dept:string}[];quick?:Record<string,string[]>;activity?:{id:string;at:string;user:string;text:string;bid?:string}[];ops?:string[];settings?:Settings;log?:{id:string;at:string;text:string;bid?:string}[];seen?:string;stock?:{item:string;qty:number;min:number}[];moves?:{at:string;item:string;qty:number;bid?:string;dept:string}[];requests?:{id:number;item:string;qty:number;dept:string;done:boolean}[];vehicles:Vehicle[];bookings:Booking[];offers?:{phone:string;code:string;used:boolean}[];points:{phone:string;date:string;text:string;value:number;ref?:string}[]};
const KEY="lamaan-cache",OUT="lamaan-outbox";
export const nextId=(l:{id:string}[])=>String(Math.max(0,...l.map(x=>+x.id||0))+1);
export const daysSince=(d:string)=>Math.floor((Date.now()-new Date(d).getTime())/864e5);
export const lastVisit=(db:DB,vid:string)=>db.bookings.filter(b=>b.vid===vid&&b.status>=3).map(b=>b.date).sort().pop();
export const addMonths=(d:string,m:number)=>{const x=new Date(d);x.setMonth(x.getMonth()+m);return x.toISOString().slice(0,10)};
const read=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)??"")}catch{return d}};
let busy=false,fails=0;
const fail=(detail:string)=>dispatchEvent(new CustomEvent("db-error",{detail}));
export async function flush(){if(busy)return;busy=true;try{let q=read<object[]>(OUT,[]);while(q.length){const r=await fetch("/api/db",{method:"POST",body:JSON.stringify(q[0]),signal:AbortSignal.timeout(15000)});
 if(!r.ok){if(++fails<3)break;fail("تعذر حفظ آخر عملية، جرّبها مرة تانية")}else{const j=await r.json();if(j.error)fail(j.error)}fails=0;q=read<object[]>(OUT,[]).slice(1);localStorage.setItem(OUT,JSON.stringify(q))}}catch{}finally{busy=false}}
export function send(body:object){try{localStorage.setItem(OUT,JSON.stringify([...read<object[]>(OUT,[]),{...body,op:uid("OP")}]))}catch{fail("مساحة المتصفح ممتلئة");return false}flush();return true}
// يرسل السجلات التي تغيرت فقط، حتى لا تمتلئ مساحة المتصفح
function slim(base:DB,next:DB){const b:any={...base},n:any={...next};for(const k of Object.keys(n)){const x=b[k],y=n[k];if(JSON.stringify(x)===JSON.stringify(y)){delete b[k];delete n[k]}
 else if(k!=="settings"&&Array.isArray(x)&&Array.isArray(y)){const xs=new Set(x.map(i=>JSON.stringify(i))),ys=new Set(y.map(i=>JSON.stringify(i)));b[k]=x.filter(i=>!ys.has(JSON.stringify(i)));n[k]=y.filter(i=>!xs.has(JSON.stringify(i)))}}return {base:b,next:n}}
const cache=(d:DB)=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
export function useDB(){
 const [db,set]=useState<DB|null>(null);const [error,setError]=useState("");const [online,setOnline]=useState(true);
 useEffect(()=>{let v=-1,live=true,pulling=false;set(read<DB|null>(KEY,null));
  const pull=async()=>{if(pulling)return;pulling=true;flush();try{const j=await (await fetch(`/api/db?v=${v}`,{cache:"no-store",signal:AbortSignal.timeout(15000)})).json();if(!live)return;setOnline(true);dispatchEvent(new CustomEvent("net",{detail:true}));
    if(j.data){if(read<object[]>(OUT,[]).length)set(d=>d??j.data);else{v=j.v;set(j.data);cache(j.data)}}}catch{setOnline(false);dispatchEvent(new CustomEvent("net",{detail:false}))}finally{pulling=false}};
  const onErr=(e:Event)=>setError((e as CustomEvent).detail);addEventListener("db-error",onErr);pull();const t=setInterval(pull,2000);return()=>{live=false;clearInterval(t);removeEventListener("db-error",onErr)}},[]);
 const save=(n:DB)=>{if(!db||!send({type:"merge",...slim(db,n)}))return false;set(n);cache(n);setError("");return true};
 return {db,save,error,online};
}
