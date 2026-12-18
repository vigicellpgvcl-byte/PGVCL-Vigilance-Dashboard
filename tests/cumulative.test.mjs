import test from 'node:test';
import assert from 'node:assert/strict';
import {cumulativeReports} from '../web/cumulative-reports.js';
const row=(extra={})=>({circle:'RAJKOT CITY',squad:'CORP SQ.',empid:'1',employee:'Engineer',prm:'Apr-26',checked:10,detected:2,assessment:100000,...extra});
const report=(data,type)=>data.reports.find(r=>r.type===type);
test('latest PRM advances automatically while annual targets stay annual',()=>{
 const source=[row(),row({prm:'Oct-26'})],oct=cumulativeReports(source);
 assert.equal(oct.latest,'Oct-26');assert.equal(report(oct,'corp').total.target,35000000);
 const nov=cumulativeReports([...source,row({prm:'Nov-26'})]);
 assert.equal(nov.latest,'Nov-26');assert.equal(report(nov,'corp').total.assessment,300000);assert.equal(report(nov,'corp').total.target,35000000);
});
test('circle, zone and PGVCL totals preserve weighted records and merge support squads',()=>{
 const a=cumulativeReports([row(),row({squad:'GUVNL SQ.',empid:'2',circle:'AMRELI',checked:0.5,detected:0.5}),row({squad:'LAB',circle:'BOTAD'}),row({squad:'TMS',circle:'BOTAD'})],{checkingSheets:'detected'}),all=report(a,'all');
 assert.equal(all.total.checked,30.5);assert.equal(all.total.detected,6.5);assert.equal(all.total.sheets,6.5);assert.equal(all.total.assessment,400000);
 assert.equal(all.rows[8].code,'R ZONE');assert.equal(all.rows[13].code,'B ZONE');assert.equal(all.rows[8].checked+all.rows[13].checked,all.total.checked);
 assert.equal(report(a,'om').total.assessment,200000);assert.equal(report(a,'om').total.target,2052000000);
 assert.equal(report(a,'guvnl').circles[9].sheets,0);assert.equal(report(a,'guvnl').circles[9].detectionRate,null);assert.equal(report(a,'guvnl').circles[9].targetRate,null);
});
test('scope excludes dummy, unknown circles, prior FY and invalid PRM',()=>{
 const a=cumulativeReports([row(),row({empid:'999'}),row({employee:'Dummy User'}),row({circle:'SURAT'}),row({prm:'Mar-26'}),row({prm:'Jan-00'})]);
 assert.equal(a.sourceRows,1);assert.equal(report(a,'all').total.assessment,100000);assert.equal(a.latest,'Apr-26');
});
test('individual target is allocated once to the latest PRM circle',()=>{
 const a=cumulativeReports([row(),row({circle:'AMRELI',prm:'May-26'}),row({prm:'Apr-26'})]);
 assert.equal(report(a,'corp').total.target,35000000);assert.equal(report(a,'corp').circles[0].target,0);assert.equal(report(a,'corp').circles[8].target,35000000);
});
test('official GUVNL circle target option reconciles all subtotals without inventing employees',()=>{
 const guvnlTargets={RCC:1050,RRC:700,MRB:350,PBR:1050,JMN:700,BHJ:350,ANJ:350,JND:700,AMR:1050,BTD:0,BVN:1050,SNR:350};
 const a=cumulativeReports([row({squad:'GUVNL SQ.'})],{guvnlTargets}),g=report(a,'guvnl');
 assert.equal(g.total.target,770000000);assert.equal(g.rows[8].target,525000000);assert.equal(g.rows[13].target,245000000);assert.equal(g.circles[9].targetRate,null);
});
test('approved vacant posts reconcile grand totals without inventing circle targets',()=>{
 const guvnlTargets={RCC:1050,RRC:700,MRB:350,PBR:1050,JMN:700,BHJ:350,ANJ:350,JND:700,AMR:1050,BTD:0,BVN:1050,SNR:350};const a=cumulativeReports([row(),row({squad:'GUVNL SQ.',empid:'2'})],{guvnlTargets,checkingSheets:'detected',approvedPosts:true});
 assert.equal(report(a,'corp').total.target,2870000000);assert.equal(report(a,'guvnl').total.target,770000000);assert.equal(report(a,'all').total.target,5692000000);const corp=report(a,'corp');assert.equal(corp.rows.at(-2).code,'UNALLOCATED POSTS');assert.equal(corp.total.target,corp.rows[8].target+corp.rows[13].target+corp.rows.at(-2).target);assert.equal(report(a,'all').total.sheets,4);
});
