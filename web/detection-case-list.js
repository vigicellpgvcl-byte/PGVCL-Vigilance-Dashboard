import {searchEntries} from './entry-search.js';
import {fullCircleList} from './circle-names.js';
const unique=values=>[...new Set(values.map(value=>String(value??'').trim()).filter(Boolean))].join(' | ');
export const caseListColumns=[['sr','SR No.'],['dates','Checking Date(s)'],['areas','Area Circle(s)'],['subdivisions','SDN (Checking Area)'],['consumers','Consumer No. / NC'],['combination','Checking Squad'],['checked','Connections Checked'],['detected','Detection (Nos.)'],['assessment','Actual Assessment (Rs.)']];
const date=value=>new Date(Date.UTC(1899,11,30)+Number(value)*86400000).toISOString().slice(0,10);
// Uses already qualified cases and their original complete-case totals.
export function detectionCaseList(result,label=null,query=''){
 const key=label===null?null:label.split(' / ').sort().join(' + '),cases=(result?.cases||[]).filter(c=>key===null||(c.combination||'(Blank squad label)')===key),keys=new Set(cases.map(c=>c.key)),entries=(result?.rows||[]).filter(r=>keys.has(r.jointCaseKey)),matching=new Set(searchEntries(entries,query).map(r=>r.jointCaseKey)),grouped=new Map();
 for(const entry of entries){if(!grouped.has(entry.jointCaseKey))grouped.set(entry.jointCaseKey,[]);grouped.get(entry.jointCaseKey).push(entry);}
 const rows=cases.filter(c=>matching.has(c.key)).map(c=>{const es=grouped.get(c.key)||[];return {...c,areas:fullCircleList(c.areas),dates:unique([...new Set(es.map(r=>r.date).filter(v=>v!=null))].sort((a,b)=>a-b).map(date)),subdivisions:unique(es.map(r=>r.subdivision)),consumers:unique(es.map(r=>r.consumer))};});
 return {rows,totals:rows.reduce((t,r)=>({cases:t.cases+1,checked:t.checked+r.checked,detected:t.detected+r.detected,assessment:t.assessment+(Number(r.assessment)||0)}),{cases:0,checked:0,detected:0,assessment:0})};
}
export function caseListExportRows(list){return [caseListColumns.map(([,label])=>label),...list.rows.map(r=>caseListColumns.map(([key])=>r[key]??'')),['TOTAL','','','','','',list.totals.checked,list.totals.detected,list.totals.assessment]];}
