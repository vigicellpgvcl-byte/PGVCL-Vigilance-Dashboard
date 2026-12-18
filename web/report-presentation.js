import {navigationIcon} from './nav-icons.js';
// Presentation only: report cards invoke the existing navigation buttons.
export function setupReportPresentation(reports){
 const nav=document.getElementById('nav'),main=document.querySelector('main');
 if(!nav||!main)return;
 const directory=document.createElement('details');directory.className='report-directory';
 const summary=document.createElement('summary');summary.innerHTML='<span class="directory-label">Select a report</span><span class="directory-current"></span><span class="directory-chevron" aria-hidden="true"></span>';
 const grid=document.createElement('div');grid.className='report-card-grid';
 const labels={overview:'Overview',squad:'Squad-wise',employee:'Employee-wise',category:'Connection Category',nc:'Non-Consumer Reports',assessment:'Actual Assessment',date:'Checking Date',prm:'PRM Month',targets:'Target Achievement',high:'High-value Entries',feeder:'Feeder-wise',modus:'Theft Method',section:'Section 126 / 135',area:'Checking Area',quality:'Data Review'};
 for(const [key,,label]of reports.filter(r=>!['assessment','date','high','quality','feeder','modus','targets','area'].includes(r[0]))){const button=document.createElement('button');button.type='button';button.className='report-choice';button.dataset.choice=key;button.innerHTML=navigationIcon(key);const name=document.createElement('span');name.textContent=labels[key]||label;button.append(name);button.addEventListener('click',()=>{nav.querySelector(`[data-report="${key}"]`).click();directory.open=false;document.getElementById('title').focus({preventScroll:true});});grid.append(button);}
 for(const [icon,label,href]of [['custom','Custom Report','/complete-cases?mode=custom'],['circle','Area Circle-wise','/complete-cases?mode=area'],['comparison','Year-to-Year Comparison','/year-comparison']]){const link=document.createElement('a');link.className='report-choice';link.href=href;link.innerHTML=navigationIcon(icon);const name=document.createElement('span');name.textContent=label;link.append(name);grid.append(link);}
 directory.append(summary,grid);main.querySelector('header').after(directory);
 const title=document.getElementById('title');title.tabIndex=-1;
 const sync=()=>{const active=nav.querySelector('button.active')?.dataset.report||'overview';document.body.dataset.report=active;summary.querySelector('.directory-current').textContent=labels[active]||active;grid.querySelectorAll('button').forEach(button=>{const selected=button.dataset.choice===active;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});nav.querySelectorAll('[data-report]').forEach(button=>{if(button.dataset.report===active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});};
 new MutationObserver(sync).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});sync();
}
