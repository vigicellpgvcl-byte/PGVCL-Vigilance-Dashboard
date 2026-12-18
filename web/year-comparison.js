import {exclusionReason} from './report-scope.js';
import {cumulativeReports} from './cumulative-reports.js';
import {GUVNL_CIRCLE_LAKH} from './approved-targets.js';
const months=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
export function fiscalMonths(year){return months.map((m,i)=>m+'-'+String((year+(i>=9?1:0))%100).padStart(2,'0'));}
export function financialYearStatement(source,year){
 const period=fiscalMonths(year),valid=source.filter(r=>!exclusionReason(r)&&period.includes(r.prm)),mapped=valid.map(r=>({...r,prm:fiscalMonths(2026)[period.indexOf(r.prm)]}));
 const result=cumulativeReports(mapped,{guvnlTargets:year===2026?GUVNL_CIRCLE_LAKH:null,checkingSheets:'detected',approvedPosts:year===2026});
 if(year!==2026)for(const report of result.reports){for(const row of [...report.rows,...report.circles,report.total]){row.target=null;row.targetRate=null;}}
 const available=period.filter(prm=>valid.some(r=>r.prm===prm)),latest=available.at(-1)||'';
 return {...result,year,label:`FY ${year}–${String(year+1).slice(-2)}`,available,latest,period,hasAllMonths:available.length===12};
}
export function yearComparison(previous,current,approvedPrevious=null){const years=[approvedPrevious??financialYearStatement(previous,2025),financialYearStatement(current,2026)];return {years,comparisons:years[0].reports.map(before=>{const after=years[1].reports.find(r=>r.type===before.type);const rows=before.rows.filter(r=>r.code!=='UNALLOCATED POSTS').map(a=>{const b=after.rows.find(r=>r.code===a.code);const changes={};for(const k of ['checked','detected','assessment'])changes[k]={difference:b[k]-a[k],percent:a[k]?(b[k]-a[k])/a[k]:null};return {code:a.code,before:a,after:b,changes};});return {type:before.type,title:before.title,rows};})};}

// Matched cumulative PRM comparison; annual targets retain the approved full-year amounts.
export function matchedPeriodComparison(current,annual,monthly){
 const after=financialYearStatement(current,2026),index=fiscalMonths(2026).indexOf(after.latest);
 const before=structuredClone(annual);before.latest=index<0?'':fiscalMonths(2025)[index];before.available=fiscalMonths(2025).slice(0,index+1);before.hasAllMonths=index===11;before.matchedPeriod=true;
 for(const report of before.reports){
  const types=report.type==='all'?['guvnl','corp','om']:[report.type];
  for(const row of report.circles){for(const key of ['checked','sheets','detected','assessment'])row[key]=index<0?null:monthly.slice(0,index+1).reduce((sum,month)=>sum+types.reduce((n,type)=>n+month[type].find(r=>r.code===row.code)[key],0),0);row.detectionRate=row.checked?row.detected/row.checked:null;row.targetRate=index<0||!row.target?null:row.assessment/row.target;}
  // March uses the supplied final annual statement, retaining any final adjustments.
  if(index===11){const original=annual.reports.find(r=>r.type===report.type);report.circles=structuredClone(original.circles);}
  const total={sr:'',code:'TOTAL',subtotal:true};for(const key of ['target','checked','sheets','detected','assessment'])total[key]=index<0&&key!=='target'?null:report.circles.reduce((n,row)=>n+row[key],0);total.detectionRate=total.checked?total.detected/total.checked:null;total.targetRate=index<0||!total.target?null:total.assessment/total.target;report.total=total;report.rows=[...report.circles,total];
 }
 const result=yearComparison([],current,before);result.cutoff=index;result.matchedPeriod=true;return result;
}
