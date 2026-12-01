'use strict';
function activateTab(button){const list=button.closest('[role=tablist]');list.querySelectorAll('[role=tab]').forEach(b=>{b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1;});}
let resultRows=[];
function renderResults(key){
  const overall=key==='overall';
  document.querySelector('#results-panel').setAttribute('aria-labelledby',`result-${key}`);
  document.querySelector('#result-head').innerHTML=`<tr><th scope="col">Agent model</th><th scope="col">KACo score</th>${overall?'<th scope="col">Pass rate</th>':'<th scope="col">≥ 2× cases</th><th scope="col">≥ 4× cases</th>'}</tr>`;
  const rows=[...resultRows].sort((a,b)=>(b[key][0]??-1)-(a[key][0]??-1));
  const max=Math.max(...rows.map(r=>r[key][0]??0));
  const percentage=v=>v===null?'<span class="pending">Pending</span>':`${v.toFixed(1)}%`;
  const tbody=document.querySelector('#result-body');tbody.replaceChildren();
  rows.forEach(r=>{const values=r[key],score=values[0],tr=document.createElement('tr');if(score===max)tr.className='leading';const modelCell=document.createElement('td');modelCell.textContent=r.model;tr.append(modelCell);const scoreCell=document.createElement('td');scoreCell.innerHTML=score===null?'<span class="pending">Pending</span>':`<span class="score-cell"><span class="score-bar" aria-hidden="true"><i style="width:${score/max*100}%"></i></span><span class="score-value">${score.toFixed(2)}</span></span>`;tr.append(scoreCell);values.slice(1).forEach(v=>{const td=document.createElement('td');td.innerHTML=percentage(v);tr.append(td);});tbody.append(tr);});
}
document.querySelectorAll('[data-result]').forEach(b=>b.addEventListener('click',()=>{activateTab(b);if(resultRows.length)renderResults(b.dataset.result);}));
fetch('results.json', {cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Results unavailable');return r.json();}).then(data=>{resultRows=data.rows;renderResults(document.querySelector('[data-result][aria-selected=true]').dataset.result);}).catch(()=>{document.querySelector('#result-body').innerHTML='<tr><td colspan="4">Results could not be loaded. Please reload the page.</td></tr>';});
document.querySelectorAll('[role=tablist]').forEach(list=>list.addEventListener('keydown',event=>{const tabs=[...list.querySelectorAll('[role=tab]')];const index=tabs.indexOf(document.activeElement);if(index<0)return;let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].focus();tabs[next].click();}));
