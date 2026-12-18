const months=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
export function sidebarPeriod(reportingMonths=[],fy='2026-27'){
 const start=Number(fy.slice(0,4)),valid=months.map((month,index)=>`${month}-${String(start+(index>=9?1:0)).slice(-2)}`),latest=valid.filter(month=>reportingMonths.includes(month)).at(-1);
 return `FY ${start}–${String(start+1).slice(-2)}`+(latest?` | Up to ${latest}`:'');
}
