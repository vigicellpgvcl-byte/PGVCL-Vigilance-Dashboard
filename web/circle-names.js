// Presentation only: internal circle codes and stored source values remain unchanged.
export const FULL_CIRCLE_NAMES={RCC:'Rajkot City',RRC:'Rajkot O & M',MRB:'Morbi',PBR:'Porbandar',JMN:'Jamnagar',BHJ:'Bhuj',ANJ:'Anjar',JND:'Junagadh',AMR:'Amreli',BTD:'Botad',BVN:'Bhavnagar',SNR:'Surendranagar'};
const aliases=Object.fromEntries(Object.entries(FULL_CIRCLE_NAMES).flatMap(([code,name])=>[[code,name],[name.toUpperCase(),name],[name.toUpperCase()+' CIRCLE',name]]));
export function fullCircleName(value){if(typeof value!=='string')return value;const key=value.trim().replace(/\s+/g,' ').toUpperCase();return aliases[key]||value;}
export const fullCircleList=value=>typeof value==='string'?value.split(' | ').map(fullCircleName).join(' | '):value;
