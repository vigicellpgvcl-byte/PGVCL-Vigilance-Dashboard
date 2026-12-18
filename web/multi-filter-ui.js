import {retainAvailableSelection} from './linked-area-filters.js';
import {setupOptionSearch} from './filter-option-search.js';
const widgets=new WeakMap();
// Retain the original select as the event/value source used by report filters.
export function setupMultiFilter(select,selection=null){
 const label=select.parentElement, title=label.firstChild.textContent.trim(),container=document.createElement('div');
 container.className='multi-filter';select.hidden=true;
 const details=document.createElement('details'),summary=document.createElement('summary'),box=document.createElement('div'),status=document.createElement('small');
 box.className='drive-options';box.setAttribute('role','group');box.setAttribute('aria-label',title+' selections');status.className='drive-selection-status';status.setAttribute('aria-live','polite');
 const options=[...select.options],allTitle=options[0].textContent;
 const add=(value,text)=>{const item=document.createElement('label'),check=document.createElement('input'),caption=document.createElement('span');check.type='checkbox';check.checked=selection===null||selection.includes(value);check.value=value;caption.textContent=text;item.append(check,caption);box.append(item);return check;};
 const all=add('',allTitle),checks=options.slice(1).map(option=>add(option.value,option.textContent));
 const sync=(notify=true)=>{const selected=checks.filter(check=>check.checked),everything=selected.length===checks.length;all.checked=everything;all.indeterminate=selected.length>0&&!everything;
 const value=everything?'':JSON.stringify(selected.map(check=>check.value));
 let stored=select.querySelector('option[data-multi]');if(!stored){stored=document.createElement('option');stored.dataset.multi='true';select.append(stored);}stored.value=value;stored.textContent='Multiple selections';select.value=value;
 summary.textContent=everything?allTitle:selected.length===1?selected[0].nextElementSibling.textContent:selected.length+' selected';status.textContent=everything?'All values selected':selected.length+' of '+checks.length+' selected';if(notify)select.dispatchEvent(new Event('change',{bubbles:true}));};
 all.onchange=()=>{checks.forEach(check=>check.checked=all.checked);sync();};checks.forEach(check=>check.onchange=()=>sync());
 const search=setupOptionSearch(checks,title);
 const heading=document.createElement('span');heading.textContent=title;details.append(summary,search.element,box);container.append(heading,select,details,status);label.replaceWith(container);
 widgets.set(select,{container,title,allTitle,reset(){search.reset();checks.forEach(check=>check.checked=true);sync(false);}});sync(false);
}
export function resetMultiFilter(select){widgets.get(select)?.reset();}

export function replaceMultiFilterOptions(select,values){
 const state=widgets.get(select);if(!state)return;
 const selection=retainAvailableSelection(select.value,values),label=document.createElement('label');
 label.append(document.createTextNode(state.title),select);state.container.replaceWith(label);
 const options=[['',state.allTitle],...values.map(value=>[value,value])].map(([value,text])=>{const option=document.createElement('option');option.value=value;option.textContent=text;return option;});
 select.replaceChildren(...options);setupMultiFilter(select,selection);
}
