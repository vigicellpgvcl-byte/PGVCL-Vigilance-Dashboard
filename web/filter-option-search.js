// Search only changes option visibility; checkbox selection remains untouched.
export function filterOptionRows(checks,query){
 const words=String(query??'').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 let matches=0;
 for(const check of checks){const text=check.nextElementSibling.textContent.toLocaleLowerCase();const visible=check.dataset?.available!=='false'&&words.every(word=>text.includes(word));check.parentElement.hidden=!visible;if(visible)matches++;}
 return matches;
}
export function setupOptionSearch(checks,title){
 const wrapper=document.createElement('div'),input=document.createElement('input'),result=document.createElement('small');
 wrapper.className='filter-option-search';input.type='search';input.placeholder='Search '+title+'…';input.setAttribute('aria-label','Search '+title+' options');input.autocomplete='off';result.setAttribute('aria-live','polite');
 const apply=()=>{const count=filterOptionRows(checks,input.value);result.textContent=count?`${count} of ${checks.filter(check=>check.dataset?.available!=='false').length} options shown`:'No matching options';};
 input.addEventListener('input',apply);wrapper.append(input,result);apply();
 return {element:wrapper,refresh:apply,reset(){input.value='';apply();}};
}
