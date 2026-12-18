// All amounts in this configuration are INR lakh; only FY 2026–27 is editable.
export const TARGET_CODES=['RCC','RRC','MRB','PBR','JMN','BHJ','ANJ','JND','AMR','BTD','BVN','SNR'];
export const DEFAULT_TARGET_SETTINGS={corpCircleLakh:null,fy:'2026-27',omLakh:Object.fromEntries(TARGET_CODES.map((c,i)=>[c,[748,1777,1937,809,3406,1577,2826,716,1421,849,1616,2838][i]])),squadLakh:{corp:350,guvnl:350},posts:{corp:82,guvnl:22},guvnlCircleLakh:Object.fromEntries(TARGET_CODES.map((c,i)=>[c,[1050,700,350,1050,700,350,350,700,1050,0,1050,350][i]]))};
export const TARGET_SETTINGS=structuredClone(DEFAULT_TARGET_SETTINGS);
export function validateTargetSettings(input){
 const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
 if(!(exact(input,['fy','omLakh','squadLakh','posts','guvnlCircleLakh'])||exact(input,['fy','omLakh','squadLakh','posts','guvnlCircleLakh','corpCircleLakh']))||input.fy!=='2026-27'||!exact(input.omLakh,TARGET_CODES)||!exact(input.guvnlCircleLakh,TARGET_CODES)||!exact(input.squadLakh,['corp','guvnl'])||!exact(input.posts,['corp','guvnl']))throw Error('Provide all FY 2026–27 target fields.');
 if(input.corpCircleLakh!=null&&!exact(input.corpCircleLakh,TARGET_CODES))throw Error('Provide Corporate targets for all 12 circles.');
 for(const map of [input.omLakh,input.squadLakh,input.guvnlCircleLakh,...(input.corpCircleLakh?[input.corpCircleLakh]:[])])for(const n of Object.values(map))if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>10000000)throw Error('Targets must be non-negative numbers in ₹ lakh, up to 10,000,000 lakh.');
 for(const n of Object.values(input.posts))if(!Number.isInteger(n)||n<0||n>1000)throw Error('Sanctioned posts must be whole numbers from 0 to 1,000.');
 const allocated=Object.values(input.guvnlCircleLakh).reduce((a,b)=>a+b,0),total=input.posts.guvnl*input.squadLakh.guvnl;if(allocated>total+0.000001)throw Error('GUVNL circle allocations exceed the GUVNL sanctioned annual target. Reduce allocations or increase its posts / squad target.');
 if(input.corpCircleLakh){const allocatedCorp=Object.values(input.corpCircleLakh).reduce((a,b)=>a+b,0);if(allocatedCorp>input.posts.corp*input.squadLakh.corp+0.000001)throw Error('Corporate circle allocations exceed the Corporate sanctioned annual target.');}
 return {corpCircleLakh:null,...structuredClone(input)};
}
export function applyTargetSettings(input){Object.assign(TARGET_SETTINGS,validateTargetSettings(input));}
export const squadAnnualTarget=type=>(TARGET_SETTINGS.squadLakh[type]??350)*100000;
export const sanctionedTarget=type=>TARGET_SETTINGS.posts[type]*squadAnnualTarget(type);
export const overallAnnualTarget=()=>Object.values(TARGET_SETTINGS.omLakh).reduce((a,b)=>a+b,0)*100000+sanctionedTarget('corp')+sanctionedTarget('guvnl');
export async function loadTargetSettings(){const response=await fetch('/api/targets',{cache:'no-store'});if(!response.ok)throw Error('Could not load saved targets. Refresh the dashboard.');const state=await response.json();applyTargetSettings(state.config);return state;}
