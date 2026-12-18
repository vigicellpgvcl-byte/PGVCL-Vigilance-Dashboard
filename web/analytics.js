import {entryMatches} from './entry-search.js';
import {annotateJointDetections,matchesJointDetection} from './joint-detection.js';
import {canonicalCircle,canonicalSquad,reportingScope,exclusionReason} from './report-scope.js';
export const REPORTS=[
 ['overview','01','Overview','Performance overview','circle','Circle performance'],
 ['squad','A','Squad wise','Squad performance','squad','Squad label report'],
 ['employee','B','Employee wise','Employee performance','employeeKey','Employee report'],
 ['category','C','Connection category','Connection category analysis','category','Connection category report'],
 ['nc','D','Non-Consumer Reports','Non-Consumer Reports','squad','Non-Consumer Reports by Squad'],
 ['assessment','E','Actual assessment','Actual assessment analysis','assessment','Actual assessment report'],
 ['date','F','Checking date','Checking date analysis','date','Checking date report'],
 ['prm','G','PRM month','PRM month analysis','prm','PRM month report'],
 ['targets','T','Target-wise report','Target-wise report · FY 2026–27','circle','Target achievement'],
 ['high','08','High-value entries','High-value assessment entries','employeeKey','High-value entries by employee'],
 ['feeder','09','Feeder analysis','Feeder analysis','feederKey','Feeder performance'],
 ['modus','10','Theft method','Theft method analysis','modus','Modus operandi report'],
 ['section','11','Section wise','Section analysis','section','Section report'],
 ['area','12','Checking area','Checking area analysis','subdivision','Area subdivision report'],
 ['quality','13','Data review','Data quality review','issue','Entries requiring review']
];
export let MONTHS=['Apr-25','May-25','Jun-25','Jul-25','Aug-25','Sep-25','Oct-25','Nov-25','Dec-25','Jan-26','Feb-26','Mar-26'];
export const serialISO=n=>Number.isFinite(n)&&n>0?new Date(Date.UTC(1899,11,30)+Math.floor(n)*86400000).toISOString().slice(0,10):'';
export const isoSerial=s=>s?(Date.parse(s+'T00:00:00Z')-Date.UTC(1899,11,30))/86400000:null;
let fiscalStart=45748,fiscalEnd=46113;
export function configureContext(meta){if(Array.isArray(meta.reportingMonths))MONTHS=[...meta.reportingMonths];fiscalStart=Number.isFinite(meta.fiscalStart)?meta.fiscalStart:null;fiscalEnd=Number.isFinite(meta.fiscalEnd)?meta.fiscalEnd:null;}
export const isNC=r=>String(r.consumer).toUpperCase().includes('NC');
export const bands=[['Not recorded',null,null],['Zero',0,0],['Up to ₹10k',0.000001,10000],['₹10k–50k',10000.000001,50000],['₹50k–1 lakh',50000.000001,100000],['Above ₹1 lakh',100000.000001,Infinity],['Negative',-Infinity,-0.000001]];
export function band(r){const a=r.assessment;if(a===null)return 'Not recorded';if(a<0)return 'Negative';if(a===0)return 'Zero';if(a<=10000)return 'Up to ₹10k';if(a<=50000)return '₹10k–50k';if(a<=100000)return '₹50k–1 lakh';return 'Above ₹1 lakh';}
export const ISSUES={
 'Missing checking date':r=>!r.date,
 'Missing actual assessment':r=>r.assessment===null,
 'Checking date outside FY':r=>r.date&&fiscalStart!==null&&fiscalEnd!==null&&(r.date<fiscalStart||r.date>=fiscalEnd),
 'Detected with zero assessment':r=>r.detected>0&&r.assessment===0,
 'Repeated SR number (review joint entries)':r=>r.repeated,
 'Missing consumer number':r=>!r.consumer,
 'Missing employee ID':r=>!r.empid
};
export function hydrate(payload,alreadyScoped=false){if(!alreadyScoped)payload=reportingScope(payload).payload;const counts=new Map();for(const row of payload.rows){const sr=row[0];counts.set(sr,(counts.get(sr)||0)+1);}return annotateJointDetections(payload.rows.map(row=>{const r=Object.fromEntries(payload.fields.map((f,i)=>[f,row[i]]));r.sourceSquad=r.squad;r.squad=canonicalSquad(r.squad);r.sourceCircle=r.circle;r.circle=canonicalCircle(r.circle);r.employeeKey=`${r.employee||'(Blank name)'} [${r.empid||'No ID'}]`;r.feederKey=`${r.feeder||'(Blank feeder)'} [${r.feederCode||'No code'}]`;r.repeated=counts.get(r.sr)>1;return r;}));}
export function filterRows(rows,f,report){const start=report==='prm'?null:isoSerial(f.start),end=report==='prm'?null:isoSerial(f.end);const min=f.min===''||f.min==null?-Infinity:Number(f.min),max=f.max===''||f.max==null?Infinity:Number(f.max);const term=(f.search||'').trim().toLowerCase();return rows.filter(r=>{
 if(report!=='feeder'&&exclusionReason(r))return false;
 if(!matchesJointDetection(r,f.joint))return false;
 if(f.modus&&(String(r.modus??'').trim()||'(Blank)')!==f.modus||f.section&&(String(r.section??'').trim()||'(Blank)')!==f.section)return false;
 if(f.circle&&canonicalCircle(r.circle)!==canonicalCircle(f.circle)||f.squad&&canonicalSquad(r.squad)!==canonicalSquad(f.squad)||f.category&&r.category!==f.category||f.employee&&r.employeeKey!==f.employee||f.prm&&r.prm!==f.prm)return false;
 if(start!==null&&(!r.date||r.date<start)||end!==null&&(!r.date||r.date>=end+1))return false;
 const amount=f.assessmentBasis==='case'?r.caseAssessment:r.assessment;
 if(amount==null&&(min!==-Infinity||max!==Infinity))return false;
 if(amount<min||amount>max)return false;
 const nc=isNC(r);if(report==='nc'&&!nc||report!=='nc'&&f.nc==='yes'&&!nc||report!=='nc'&&f.nc==='no'&&nc)return false;
 if(report==='high'&&(amount==null||amount<=100000))return false;
 if(term&&!entryMatches(r,term))return false;
 return true;
});}
export function summarize(rows){const s={count:rows.length,checked:0,detected:0,assessment:0,realization:0,tentative:0,nc:0};for(const r of rows){for(const k of ['checked','detected','assessment','realization','tentative'])s[k]+=Number(r[k])||0;if(isNC(r))s.nc++;}s.rate=s.checked?s.detected/s.checked:null;s.recovery=s.assessment?s.realization/s.assessment:null;s.gap=s.assessment-s.realization;s.missingAssessment=rows.filter(r=>r.assessment===null).length;return s;}
export function groupRows(rows,dimension,mode='exact'){const m=new Map();for(const r of rows){const keys=dimension==='issue'?Object.entries(ISSUES).filter(([,fn])=>fn(r)).map(([name])=>name):[dimension==='date'?serialISO(r.date)||'(Missing date)':dimension==='assessment'?(mode==='bands'?band(r):r.assessment===null?'(Not recorded)':Number(r.assessment).toFixed(2)):String(r[dimension]??'').trim()||'(Blank)'];for(const key of keys){if(!m.has(key))m.set(key,{key,count:0,checked:0,detected:0,assessment:0,realization:0,tentative:0});const s=m.get(key);s.count++;for(const k of ['checked','detected','assessment','realization','tentative'])s[k]+=Number(r[k])||0;}}return [...m.values()].map(r=>({...r,rate:r.checked?r.detected/r.checked:null,gap:r.assessment-r.realization}));}
export function matchGroup(r,dimension,key,mode){if(dimension==='issue')return ISSUES[key](r);if(dimension==='date')return (serialISO(r.date)||'(Missing date)')===key;if(dimension==='assessment')return (mode==='bands'?band(r):r.assessment===null?'(Not recorded)':Number(r.assessment).toFixed(2))===key;return (String(r[dimension]??'').trim()||'(Blank)')===key;}
