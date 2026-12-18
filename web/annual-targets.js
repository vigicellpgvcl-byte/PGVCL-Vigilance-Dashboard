import {sanctionedTarget} from './target-settings.js';
import {approvedTargetReport as targetReport,APPROVED_POSTS} from './approved-targets.js';
import {TARGET_MONTHS,squadType} from './targets.js';
import {exclusionReason} from './report-scope.js';
export function annualTargetAnalysis(source){
 const all=targetReport(source),byType=['om','corp','guvnl'].map(type=>({type,name:{om:'O&M Squads',corp:'Corporate squads',guvnl:'GUVNL squads'}[type],...targetReport(source,{type})}));
 const individuals=all.items.filter(r=>r.type!=='O&M'&&!r.reserve),shared=individuals.filter(r=>r.type.includes('/'));
 const combined=individuals.reduce((a,r)=>({annual:a.annual+r.annual,actual:a.actual+r.actual,units:a.units+1}),{annual:0,actual:0,units:0});combined.annual=sanctionedTarget('corp')+sanctionedTarget('guvnl');combined.posts=APPROVED_POSTS.corp+APPROVED_POSTS.guvnl;combined.achievement=combined.annual?combined.actual/combined.annual:null;combined.balance=Math.max(0,combined.annual-combined.actual);combined.excess=Math.max(0,combined.actual-combined.annual);
 const months=TARGET_MONTHS.map(prm=>({prm,om:0,corp:0,guvnl:0}));let latest=-1,overallActual=0,overallChecked=0,overallDetected=0;
 for(const r of source){if(exclusionReason(r))continue;const i=TARGET_MONTHS.indexOf(r.prm);if(i<0)continue;latest=Math.max(latest,i);overallActual+=Number(r.assessment)||0;overallChecked+=Number(r.checked)||0;overallDetected+=Number(r.detected)||0;const type=squadType(r.squad);if(!type||type!=='om'&&!String(r.empid||'').trim())continue;months[i][type]+=Number(r.assessment)||0;}
 const cumulative={om:0,corp:0,guvnl:0};for(const m of months){for(const type of Object.keys(cumulative)){cumulative[type]+=m[type];m[type+'Cumulative']=cumulative[type];}m.combined=m.corpCumulative+m.guvnlCumulative;}
 const overall={checked:overallChecked,detected:overallDetected,annual:all.total.annual,actual:overallActual,achievement:all.total.annual?overallActual/all.total.annual:null,balance:Math.max(0,all.total.annual-overallActual),excess:Math.max(0,overallActual-all.total.annual),units:all.items.length};
 return {overall,all,byType,combined,shared:shared.length,individuals,months:months.slice(0,latest+1),latest:latest<0?'':TARGET_MONTHS[latest],status:{achieved:individuals.filter(r=>r.achievement>=1).length,progress:individuals.filter(r=>r.actual>0&&r.achievement<1).length,noActual:individuals.filter(r=>r.actual<=0).length+all.items.filter(r=>r.reserve).reduce((n,r)=>n+r.posts,0)}};
}
