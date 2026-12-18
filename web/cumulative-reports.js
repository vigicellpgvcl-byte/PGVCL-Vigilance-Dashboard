import {squadAnnualTarget,TARGET_SETTINGS} from './target-settings.js';
import {APPROVED_POSTS} from './approved-targets.js';
import {SQUAD_CIRCLES,canonicalCircle,canonicalSquad,exclusionReason} from './report-scope.js';
import {OM_TARGETS,TARGET_MONTHS,INDIVIDUAL_TARGET,squadType} from './targets.js';
export const CIRCLE_CODES=['RCC','RRC','MRB','PBR','JMN','BHJ','ANJ','JND','AMR','BTD','BVN','SNR'];
export const REPORT_TITLES={guvnl:'GUVNL IC SQUAD CUMULATIVE REPORT',corp:'CORP. IC SQUAD CUMULATIVE REPORT',om:'O & M SQUAD CUMULATIVE REPORT',all:'CUMULATIVE REPORT'};
const empty=(circle,i)=>({sr:i+1,circle,code:CIRCLE_CODES[i],target:0,checked:0,sheets:null,detected:0,assessment:0});
const finish=r=>({...r,detectionRate:r.checked?r.detected/r.checked:null,targetRate:r.target?r.assessment/r.target:null});
const sum=(rows,code)=>finish(rows.reduce((a,r)=>{for(const k of ['target','checked','detected','assessment'])a[k]+=r[k];if(r.sheets!==null)a.sheets=(a.sheets||0)+r.sheets;return a;},{sr:'',code,target:0,checked:0,sheets:null,detected:0,assessment:0,subtotal:true}));
export function cumulativeReports(source,{guvnlTargets=null,checkingSheets='unavailable',approvedPosts=false}={}){
 const valid=source.filter(r=>!exclusionReason(r)&&TARGET_MONTHS.includes(r.prm)).map(r=>({...r,circle:canonicalCircle(r.circle),squad:canonicalSquad(r.squad)})),latestIndex=valid.reduce((latest,r)=>Math.max(latest,TARGET_MONTHS.indexOf(r.prm)),-1),latest=TARGET_MONTHS[latestIndex]||'';
 const data=Object.fromEntries(['guvnl','corp','om'].map(type=>[type,SQUAD_CIRCLES.map((circle,i)=>({...empty(circle,i),sheets:checkingSheets==='detected'?0:null}))]));
 for(let i=0;i<12;i++){data.om[i].target=OM_TARGETS[SQUAD_CIRCLES[i]];if(guvnlTargets)data.guvnl[i].target=(guvnlTargets[CIRCLE_CODES[i]]||0)*100000;}
 // Annual targets: each Employee ID is counted once. Its latest PRM squad circle is the allocation when a transfer occurs.
 const roster=new Map();for(const r of valid){const type=squadType(r.squad),id=String(r.empid||'').trim();if(!['corp','guvnl'].includes(type)||!id)continue;const previous=roster.get(id);if(!previous||TARGET_MONTHS.indexOf(r.prm)>=previous.month)roster.set(id,{type,circle:r.circle,month:TARGET_MONTHS.indexOf(r.prm)});}
 for(const {type,circle}of roster.values())if(type!=='guvnl'||!guvnlTargets)data[type][SQUAD_CIRCLES.indexOf(circle)].target+=squadAnnualTarget(type);
 if(approvedPosts&&TARGET_SETTINGS.corpCircleLakh)for(let i=0;i<12;i++)data.corp[i].target=TARGET_SETTINGS.corpCircleLakh[CIRCLE_CODES[i]]*100000;
 let unsupportedRows=0;for(const r of valid){const type=squadType(r.squad);if(!data[type]){unsupportedRows++;continue;}const out=data[type][SQUAD_CIRCLES.indexOf(r.circle)];out.checked+=Number(r.checked)||0;out.detected+=Number(r.detected)||0;out.assessment+=Number(r.assessment)||0;if(checkingSheets==='detected')out.sheets=(out.sheets||0)+(Number(r.detected)||0);}
 const reserve={corp:0,guvnl:0};if(approvedPosts)for(const type of ['corp','guvnl'])reserve[type]=Math.max(0,APPROVED_POSTS[type]*squadAnnualTarget(type)-data[type].reduce((n,r)=>n+r.target,0));
 const all=SQUAD_CIRCLES.map((circle,i)=>({...sum(['guvnl','corp','om'].map(type=>data[type][i]),CIRCLE_CODES[i]),sr:i+1,circle,subtotal:false}));
 const reports=Object.entries({...data,all}).map(([type,raw])=>{const circles=raw.map(finish),rzone=sum(circles.slice(0,8),'R ZONE'),bzone=sum(circles.slice(8),'B ZONE'),reserveTarget=type==='all'?reserve.corp+reserve.guvnl:reserve[type]||0,unallocated=finish({sr:'',code:'UNALLOCATED POSTS',target:reserveTarget,checked:0,sheets:checkingSheets==='detected'?0:null,detected:0,assessment:0,subtotal:true}),total=sum([...circles,...(reserveTarget?[unallocated]:[])],'TOTAL');return {type,title:REPORT_TITLES[type],circles,rows:[...circles.slice(0,8),rzone,...circles.slice(8),bzone,...(reserveTarget?[unallocated]:[]),total],total};});
 return {latest,latestIndex,reports,unsupportedRows,sourceRows:valid.length,checkingSheets,officialGuvnl:!!guvnlTargets};
}

// Reuse the cumulative statement's latest-PRM Employee-ID allocation rule.
export function automaticCorporateCircleLakh(source,perSquadLakh=TARGET_SETTINGS.squadLakh.corp){const roster=new Map();for(const r of source){if(exclusionReason(r))continue;const month=TARGET_MONTHS.indexOf(r.prm),type=squadType(r.squad),id=String(r.empid||'').trim();if(month<0||!id||!['corp','guvnl'].includes(type))continue;const previous=roster.get(id);if(!previous||month>=previous.month)roster.set(id,{type,circle:canonicalCircle(r.circle),month});}const values=Object.fromEntries(CIRCLE_CODES.map(c=>[c,0]));for(const r of roster.values())if(r.type==='corp')values[CIRCLE_CODES[SQUAD_CIRCLES.indexOf(r.circle)]]+=perSquadLakh;return values;}
