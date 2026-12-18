import {completeSquadSummary} from './complete-cases.js';
import {searchEntries} from './entry-search.js';
import {fullCircleName,fullCircleList} from './circle-names.js';
export function customReportExport(result,{entryColumns,caseColumns,areaColumns=null,entrySearch=''}={}){
 const groups=completeSquadSummary(result),summary=[...groups.rows.filter(r=>r.cases>0&&r.label!=='(Blank squad label)'),groups.total];
 const date=value=>value==null?'':new Date(Date.UTC(1899,11,30)+Number(value)*86400000).toISOString().slice(0,10);
 const values=(row,columns)=>columns.map(([key])=>key==='date'?date(row[key]):['circle','areaCircle'].includes(key)?fullCircleName(row[key]):key==='areas'?fullCircleList(row[key]):row[key]??null);
 const areaSummary=areaColumns?{name:'Area Summary',headers:areaColumns.map(([,name])=>name),rows:result.areas.map(r=>values(r,areaColumns)),units:'Assessment in INR rupees; drives counted per checking date within each area / SDN / feeder',amountColumns:areaColumns.flatMap(([key],i)=>key==='assessment'?[i]:[])}:null;
 return [areaSummary||{name:'Squad Summary',headers:['Checking Squad','Detection (Nos.)','Assessment (Rs Lakh)'],rows:summary.map(r=>[r.label,r.detected,r.assessment/100000]),units:'Assessment in INR lakh',amountColumns:[2]},
 {name:'Case List',headers:caseColumns.map(([,name])=>name),rows:result.cases.map(r=>values(r,caseColumns)),units:'Assessment in INR rupees; one row per SR case',amountColumns:caseColumns.flatMap(([key],i)=>key==='assessment'?[i]:[])},
 {name:'Matching Entries',headers:entryColumns.map(([,name])=>name),rows:searchEntries(result.rows,entrySearch).map(r=>values(r,entryColumns)),units:'Assessment in INR rupees; combined case assessment repeats for reference and must not be summed across entries',amountColumns:entryColumns.flatMap(([key],i)=>['assessment','caseAssessment'].includes(key)?[i]:[])}];
}
export function createCustomReportWorkbook(XLSX,sheets,{title,source,filters,entrySearch=''}){
 const workbook=XLSX.utils.book_new();
 for(const spec of sheets){const lines=[[title],['Source',source],['Filters',filters||'All'],['Entry list search',spec.name==='Matching Entries'?entrySearch||'All':'Not applied'],['Units',spec.units],[],spec.headers,...spec.rows],sheet=XLSX.utils.aoa_to_sheet(lines);
 sheet['!cols']=spec.headers.map((header,i)=>({wch:i===0?26:/Assessment|assessment/.test(header)?26:/Name|name|Employee|Area|Squad|Combination|Modus/.test(header)?32:22}));
 sheet['!merges']=[{s:{r:0,c:0},e:{r:0,c:spec.headers.length-1}}];sheet['!rows']=[{hpt:38},null,{hpt:32},null,{hpt:32},null,{hpt:30}];sheet['!autofilter']={ref:XLSX.utils.encode_range({s:{r:6,c:0},e:{r:6+spec.rows.length,c:spec.headers.length-1}})};
 for(let row=7;row<7+spec.rows.length;row++)for(const col of spec.amountColumns){const cell=sheet[XLSX.utils.encode_cell({r:row,c:col})];if(cell?.t==='n')cell.z=spec.name==='Squad Summary'?'#,##0.00000':'#,##0.00';}
 XLSX.utils.book_append_sheet(workbook,sheet,spec.name);}
 return workbook;
}
