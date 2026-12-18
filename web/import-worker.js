importScripts('/vendor/xlsx.full.min.js');
let fileBytes=null,fileName='';
self.onmessage=async({data})=>{try{
 if(data.action==='open'){
  fileName=data.file.name;if(data.file.size>120*1024*1024)throw Error('Please use an Excel file below 120 MB, or a CSV extract.');
  self.postMessage({type:'progress',message:'Reading workbook and worksheet names…'});fileBytes=await data.file.arrayBuffer();
  const wb=XLSX.read(fileBytes,{type:'array',bookSheets:true,raw:true});self.postMessage({type:'sheets',names:wb.SheetNames});
 }else if(data.action==='parse'){
  if(!fileBytes)throw Error('Choose your Excel file first.');self.postMessage({type:'progress',message:'Reading the selected worksheet. Large master files can take a few minutes…'});
  const wb=XLSX.read(fileBytes,{type:'array',sheets:data.sheetName,dense:true,cellHTML:false,cellText:false,cellFormula:false,cellStyles:false,raw:true});
  const ws=wb.Sheets[data.sheetName];if(!ws)throw Error('The selected worksheet was not found.');const range=XLSX.utils.decode_range(ws['!ref']||'A1');const dense=ws['!data']||ws;
  const {normalizeSheet}=await import('/import-core.js');
  const result=normalizeSheet({getCell:(r,c)=>(Array.isArray(dense)?dense[r]?.[c]:ws[XLSX.utils.encode_cell({r,c})])?.v??null,lastRow:range.e.r,date1904:!!wb.Workbook?.WBProps?.date1904,fileName,sheetName:data.sheetName,onProgress:(r,n)=>self.postMessage({type:'progress',message:`Validating source rows… ${Math.round(r/Math.max(1,n)*100)}%`})});
  self.postMessage({type:'progress',message:'Preparing the validated dashboard dataset…'});
  const json=JSON.stringify(result.payload),compressed=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  if(compressed.byteLength>20*1024*1024)throw Error('The prepared dataset is too large. Please use a smaller master extract.');
  const digest=await crypto.subtle.digest('SHA-256',compressed);result.metadata.sha256=[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
  result.metadata.compressedBytes=compressed.byteLength;self.postMessage({type:'ready',metadata:result.metadata,compressed},[compressed]);
 }
}catch(e){self.postMessage({type:'error',message:e.message||'The spreadsheet could not be read. Please save it as .xlsx or CSV and try again.'});}};
