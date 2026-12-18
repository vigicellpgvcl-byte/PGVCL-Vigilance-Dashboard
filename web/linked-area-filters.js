import {feederFilterLabel} from './feeder-filter.js';
import {matchesSelectedFilter,selectedFilterValues} from './complete-cases.js';
const label=value=>String(value??'').trim()||'(Blank)';
export function linkedAreaOptions(rows,{areaCircle='',areaDivision=''}={}){
 const circles=rows.filter(row=>matchesSelectedFilter(label(row.areaCircle),areaCircle));
 return {divisions:[...new Set(circles.map(row=>label(row.areaDivision)))].sort(),subdivisions:[...new Set(circles.filter(row=>matchesSelectedFilter(label(row.areaDivision),areaDivision)).map(row=>label(row.subdivision)))].sort()};
}
export function retainAvailableSelection(selection,available){
 const chosen=selectedFilterValues(selection);if(chosen===null)return null;
 if(chosen.length===0)return [];
 const allowed=new Set(available),retained=chosen.filter(value=>allowed.has(value));return retained.length?retained:null;
}

export function linkedFeederOptions(rows,{areaCircle='',areaDivision='',subdivision=''}={}){return [...new Set(rows.filter(row=>matchesSelectedFilter(label(row.areaCircle),areaCircle)&&matchesSelectedFilter(label(row.areaDivision),areaDivision)&&matchesSelectedFilter(label(row.subdivision),subdivision)).map(feederFilterLabel))].sort();}
