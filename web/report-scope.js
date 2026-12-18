// One reporting policy for existing data and every future uploaded master.
export const SQUAD_CIRCLES=['RAJKOT CITY','RAJKOT O & M','MORBI','PORBANDAR','JAMNAGAR','BHUJ','ANJAR','JUNAGADH','AMRELI','BOTAD','BHAVNAGAR','SURENDRANAGAR'];
export const REPORT_SCOPE_NOTE='Only the 12 specified PGVCL squad circles are included. Dummy User entries (including dummy employee ID 999) are excluded from reports and exports. LAB, STORE, TECH and TMS are reported under O&M SQ.';
const compact=v=>String(v??'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/CIRCLE$/,'');
const aliases=new Map();for(const label of SQUAD_CIRCLES){const key=compact(label);aliases.set(key,label);if(!key.endsWith('OM'))aliases.set(key+'OM',label);}aliases.set('RAJKOT','RAJKOT O & M');
export function canonicalCircle(value){return aliases.get(compact(value))||'';}
export function isDummyUser(name,id){const normalized=String(name??'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();return /\bDUMMY\s*USER\b/.test(normalized)||/^0*999(?:\.0+)?$/.test(String(id??'').trim());}
export function exclusionReason(record){if(isDummyUser(record.employee,record.empid))return 'dummy';if(!canonicalCircle(record.circle))return 'circle';return '';}
export function reportingScope(payload){const ix=Object.fromEntries(payload.fields.map((k,i)=>[k,i])),included=[];let dummyRows=0,otherCircleRows=0;for(const row of payload.rows){const reason=exclusionReason({employee:row[ix.employee],empid:row[ix.empid],circle:row[ix.circle]});if(reason==='dummy')dummyRows++;else if(reason==='circle')otherCircleRows++;else included.push(row);}return {payload:{...payload,rows:included},counts:{sourceRows:payload.rows.length,includedRows:included.length,dummyRows,otherCircleRows,excludedRows:dummyRows+otherCircleRows}};}

export function canonicalSquad(value){const label=String(value??'').trim(),key=label.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(?:SQUAD|SQ)$/,'');return ['OM','LAB','STORE','TECH','TMS'].includes(key)?'O&M SQ.':label;}
