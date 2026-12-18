import {isNC} from './analytics.js';
import {feederFilterLabel} from './feeder-filter.js';
import {driveGroups,matchesDriveTypes} from './drive-analysis.js';
// Expanded population belongs only to the two dedicated complete-case reports.
import {canonicalSquad} from './report-scope.js';
import {annotateJointDetections} from './joint-detection.js';
export function completeMaster(payload){return annotateJointDetections(payload.rows.map((values,index)=>{const r=Object.fromEntries(payload.fields.map((key,i)=>[key,values[i]]));return {...r,sourceIndex:index,sourceSquad:r.squad,squad:canonicalSquad(r.squad),areaCircle:String(r.areaCircle??'').trim()||'(Blank)'};}));}
export function selectedFilterValues(selection){
 if(selection==null||selection==='')return null;
 if(Array.isArray(selection))return selection;
 try{const values=JSON.parse(selection);if(Array.isArray(values))return values;}catch{}
 return [selection];
}
export function matchesSelectedFilter(value,selection){const values=selectedFilterValues(selection);return values===null||values.includes(value);}
export function completeCaseSelection(rows,filters={},mode='custom'){
 const min=filters.min===''||filters.min==null?-Infinity:Number(filters.min),max=filters.max===''||filters.max==null?Infinity:Number(filters.max);if(!Number.isFinite(min)&&min!==-Infinity||!Number.isFinite(max)&&max!==Infinity||min>max)return {error:'Enter a valid assessment range: minimum must not exceed maximum.',rows:[],cases:[],areas:[]};
 const dates={start:filters.start?Date.parse(filters.start+'T00:00:00Z')/86400000+25569:null,end:filters.end?Date.parse(filters.end+'T00:00:00Z')/86400000+25569:null};
 const match=r=>(!filters.consumerType||(filters.consumerType==='nc'?isNC(r):!isNC(r)))&&(mode!=='custom'||matchesSelectedFilter(String(r.modus??'').trim()||'(Blank)',filters.modus))&&matchesDriveTypes(r,filters.driveType)&&matchesSelectedFilter(r.areaCircle,filters.areaCircle)&&(matchesSelectedFilter(String(r.subdivision??'').trim()||'(Blank)',filters.subdivision)&&matchesSelectedFilter(String(r.areaDivision??'').trim()||'(Blank)',filters.areaDivision)&&matchesSelectedFilter(feederFilterLabel(r),filters.feederSelection))&&matchesSelectedFilter(r.prm,filters.prm)&&matchesSelectedFilter(r.squad,filters.squad)&&(()=>{const values=selectedFilterValues(filters.combination);return values===null||values.some(value=>value==='__joint'?r.isJointDetection:r.squadCombination===value);})()&&matchesSelectedFilter(String(r.section??'').trim(),filters.section)&&matchesSelectedFilter(r.category,filters.category)&&(dates.start===null||r.date!=null&&r.date>=dates.start)&&(dates.end===null||r.date!=null&&r.date<dates.end+1)&&(!filters.search||[r.sr,r.consumer,r.consumerName,r.employee,r.empid].some(v=>String(v??'').toLowerCase().includes(filters.search.toLowerCase())));
 const range=r=>(r.caseAssessment!=null||min===-Infinity&&max===Infinity)&&(r.caseAssessment==null||r.caseAssessment>=min&&r.caseAssessment<=max);
 const matched=rows.filter(r=>match(r)&&range(r)),keys=new Set(matched.map(r=>r.jointCaseKey));
 // Custom mode selects whole cases. Area mode retains only rows in the selected area/entry filters.
 const selected=mode==='custom'?rows.filter(r=>keys.has(r.jointCaseKey)):matched;
 const groups=new Map(),areas=new Map();for(const r of selected){if(!groups.has(r.jointCaseKey))groups.set(r.jointCaseKey,{sr:r.sr,key:r.jointCaseKey,combination:r.squadCombination,assessment:r.caseAssessment,entries:0,checked:0,detected:0,areas:new Set()});const g=groups.get(r.jointCaseKey);g.entries++;g.checked+=Number(r.checked)||0;g.detected+=Number(r.detected)||0;g.areas.add(r.areaCircle);if(!areas.has(r.areaCircle))areas.set(r.areaCircle,{areaCircle:r.areaCircle,keys:new Set(),entries:0,checked:0,detected:0,assessment:0});const a=areas.get(r.areaCircle);a.keys.add(r.jointCaseKey);a.entries++;a.checked+=Number(r.checked)||0;a.detected+=Number(r.detected)||0;a.assessment+=Number(r.assessment)||0;}
 const cases=[...groups.values()].map(r=>({...r,areas:[...r.areas].join(' | ')}));return {rows:selected,cases,areas:[...areas.values()].map(({keys,...r})=>({...r,cases:keys.size})),totals:selected.reduce((n,r)=>{for(const k of ['assessment','checked','detected'])n[k]+=Number(r[k])||0;return n;},{assessment:0,checked:0,detected:0})};
}
export function completeSquadSummary(selection){
 const labels=['GUVNL SQ.','CORP SQ.','O&M SQ.','CORP SQ. / GUVNL SQ.','GUVNL SQ. / O&M SQ.','CORP SQ. / O&M SQ.','CORP SQ. / GUVNL SQ. / O&M SQ.'];
 const canonical=label=>label.split(' / ').sort().join(' + '),groups=new Map(labels.map(label=>[canonical(label),{label,detected:0,assessment:0,cases:0}]));
 for(const c of selection.cases){const key=c.combination||'(Blank squad label)';if(!groups.has(key))groups.set(key,{label:key.replaceAll(' + ',' / '),detected:0,assessment:0,cases:0});const g=groups.get(key);g.detected+=c.detected;g.assessment+=Number(c.assessment)||0;g.cases++;}
 const rows=[...groups.values()],total=rows.reduce((n,r)=>({label:'PGVCL Total',detected:n.detected+r.detected,assessment:n.assessment+r.assessment,cases:n.cases+r.cases}),{label:'PGVCL Total',detected:0,assessment:0,cases:0});return {rows,total};
}

export function areaSdnSummary(rows,{feederWise=false}={}){
 const groups=new Map();for(const row of rows){const areaCircle=String(row.areaCircle??'').trim()||'(Blank)',subdivision=String(row.subdivision??'').trim()||'(Blank)',feederName=String(row.feeder??'').trim()||'(Blank)',feederCode=String(row.feederCode??'').trim()||'(Blank)',key=JSON.stringify(feederWise?[areaCircle,subdivision,feederName,feederCode]:[areaCircle,subdivision]);if(!groups.has(key))groups.set(key,{areaCircle,subdivision,feederName,feederCode,rows:[]});groups.get(key).rows.push(row);}
 return [...groups.values()].map(({areaCircle,subdivision,feederName,feederCode,rows})=>({...driveGroups(rows.map(row=>({...row,areaCircle})), 'areaCircle')[0],areaCircle,subdivision,...(feederWise?{feederName,feederCode}:{})}));
}
