import {TARGET_SETTINGS,TARGET_CODES,squadAnnualTarget} from './target-settings.js';
import {SQUAD_CIRCLES,canonicalCircle,canonicalSquad,exclusionReason} from './report-scope.js';
export const TARGET_FY='FY 2026–27';
export const TARGET_MONTHS=['Apr-26','May-26','Jun-26','Jul-26','Aug-26','Sep-26','Oct-26','Nov-26','Dec-26','Jan-27','Feb-27','Mar-27'];
export const OM_TARGETS=Object.fromEntries(SQUAD_CIRCLES.map((name,i)=>[name,null]));
SQUAD_CIRCLES.forEach((name,i)=>Object.defineProperty(OM_TARGETS,name,{get:()=>TARGET_SETTINGS.omLakh[TARGET_CODES[i]]*100000,enumerable:true,configurable:true}));
export const INDIVIDUAL_TARGET=35000000;
export function squadType(value){const s=canonicalSquad(value).toUpperCase().replace(/[^A-Z0-9]/g,'');return s==='OMSQ'?'om':s==='CORPSQ'?'corp':s==='GUVNLSQ'?'guvnl':'';}
export function targetReport(source,{circle='',squad='',prm='',type='',search=''}={}){
 const month=prm?TARGET_MONTHS.indexOf(prm):11;if(month<0)return {items:[],invalidMonth:true,months:0};
 const allowed=source.filter(r=>!exclusionReason(r)).map(r=>({...r,squad:canonicalSquad(r.squad)})),selection=canonicalCircle(circle),chosenType=squad?squadType(squad):'';
 const matches=r=>(!selection||canonicalCircle(r.circle)===selection)&&(!squad||r.squad===canonicalSquad(squad));
 const groups=new Map();
 if((!squad||chosenType==='om')&&(!type||type==='om'))for(const c of SQUAD_CIRCLES){if(selection&&c!==selection)continue;groups.set('om:'+c,{key:'om:'+c,name:c,type:'O&M',annual:OM_TARGETS[c],actual:0,monthActual:0,count:0});}
 // One annual target per Employee ID, even after a Corporate/GUVNL label change.
 const roster=new Map();for(const r of allowed){const t=squadType(r.squad),id=String(r.empid||'').trim();if(!TARGET_MONTHS.includes(r.prm)||!['corp','guvnl'].includes(t)||!id||!matches(r)||type&&type!==t)continue;if(!roster.has(id))roster.set(id,{name:r.employee||'Unnamed employee',types:new Set(),latest:-1,targetType:t});const person=roster.get(id);person.types.add(t);const mi=TARGET_MONTHS.indexOf(r.prm);if(mi>=person.latest){person.latest=mi;person.targetType=t;}}
 for(const [id,r]of roster)groups.set('individual:'+id,{key:'individual:'+id,name:`${r.name} [${id}]`,type:[...r.types].map(t=>t==='corp'?'Corporate':'GUVNL').join(' / '),annual:squadAnnualTarget(r.targetType),actual:0,monthActual:0,count:0});
 let unassignedRows=0,unassignedActual=0;for(const r of allowed){if(!matches(r))continue;const t=squadType(r.squad);if(!t||type&&type!==t)continue;const m=TARGET_MONTHS.indexOf(r.prm);if(m<0||m>month)continue;const id=String(r.empid||'').trim(),key=t==='om'?'om:'+canonicalCircle(r.circle):'individual:'+id,g=groups.get(key);if(!g){if(t!=='om'&&!id){unassignedRows++;unassignedActual+=Number(r.assessment)||0;}continue;}const actual=Number(r.assessment)||0;g.actual+=actual;g.count++;if(!prm||m===month)g.monthActual+=actual;}
 let items=[...groups.values()].map(g=>{const target=g.annual*(month+1)/12;return {...g,target,achievement:target?g.actual/target:null,balance:Math.max(0,target-g.actual),excess:Math.max(0,g.actual-target)};});
 const term=search.trim().toLowerCase();if(term)items=items.filter(g=>(g.name+' '+g.type).toLowerCase().includes(term));
 const total=items.reduce((s,g)=>{for(const k of ['annual','target','actual','monthActual','balance','excess','count'])s[k]+=g[k];return s;},{annual:0,target:0,actual:0,monthActual:0,balance:0,excess:0,count:0});total.achievement=total.target?total.actual/total.target:null;
 return {items,total,months:month+1,prm,unassignedRows,unassignedActual,sourceFYRows:allowed.filter(r=>TARGET_MONTHS.includes(r.prm)).length};
}
