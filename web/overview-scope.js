import {TARGET_SETTINGS} from './target-settings.js';
import {canonicalCircle} from './report-scope.js';
import {annualTargetAnalysis} from './annual-targets.js';
import {approvedTargetReport,GUVNL_CIRCLE_LAKH} from './approved-targets.js';
import {cumulativeReports} from './cumulative-reports.js';
const cumulativeCache=new WeakMap(),annualCache=new WeakMap();
function wholeAnnual(source){const signature=JSON.stringify(TARGET_SETTINGS),cached=annualCache.get(source);if(cached?.signature===signature)return cached.data;const data=annualTargetAnalysis(source);annualCache.set(source,{signature,data});return data;}
export function overviewCumulativeData(source){const signature=JSON.stringify(TARGET_SETTINGS),cached=cumulativeCache.get(source);if(cached?.signature===signature)return cached.data;const data=cumulativeReports(source,{guvnlTargets:GUVNL_CIRCLE_LAKH,checkingSheets:'detected',approvedPosts:true});cumulativeCache.set(source,{signature,data});return data;}
export function scopeCumulative(data,circle=''){
 const selected=canonicalCircle(circle);if(!selected)return data;
 return {...data,reports:data.reports.map(report=>{const row=report.circles.find(r=>r.circle===selected),total={...row,sr:'',code:'TOTAL',subtotal:true};return {...report,circles:[row],rows:[row,total],total};})};
}
export function overviewAnnualAnalysis(source,circle=''){
 const selected=canonicalCircle(circle);if(!selected)return wholeAnnual(source);
 const circleRows=source.filter(r=>canonicalCircle(r.circle)===selected),a=annualTargetAnalysis(circleRows);
 const reports=overviewCumulativeData(source).reports;
 const totals=type=>reports.find(r=>r.type===type).circles.find(r=>r.circle===selected);
 const result=approvedTargetReport(circleRows,{circle:selected});
 a.byType=a.byType.map(r=>{const t=totals(r.type);return {...r,total:{...r.total,annual:t.target,target:t.target,actual:t.assessment,achievement:t.target?t.assessment/t.target:null,balance:Math.max(0,t.target-t.assessment)},items:result.items.filter(item=>r.type==='om'?item.type==='O&M':item.type.includes(r.type==='corp'?'Corporate':'GUVNL'))};});
 const t=totals('all');a.overall={...a.overall,units:result.items.length,checked:t.checked,detected:t.detected,annual:t.target,actual:t.assessment,achievement:t.target?t.assessment/t.target:null,balance:Math.max(0,t.target-t.assessment),excess:Math.max(0,t.assessment-t.target)};
 a.individuals=result.items.filter(r=>r.type!=='O&M'&&!r.reserve);
 const corp=totals('corp'),guvnl=totals('guvnl');a.combined={...a.combined,annual:corp.target+guvnl.target,actual:corp.assessment+guvnl.assessment,units:a.individuals.length};a.combined.achievement=a.combined.annual?a.combined.actual/a.combined.annual:null;a.combined.balance=Math.max(0,a.combined.annual-a.combined.actual);
 return a;
}
