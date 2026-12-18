import {TARGET_SETTINGS,TARGET_CODES,squadAnnualTarget,overallAnnualTarget} from './target-settings.js';
import {targetReport,INDIVIDUAL_TARGET,squadType,TARGET_MONTHS} from './targets.js';
import {exclusionReason} from './report-scope.js';
export const APPROVED_POSTS={get corp(){return TARGET_SETTINGS.posts.corp},get guvnl(){return TARGET_SETTINGS.posts.guvnl}};
export const GUVNL_CIRCLE_LAKH=Object.fromEntries(TARGET_CODES.map(c=>[c,0]));TARGET_CODES.forEach(c=>Object.defineProperty(GUVNL_CIRCLE_LAKH,c,{get:()=>TARGET_SETTINGS.guvnlCircleLakh[c],enumerable:true,configurable:true}));
// Keep vacant/unmapped sanctioned posts separate; never invent an Employee ID or circle.
export function approvedTargetReport(source,options={}){
 const result=targetReport(source,options);if(result.invalidMonth)return result;
 const idsByType=Object.fromEntries(['corp','guvnl'].map(type=>[type,new Set(source.filter(r=>!exclusionReason(r)&&TARGET_MONTHS.includes(r.prm)&&squadType(r.squad)===type&&String(r.empid||'').trim()).map(r=>String(r.empid).trim()))]));
 const selected=options.type||(options.squad?squadType(options.squad):'');
 if(!options.circle&&!options.search)for(const type of ['corp','guvnl']){
  if(selected&&selected!==type)continue;
  const ids=idsByType[type];
  const posts=Math.max(0,APPROVED_POSTS[type]-ids.size),annual=posts*squadAnnualTarget(type),target=annual*result.months/12;if(!posts)continue;
  const item={key:'unmapped:'+type,name:`${posts} sanctioned posts without Employee ID in master (vacant / unmapped)`,type:type==='corp'?'Corporate':'GUVNL',annual,target,actual:0,monthActual:0,count:0,achievement:0,balance:target,excess:0,reserve:true,posts};result.items.push(item);
  for(const k of ['annual','target','balance'])result.total[k]+=item[k];
 }
 if(!options.circle&&!options.search&&!selected){const expected=overallAnnualTarget();const delta=expected-result.total.annual;if(delta>0){const target=delta*result.months/12;result.items.push({key:'unmapped:overlap',name:'Sanctioned posts not represented by distinct Employee IDs',type:'Corporate / GUVNL',annual:delta,target,actual:0,monthActual:0,count:0,achievement:0,balance:target,excess:0,reserve:true,posts:[...idsByType.corp].filter(id=>idsByType.guvnl.has(id)).length});result.total.annual+=delta;result.total.target+=target;result.total.balance+=target;}}
 result.total.achievement=result.total.target?result.total.actual/result.total.target:null;return result;
}
