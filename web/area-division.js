// Backfill only the exact previously uploaded master; never guess from Squad Division.
export function restoreAreaDivision(payload,metadata,lookup){
 if(payload.fields.includes('areaDivision')||metadata?.sha256!==lookup?.sourceSha256||payload.rows.length!==lookup?.divisions?.length)return payload;
 return {...payload,fields:[...payload.fields,'areaDivision'],rows:payload.rows.map((row,i)=>[...row,lookup.divisions[i]||''])};
}
