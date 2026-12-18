import {isNC} from './analytics.js';
import {completeCaseSelection} from './complete-cases.js';
import {fullCircleName} from './circle-names.js';
const clean=value=>String(value??'').trim().replace(/\s+/g,' ');
export function repeatIdentity(row){const value=clean(isNC(row)?row.consumerName:row.consumer);if(/^(?:NC|NB|N\/?A|NIL|NONE|NULL|NOT AVAILABLE|NEW|0+|[-.]+)$/i.test(value))return null;return value?(isNC(row)?'nc:':'consumer:')+value.toUpperCase():null;}
// This optional analysis consumes the existing filtered selection; it never changes the master or other reports.
export function repeatedConsumers(selection,minimum=2){
 if(selection.error)return {...selection,repeatConsumers:[]};
 const detected=new Set(selection.cases.filter(c=>Number(c.detected)>0&&clean(c.sr)).map(c=>c.key)),groups=new Map();
 for(const row of selection.rows){const key=repeatIdentity(row);if(!key||!detected.has(row.jointCaseKey))continue;if(!groups.has(key))groups.set(key,{key,type:isNC(row)?'NC':'Consumer',numbers:new Set(),names:new Set(),areas:new Set(),divisions:new Set(),sdns:new Set(),feeders:new Set(),caseKeys:new Set(),dates:[],rows:[]});const g=groups.get(key);g.numbers.add(clean(row.consumer));g.names.add(clean(row.consumerName));g.areas.add(fullCircleName(row.areaCircle));g.divisions.add(clean(row.areaDivision));g.sdns.add(clean(row.subdivision));g.feeders.add([clean(row.feeder),clean(row.feederCode)].filter(Boolean).join(' / '));g.caseKeys.add(row.jointCaseKey);if(row.date!=null&&Number.isFinite(Number(row.date)))g.dates.push(Number(row.date));g.rows.push(row);}
 const threshold=Math.max(2,Math.floor(Number(minimum)||2)),join=set=>[...set].filter(Boolean).join(' | ');
 const consumers=[...groups.values()].filter(g=>g.caseKeys.size>=threshold).map(g=>({...g,consumer:join(g.numbers),consumerName:join(g.names),areaCircle:join(g.areas),areaDivision:join(g.divisions),subdivision:join(g.sdns),feeder:join(g.feeders),caseCount:g.caseKeys.size,firstDate:g.dates.length?g.dates.reduce((a,b)=>Math.min(a,b),Infinity):null,lastDate:g.dates.length?g.dates.reduce((a,b)=>Math.max(a,b),-Infinity):null,assessment:g.rows.reduce((s,r)=>s+(Number(r.assessment)||0),0)})).sort((a,b)=>b.caseCount-a.caseCount||b.assessment-a.assessment||a.consumer.localeCompare(b.consumer));
 const keys=new Set(consumers.flatMap(g=>[...g.caseKeys]));return {...completeCaseSelection(selection.rows.filter(r=>keys.has(r.jointCaseKey)),{},'custom'),repeatConsumers:consumers};
}
export const repeatColumns=[['type','Type'],['consumer','Consumer Number'],['consumerName','Consumer Name'],['areaCircle','Area Circle'],['areaDivision','Area Division'],['subdivision','SDN (Checking Area)'],['feeder','Feeder Name / ID'],['caseCount','Theft Cases'],['firstDate','First Checking Date'],['lastDate','Latest Checking Date'],['assessment','Actual Assessment Rs Lakh']];
const date=n=>n==null?'':new Date(Date.UTC(1899,11,30)+n*86400000).toISOString().slice(0,10);
export function repeatSummarySheet(result){return {name:'Repeated Consumers',headers:repeatColumns.map(([,label])=>label),rows:result.repeatConsumers.map(g=>repeatColumns.map(([key])=>key==='assessment'?g.assessment/100000:['firstDate','lastDate'].includes(key)?date(g[key]):g[key])),units:'Assessment in INR lakh; distinct detected SR cases within selected report filters; NC names require area verification',amountColumns:[10]};}
