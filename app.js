'use strict';
const $=id=>document.getElementById(id);
const names=['Meera','Kabir','Asha','Rohan','Neha'];
const skills={AC:'AC',FRIDGE:'Fridge',WM:'Washer',RO:'RO',GEYSER:'Geyser',MICROWAVE:'Microwave'};
const labels={REQUESTED:'Requested',ASSIGNED:'Assigned',IN_TRANSIT:'In transit',AT_CUSTOMER:'On site',DIAGNOSING:'Diagnosing',PARTS_NEEDED:'Waiting for parts',IN_PROGRESS:'Repair in progress',COMPLETED:'Completed',CANCELLED:'Cancelled',REVISIT_NEEDED:'Revisit needed'};
const actions={IN_TRANSIT:'Start journey',AT_CUSTOMER:'Mark arrival',DIAGNOSING:'Start diagnosis',PARTS_NEEDED:'Request parts',IN_PROGRESS:'Start repair',COMPLETED:'Complete job',CANCELLED:'Cancel job',REVISIT_NEEDED:'Request a revisit'};
const node=(tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
let log,available,assigned;
function start(){
  log=[{state:'REQUESTED'}];assigned=null;available=new Set(names.keys());
  render();
}
function render(){
  const state=log[log.length-1].state, choices=edges[state]||[];
  const canAssign=choices.includes('ASSIGNED');
  $('type').disabled=state!=='REQUESTED';
  $('shift').disabled=!canAssign;
  const shift=+$('shift').value, appliance=$('type').value,team=profiles[shift];
  const ranking=rankings[shift][appliance],best=ranking.find(i=>available.has(i));
  const target=canAssign?best:assigned;
  const skill=i=>team[i].skills.includes(appliance)?50:25;
  const workload=i=>30/(team[i].jobs+1);
  const trust=i=>team[i].trust/5;
  const points=i=>skill(i)+workload(i)+trust(i);
  $('status').textContent=labels[state];
  $('kicker').textContent=canAssign?'RECOMMENDED':state==='CANCELLED'?'CANCELLED':'ASSIGNED TECHNICIAN';
  $('name').textContent=target==null?'No technician selected':names[target]+' · '+points(target).toFixed(1)+' / 100';
  $('score').textContent=target==null?'':skill(target)+' skill + '+workload(target).toFixed(1)+' workload + '+trust(target).toFixed(1)+' trust';
  if(target!=null){
    const t=team[target];
    $('why').textContent=(t.skills.includes(appliance)?'Direct':'Related')+' skill match · '+t.jobs+' active jobs · '+t.trust+'/100 trust';
  }else $('why').textContent=canAssign?'Enable a technician with a matching or related skill.':'Reset to try another request.';
  const roster=$('roster');roster.replaceChildren();
  for(const i of [...ranking,...Array.from(names.keys()).filter(i=>!ranking.includes(i))]){
    const t=team[i],label=node('label','','person'),box=document.createElement('input');
    box.type='checkbox';box.checked=available.has(i);box.disabled=!canAssign;
    box.onchange=()=>{box.checked?available.add(i):available.delete(i);render();$('worker'+i).focus()};
    box.id='worker'+i;box.setAttribute('aria-label',names[i]+' available');
    const details=node('div','');
    details.append(node('b',names[i]),node('small',t.skills.map(x=>skills[x]).join(' / ')+' · '+t.jobs+' active · '+t.trust+' trust'));
    label.append(box,details,node('strong',!available.has(i)?'Off shift':ranking.includes(i)?points(i).toFixed(1):'No match'));
    roster.append(label);
  }
  $('timeline').replaceChildren();
  for(const [n,event] of log.entries()){
    const row=node('div','','step');
    row.append(node('span',String(n+1)),node('b',labels[event.state]+(event.person!=null?' · '+names[event.person]:'')));
    $('timeline').append(row);
  }
  $('actions').replaceChildren();
  for(const next of choices){
    const title=next==='ASSIGNED'?(best==null?'No eligible technician':'Assign '+names[best]):actions[next];
    const button=node('button',title,next==='CANCELLED'?'':'accent');
    button.disabled=next==='ASSIGNED'&&best==null;
    button.onclick=()=>{
      if(next==='ASSIGNED')assigned=best;
      log.push({state:next,person:next==='ASSIGNED'?assigned:null});render();
      ($('actions').querySelector('button')||$('reset')).focus({preventScroll:true});
    };
    $('actions').append(button);
  }
  if(!choices.length)$('actions').append(node('p','Job cancelled. Reset the demo to start again.'));
}
$('type').onchange=render;$('shift').onchange=render;
$('reset').onclick=()=>{$('type').value='AC';$('shift').value='0';start()};
start();
