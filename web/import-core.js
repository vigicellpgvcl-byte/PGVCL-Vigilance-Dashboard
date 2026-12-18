// Normalizes master data without changing joint-entry weights or replacing blanks with zero.
export const COLUMNS=[
 ['sr','SR NO',['SRNO','SRNUMBER','SERIALNO']],['empid','EMP_ID',['EMPID','EMPLOYEEID']],
 ['employee','NAME',['NAME','EMPLOYEENAME']],['squad','SQUAD_LABEL',['SQUADLABEL']],
 ['circle','SQUAD_CIRCLE',['SQUADCIRCLE']],['division','SQUAD_DIVISION',['SQUADDIVISION']],
 ['category','CONN_CATEGORY',['CONNCATEGORY','CONNECTIONCATEGORY']],
 ['consumer','CONSUMER_NO',['CONSUMERNO','CONSUMERNUMBER']],['consumerName','CONSUMER_NAME',['CONSUMERNAME']],
 ['date','CHECKING_DATE',['CHECKINGDATE','DATEOFCHECKING']],['assessment','ACTUAL_ASSESSMENT',['ACTUALASSESSMENT']],
 ['tentative','TENTATIVE_ASSESSMENT',['TENTATIVEASSESSMENT']],['realization','REALIZATION',['REALIZATION','REALISATION']],
 ['checked','CHECKED',['CHECKED']],['detected','DETECTED',['DETECTED']],
 ['prm','IC WISE AS PER PRM',['ICWISEASPERPRM','PRMMONTH','REPORTINGMONTHPRM']],
 ['section','SECTION',['SECTION']],['modus','MODUS_OPERANDY',['MODUSOPERANDY','MODUSOPERANDI']],
 ['feeder','FEEDER_NAME',['FEEDERNAME']],['feederCode','FEEDER_CODE',['FEEDERCODE']],
 ['areaCircle','AREA_CIRCLE',['AREACIRCLE']],['subdivision','FEEDER_SDN',['FEEDERSDN','SUBDIVISION']],['driveType','DRIVE TYPE',['DRIVETYPE','TYPEOFDRIVE']],['areaDivision','AREA_DIVISION',['AREADIVISION']]
];
export const REQUIRED=['sr','empid','employee','squad','circle','category','consumer','date','assessment','checked','detected','prm'];
const numeric=new Set(['assessment','tentative','realization','checked','detected']);
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const epoch=Date.UTC(1899,11,30),day=86400000;
const blank=v=>v===null||v===undefined||String(v).trim()==='';
const heading=v=>String(v??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
export function monthOrder(s){const m=/^([A-Z][a-z]{2})-(\d{2})$/.exec(String(s));return m?(2000+ +m[2])*12+months.indexOf(m[1]):-1;}
export function parseNumber(v){if(blank(v))return null;if(typeof v==='number'){if(Number.isFinite(v))return v;throw Error('not a finite number');}const s=String(v).trim();if(/^(?:N\/?A|NOT RECORDED|NULL|-)$/i.test(s))return null;const normalized=s.replace(/[₹,\s]/g,'').replace(/^\((.*)\)$/,'-$1');if(!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(normalized))throw Error('not a number');const n=Number(normalized);if(!Number.isFinite(n))throw Error('not a finite number');return n;}
function calendar(y,m,d){const dt=new Date(Date.UTC(y,m-1,d));if(y<2000||y>2099||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)throw Error('invalid date');return (dt.getTime()-epoch)/day;}
export function parseDate(v,date1904=false){
 if(blank(v)||v===0||v==='0000-00-00')return null;
 if(typeof v==='number'){const n=Math.floor(v)+(date1904?1462:0);const dt=new Date(epoch+n*day);if(!Number.isFinite(n)||dt.getUTCFullYear()<2000||dt.getUTCFullYear()>2099)throw Error('invalid Excel date');return n;}
 if(v instanceof Date)return calendar(v.getUTCFullYear(),v.getUTCMonth()+1,v.getUTCDate());
 const s=String(v).trim();let m;
 if((m=/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ].*)?$/.exec(s)))return calendar(+m[1],+m[2],+m[3]);
 if((m=/^(\d{1,2})[-/](\d{1,2})[-/](\d{2}|\d{4})(?: .*)?$/.exec(s)))return calendar(m[3].length===2?2000+ +m[3]:+m[3],+m[2],+m[1]);
 if((m=/^(\d{1,2})[-\s]([A-Za-z]{3,9})[-\s](\d{2}|\d{4})$/.exec(s)))return calendar(m[3].length===2?2000+ +m[3]:+m[3],months.findIndex(x=>x.toLowerCase()===m[2].slice(0,3).toLowerCase())+1,+m[1]);
 throw Error('use an Excel date, dd/mm/yyyy or yyyy-mm-dd');
}
export function parsePRM(v,date1904=false){if(blank(v)||v===0)return '';let m;if(typeof v==='number'||v instanceof Date){const n=parseDate(v,date1904);if(n===null)return '';const d=new Date(epoch+n*day);return `${months[d.getUTCMonth()]}-${String(d.getUTCFullYear()).slice(-2)}`;}const s=String(v).trim();if((m=/^([A-Za-z]{3,9})[-/\s]?(\d{4}|\d{2})$/.exec(s))){const index=months.findIndex(x=>x.toLowerCase()===m[1].slice(0,3).toLowerCase());if(index<0)throw Error('invalid PRM month');const y=m[2].length===2?2000+ +m[2]:+m[2];if(y<2000||y>2099)throw Error('invalid PRM year');return `${months[index]}-${String(y).slice(-2)}`;}if((m=/^(\d{4})[-/](\d{1,2})$/.exec(s)))return parsePRM(calendar(+m[1],+m[2],1));return parsePRM(parseDate(s,date1904));}
export function findHeader(getCell,lastRow){let best=null;for(let r=0;r<=Math.min(lastRow,19);r++){const map={};for(let c=0;c<160;c++){const h=heading(getCell(r,c));if(!h)continue;for(const [key,,aliases]of COLUMNS)if(aliases.includes(h)){if(map[key]!==undefined)throw Error(`Duplicate column for ${COLUMNS.find(x=>x[0]===key)[1]} in row ${r+1}.`);map[key]=c;}}const score=REQUIRED.filter(k=>map[k]!==undefined).length;if(!best||score>best.score)best={row:r,map,score};}const missing=REQUIRED.filter(k=>best?.map[k]===undefined);if(missing.length)throw Error(`Choose the MASTER DATA worksheet. Missing required columns: ${missing.map(k=>COLUMNS.find(x=>x[0]===k)[1]).join(', ')}.`);return best;}
export function normalizeSheet({getCell,lastRow,date1904=false,fileName,sheetName,onProgress=()=>{}}){
 const {row:header,map}=findHeader(getCell,lastRow),rows=[],errors=[];let issueCount=0;
 const totals={checked:0,detected:0,assessment:0,realization:0,tentative:0},monthSet=new Set();let missingAssessment=0,missingConsumer=0,missingDate=0,missingPRM=0,missingSR=0,minDate=Infinity,maxDate=-Infinity,ncRows=0;
 for(let r=header+1;r<=lastRow;r++){
  const values=COLUMNS.map(([key])=>map[key]===undefined?null:getCell(r,map[key]));if(values.every(blank))continue;
  const row=[];for(let i=0;i<COLUMNS.length;i++){const [key,label]=COLUMNS[i],v=values[i];try{if(key==='date')row.push(parseDate(v,date1904));else if(key==='prm')row.push(parsePRM(v,date1904));else if(numeric.has(key))row.push(parseNumber(v));else row.push(blank(v)?'':typeof v==='number'&&Number.isInteger(v)?String(v):String(v).trim());}catch(e){issueCount++;if(errors.length<12)errors.push(`Row ${r+1}, ${label}: ${e.message}.`);row.push(numeric.has(key)||key==='date'?null:'');}}
  if(/^(grand\s*total|sub\s*total|total)$/i.test(row[0])){issueCount++;if(errors.length<12)errors.push(`Row ${r+1}: remove total / subtotal rows from the master data.`);}
  const o=Object.fromEntries(COLUMNS.map(([k],i)=>[k,row[i]]));for(const k of Object.keys(totals))totals[k]+=o[k]||0;
  if(o.assessment===null)missingAssessment++;if(!o.consumer)missingConsumer++;if(!o.sr)missingSR++;if(o.date===null)missingDate++;else{minDate=Math.min(minDate,o.date);maxDate=Math.max(maxDate,o.date);}if(!o.prm)missingPRM++;else monthSet.add(o.prm);if(o.consumer.toUpperCase().includes('NC'))ncRows++;
  rows.push(row);if(rows.length>500000)throw Error('This uploader supports up to 500,000 source rows. Use a smaller master extract.');if(r%5000===0)onProgress(r,lastRow);
 }
 if(issueCount)throw Error(`${issueCount.toLocaleString()} data validation issue(s). ${errors.join(' ')} The current dashboard has not changed.`);if(!rows.length)throw Error('No data rows were found below the column headers. The current dashboard has not changed.');
 const reportingMonths=[...monthSet].sort((a,b)=>monthOrder(a)-monthOrder(b));const fyYears=[...new Set(reportingMonths.map(s=>{const i=monthOrder(s);return Math.floor(i/12)-(i%12<3?1:0);} ))];const fiscalStart=fyYears.length?(Date.UTC(Math.min(...fyYears),3,1)-epoch)/day:null,fiscalEnd=fyYears.length?(Date.UTC(Math.max(...fyYears)+1,3,1)-epoch)/day:null;
 const periodLabel=fyYears.length===1?`FY ${fyYears[0]}–${fyYears[0]+1}`:reportingMonths.length?`PRM ${reportingMonths[0]} to ${reportingMonths.at(-1)}`:'Uploaded master';
 const metadata={schemaVersion:1,fields:COLUMNS.map(x=>x[0]),fileName,sheetName,rowCount:rows.length,totals,reportingMonths,periodLabel,fiscalStart,fiscalEnd,minDate:Number.isFinite(minDate)?minDate:null,maxDate:Number.isFinite(maxDate)?maxDate:null,missingAssessment,missingConsumer,missingDate,missingPRM,missingSR,ncRows,headerRow:header+1,missingOptionalColumns:COLUMNS.filter(([k])=>!REQUIRED.includes(k)&&map[k]===undefined).map(x=>x[1])};
 return {payload:{fields:metadata.fields,rows,source:sheetName,asOf:new Date().toISOString().slice(0,10)},metadata};
}
