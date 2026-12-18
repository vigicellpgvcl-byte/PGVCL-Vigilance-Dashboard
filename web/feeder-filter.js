export function feederFilterLabel(row){return `${String(row.feeder??'').trim()||'(Blank)'} · ID: ${String(row.feederCode??'').trim()||'(Blank)'}`;}
