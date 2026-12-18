import {canonicalSquad} from './report-scope.js';
const text=v=>String(v??'').trim();
export function annotateJointDetections(rows,{identifier='sr'}={}){
 const groups=new Map();
 rows.forEach((r,index)=>{const sr=text(r.sr),consumer=text(r.consumer),date=text(r.date);const key=identifier==='consumerDate'&&consumer&&date?JSON.stringify([consumer,date]):identifier==='sr'&&sr?'sr:'+sr:'row:'+index;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);});
 for(const [key,records] of groups){const labels=[...new Set(records.map(r=>canonicalSquad(r.squad)).filter(Boolean))].sort();const combination=labels.join(' + '),values=records.filter(r=>r.assessment!==null&&r.assessment!==undefined);const assessment=values.length?values.reduce((sum,r)=>sum+(Number(r.assessment)||0),0):null;for(const r of records){r.jointCaseKey=key;r.squadCombination=combination;r.isJointDetection=labels.length>1;r.caseAssessment=assessment;r.caseEntryCount=records.length;}}
 return rows;
}
export function matchesJointDetection(row,selection){return !selection||selection==='__joint'?(!selection||row.isJointDetection):selection==='__single'?!row.isJointDetection:row.squadCombination===selection;}
export function jointDetectionSummary(rows){const groups=new Map();for(const r of rows){const key=r.squadCombination||r.squad||'(Blank)';if(!groups.has(key))groups.set(key,{combination:key,cases:new Set(),entries:0,checked:0,detected:0,assessment:0});const g=groups.get(key);g.cases.add(r.jointCaseKey||r);g.entries++;g.checked+=Number(r.checked)||0;g.detected+=Number(r.detected)||0;g.assessment+=Number(r.assessment)||0;}return [...groups.values()].map(g=>({...g,cases:g.cases.size})).sort((a,b)=>b.cases-a.cases||a.combination.localeCompare(b.combination));}
