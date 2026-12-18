import {SQUAD_CIRCLES,canonicalCircle} from './report-scope.js';
import {fullCircleName} from './circle-names.js';
import {selectedFilterValues} from './complete-cases.js';
export const PGVCL_AREA_CIRCLE_OPTIONS=SQUAD_CIRCLES.map(value=>({value,label:fullCircleName(value)}));
// Expand a visible PGVCL circle into its original source spellings. All stays unrestricted.
export function areaCircleSelection(selection,rows){
 const selected=selectedFilterValues(selection);if(selected===null)return '';
 const circles=new Set(selected),values=[...new Set(rows.map(row=>row.areaCircle))].filter(value=>circles.has(canonicalCircle(fullCircleName(value))));
 return JSON.stringify(values);
}
