import {completeMaster} from './complete-cases.js';
export const FEEDER_SCOPE_NOTE='Feeder Analysis uses the complete uploaded master, including other-DISCOM squads and Dummy User entries. Other standard reports retain their existing 12-circle scope and Dummy User exclusion. Drives count distinct checking dates per feeder.';
export function feederPopulation(payload){return completeMaster(payload).map(r=>({...r,employeeKey:`${r.employee||'(Blank name)'} [${r.empid||'No ID'}]`,feederKey:`${r.feeder||'(Blank feeder)'} [${r.feederCode||'No code'}]`}));}
