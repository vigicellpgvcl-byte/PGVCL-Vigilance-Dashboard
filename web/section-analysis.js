import {summarize,filterRows,groupRows} from './analytics.js';
export const fieldValue=v=>String(v??'').trim()||'(Blank)';
export function sectionComparison(rows,filters,dimension='employeeKey'){
 const population=filterRows(rows,{...filters,section:''},'section'),groups=new Map();
 for(const r of population){const section=String(r.section??'').trim()||'126';if(!['126','135'].includes(section))continue;const key=dimension==='section'?section:fieldValue(r[dimension]);if(!groups.has(key))groups.set(key,{key,types:new Set(),s126:[],s135:[]});const g=groups.get(key);g.types.add(r.squad||'(Blank)');g['s'+section].push(r);}
 return [...groups.values()].map(g=>({key:g.key,types:[...g.types].sort().join(', '),s126:summarize(g.s126),s135:summarize(g.s135)}));
}
export function rankSectionComparison(items,mode='detected'){
 const section=mode==='detected126'?'s126':mode==='detected135'?'s135':null,metric=section?'detected':['count','assessment'].includes(mode)?mode:'detected';
 return items.map(r=>({...r,rankValue:section?r[section][metric]:r.s126[metric]+r.s135[metric]})).sort((a,b)=>b.rankValue-a.rankValue||a.key.localeCompare(b.key)).map((r,i)=>({...r,rank:i+1}));
}

// Report-local copies ensure blank classification never changes stored rows or other reports.
export function sectionReportSelection(rows,filters){const blank=value=>!String(value??'').trim();const population=filters.section==='(Blank)'?rows.filter(r=>blank(r.section)):rows;return filterRows(population.map(r=>blank(r.section)?{...r,section:'126'}:r),{...filters,section:filters.section==='(Blank)'?'126':filters.section},'section');}
export function sectionReportGroups(rows,dimension='employeeKey',mode='exact'){const counts=new Map();for(const r of rows){const key=dimension==='section'?(String(r.section??'').trim()||'126'):fieldValue(r[dimension]);if(!counts.has(key))counts.set(key,{detected126:0,detected135:0});const section=String(r.section??'').trim()||'126';if(section==='126'||section==='135')counts.get(key)['detected'+section]+=Number(r.detected)||0;}return groupRows(rows,dimension,mode).map(r=>{const totals=counts.get(r.key)||{detected126:0,detected135:0};return {...r,...totals,detectedTotal:totals.detected126+totals.detected135};});}

export function rankSectionReportGroups(groups,mode='detected'){const metric=mode==='detected126'?'detected126':mode==='detected135'?'detected135':mode==='assessment'?'assessment':'detectedTotal';return groups.map(group=>({...group})).sort((a,b)=>b[metric]-a[metric]||a.key.localeCompare(b.key)).map((group,index)=>({...group,rank:index+1}));}
