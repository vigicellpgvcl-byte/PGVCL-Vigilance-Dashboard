import {DEFAULT_TARGET_SETTINGS,validateTargetSettings} from '../web/target-settings.js';
// Field reads are public; every mutation is authorized against trusted Sites identity.
// Sites supplies trusted signed-in identity; its visitor ID is Site-specific.
const TARGET_OWNER_EMAIL='divyarajsinh8946@icloud.com';
const isTargetOwner=request=>!!request.headers.get('oai-authenticated-user-id')&&request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()===TARGET_OWNER_EMAIL;
const TARGET_KEY='settings/targets-fy2026-27.json';
const CURRENT='dataset/current.json';
const noStore={'cache-control':'no-store','x-content-type-options':'nosniff'};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...noStore,'content-type':'application/json; charset=utf-8'}});}
function fail(message,status){throw Object.assign(new Error(message),{status});}
async function pointer(env,key=CURRENT){if(!env.BUCKET)return {object:null,value:null};const object=await env.BUCKET.get(key);return {object,value:object?JSON.parse(await object.text()):null};}
function summary(p,seed){return {revision:p?.revision||'seed',current:p?.metadata||seed,previous:p?.previous?.metadata||null};}
function writeAccess(request){if(!request.headers.get('oai-authenticated-user-id'))fail('Sign in with your ChatGPT account to update this dashboard.',401);if(!isTargetOwner(request))fail('Only the dashboard admin can update data.',403);if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('x-dashboard-update')!=='pgvcl-master-v1')fail('Open Update data from this dashboard and try again.',403);}
function expectedRevision(request,current){const requested=request.headers.get('if-match')?.replace(/^"|"$/g,'');if(!requested)fail('Refresh this page before updating the data.',428);if(requested!==(current?.revision||'seed'))fail('The data changed in another session. Refresh this page before replacing it.',409);}
function validateMetadata(meta,fields,size){if(!meta||meta.schemaVersion!==1||![[],['driveType'],['areaDivision'],['driveType','areaDivision']].some(optional=>JSON.stringify(meta.fields)===JSON.stringify([...fields.filter(k=>!['driveType','areaDivision'].includes(k)),...optional]))||!Number.isInteger(meta.rowCount)||meta.rowCount<1||meta.rowCount>500000)fail('This dataset has not passed the master-sheet checks.',400);if(!/^[a-f0-9]{64}$/.test(meta.sha256)||meta.compressedBytes!==size)fail('The upload is incomplete. Choose the file again.',400);for(const k of ['checked','detected','assessment','realization','tentative'])if(!Number.isFinite(meta.totals?.[k]))fail('The dataset totals are invalid.',400);if(!Array.isArray(meta.reportingMonths)||meta.reportingMonths.length>1200||meta.reportingMonths.some(m=>!/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-\d{2}$/.test(m)))fail('The PRM months could not be validated.',400);return {...meta,fileName:String(meta.fileName||'Uploaded master').replace(/[\x00-\x1f]/g,'').slice(0,240),sheetName:String(meta.sheetName||'MASTER DATA').replace(/[\x00-\x1f]/g,'').slice(0,100),uploadedAt:new Date().toISOString()};}
async function commit(env,pointerState,value,key=CURRENT){const options={httpMetadata:{contentType:'application/json'},onlyIf:pointerState.object?{etagMatches:pointerState.object.etag}:{etagDoesNotMatch:'*'}};return env.BUCKET.put(key,JSON.stringify(value),options);}
export function makeHandler(assets,seed,currentKey=CURRENT){
 const comparisonHandler=currentKey===CURRENT?makeHandler(assets,seed,'comparison/fy2025-26/current.json'):null;
 function asset(path,request){const item=assets[path];if(!item)return new Response('Not found',{status:404,headers:noStore});const body=item.binary?Uint8Array.from(atob(item.body),c=>c.charCodeAt(0)):item.body;return new Response(request.method==='HEAD'?null:body,{headers:{...noStore,'content-type':item.type}});}
 async function dataFile(request,env){const {value}=await pointer(env,currentKey);const revision=value?.revision||'seed',want=new URL(request.url).searchParams.get('revision');if(want&&want!==revision)return json({error:'The dataset changed. Reload the dashboard.'},409);if(!value||value.key==='seed'){const response=asset('/records.json.gz',request);response.headers.set('x-dataset-revision',revision);return response;}const object=await env.BUCKET.get(value.key);if(!object)return json({error:'The saved dataset is unavailable. Use Update data to restore the previous version.'},503);return new Response(object.body,{headers:{...noStore,'content-type':'application/gzip','x-dataset-revision':revision}});}
 return {async fetch(request,env){const url=new URL(request.url),path=url.pathname;try{
  if(path==='/api/access'){if(request.method!=='GET')return json({error:'Method not allowed.'},405);return json({isAdmin:isTargetOwner(request)});}
  if(['/admin','/admin/'].includes(path)){if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed.'},405);if(isTargetOwner(request))return Response.redirect(url.origin+'/',302);if(!request.headers.get('oai-authenticated-user-id'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to='+encodeURIComponent('/admin'),302);return json({error:'Only the dashboard admin can use this page.'},403);}
  if(['/update','/update/','/update.html','/comparison-update','/comparison-update/','/comparison-update.html'].includes(path)&&!isTargetOwner(request)){if(!request.headers.get('oai-authenticated-user-id'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to='+encodeURIComponent(path),302);return json({error:'Only the dashboard admin can upload or restore data.'},403);}
  if(['squad','nc'].includes(url.searchParams.get('report'))&&!isTargetOwner(request)&&['/','/index.html'].includes(path))return Response.redirect(url.origin+'/',302);

  if(path==='/api/targets'){
   const owner=isTargetOwner(request);
   if(request.method==='GET'){const state=await pointer(env,TARGET_KEY);return json({revision:state.value?.revision||'seed',config:state.value?.config||DEFAULT_TARGET_SETTINGS,canEdit:owner,updatedAt:state.value?.updatedAt||null,defaults:owner?DEFAULT_TARGET_SETTINGS:undefined});}
   if(request.method!=='POST')return json({error:'Method not allowed.'},405);
   if(!owner)fail('Only the dashboard owner can edit targets.',403);writeAccess(request);if(!env.BUCKET)fail('Target storage is unavailable. No targets were changed.',503);
   if(Number(request.headers.get('content-length'))>20000)fail('Target settings are too large.',413);
   const state=await pointer(env,TARGET_KEY);expectedRevision(request,state.value);let input;try{const body=await request.text();if(body.length>20000)fail('Target settings are too large.',413);input=JSON.parse(body);}catch(e){if(e.status)throw e;fail('Invalid target settings.',400);}
   let config;try{config=validateTargetSettings(input);}catch(e){fail(e.message,400);}
   const value={revision:crypto.randomUUID(),config,updatedAt:new Date().toISOString(),previous:state.value?{revision:state.value.revision,config:state.value.config,updatedAt:state.value.updatedAt}:null};if(!await commit(env,state,value,TARGET_KEY))fail('Targets changed in another session. Reload before saving.',409);return json({revision:value.revision,config,updatedAt:value.updatedAt,canEdit:true});
  }
  if(path==='/edit-targets'||path==='/edit-targets/'||path==='/edit-targets.html'){if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed.'},405);if(!isTargetOwner(request))return json({error:'Only the dashboard owner can edit targets.'},403);return asset('/edit-targets.html',request);}
  if(comparisonHandler&&path.startsWith('/api/comparison/')){const target=new URL(request.url);target.pathname='/api/data/'+path.slice('/api/comparison/'.length);return comparisonHandler.fetch(new Request(target,request),env);}
  if(path==='/api/data/meta'){if(request.method!=='GET')return json({error:'Method not allowed.'},405);const {value}=await pointer(env,currentKey);return json({...summary(value,seed),storageReady:!!env.BUCKET});}
  if(path==='/api/data/file'||path==='/records.json.gz'){if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed.'},405);return await dataFile(request,env);}
  if(path==='/api/data/import'){
   if(request.method!=='POST')return json({error:'Method not allowed.'},405);writeAccess(request);if(!env.BUCKET)fail('Data storage is not ready. Your current dashboard has not changed.',503);const state=await pointer(env,currentKey);expectedRevision(request,state.value);
   if(Number(request.headers.get('content-length'))>22*1024*1024)fail('The prepared dataset is too large.',413);
   const form=await request.formData(),file=form.get('dataset');if(!file||typeof file.arrayBuffer!=='function'||file.size<20||file.size>20*1024*1024)fail('Choose and validate an Excel file before saving.',400);
   let raw;try{raw=JSON.parse(String(form.get('metadata')));}catch{fail('The upload metadata is invalid.',400);}const metadata=validateMetadata(raw,seed.fields,file.size),bytes=await file.arrayBuffer();
   if(currentKey!==CURRENT&&!metadata.reportingMonths.some(m=>/^(Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-25$|^(Jan|Feb|Mar)-26$/.test(m)))fail('The comparison master must contain FY 2025–26 PRM records.',400);
   const hash=await crypto.subtle.digest('SHA-256',bytes),hex=[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');if(hex!==metadata.sha256)fail('The file did not upload completely. Please retry.',400);
   if(new Uint8Array(bytes)[0]!==31||new Uint8Array(bytes)[1]!==139)fail('The dataset is not a valid prepared upload.',400);
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();let first;try{first=await reader.read();}catch{fail('The prepared dataset is damaged.',400);}finally{reader.cancel().catch(()=>{});}const prefix=new TextDecoder().decode(first.value||new Uint8Array());if(!prefix.startsWith('{"fields":'+JSON.stringify(metadata.fields)+',"rows":['))fail('The upload does not contain validated master data.',400);
   const revision=crypto.randomUUID(),key=`${currentKey===CURRENT?'dataset':'comparison/fy2025-26'}/${revision}.json.gz`;await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:'application/gzip'},customMetadata:{sourceFile:metadata.fileName,sheet:metadata.sheetName,rowCount:String(metadata.rowCount)}});
   const previous=state.value?{key:state.value.key,metadata:state.value.metadata}:{key:'seed',metadata:seed},value={revision,key,metadata,previous};
   const saved=await commit(env,state,value,currentKey);if(!saved){await env.BUCKET.delete(key);fail('Another upload finished first. Refresh this page before updating.',409);}return json({...summary(value,seed),storageReady:true});
  }
  if(path==='/api/data/restore'){
   if(request.method!=='POST')return json({error:'Method not allowed.'},405);writeAccess(request);if(!env.BUCKET)fail('Data storage is unavailable.',503);const state=await pointer(env,currentKey);expectedRevision(request,state.value);if(!state.value?.previous)fail('There is no previous upload to restore.',400);
   const previous=state.value.previous;if(previous.key!=='seed'&&!await env.BUCKET.head(previous.key))fail('The previous dataset is unavailable. The current data has not changed.',503);
   const value={revision:crypto.randomUUID(),key:previous.key,metadata:previous.metadata,previous:{key:state.value.key,metadata:state.value.metadata}};if(!await commit(env,state,value,currentKey))fail('The data changed in another session. Refresh this page.',409);return json({...summary(value,seed),storageReady:true});
  }
  if(path.startsWith('/api/'))return json({error:'Not found.'},404);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:noStore});
  return asset(path==='/complete-cases'||path==='/complete-cases/'?'/complete-cases.html':path==='/year-comparison'||path==='/year-comparison/'?'/year-comparison.html':path==='/comparison-update'||path==='/comparison-update/'?'/comparison-update.html':path==='/'?'/index.html':path==='/update'||path==='/update/'?'/update.html':path,request);
 }catch(error){const status=error.status||503;return json({error:error.status?error.message:'The update could not be completed. Your current dataset has not changed. Please try again.'},status);}}};
}
