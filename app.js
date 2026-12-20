'use strict';
const books=[
['Money','Savings & spending','Saved (₹)','Spent (₹)','Log a purchase|Review one recurring bill|Set a savings target|Compare two prices|Plan tomorrow’s spending|Check this week’s total','#09826a'],
['Yourself','Habits & focus','Focus minutes','Distractions','Pick one priority|Clear your workspace|Finish a focus session|Take a screen break|Prepare tomorrow’s routine|Review one habit','#814abb'],
['Business','Startup milestones','Interviews','Tests run','Describe a problem|Interview one customer|Sketch a solution|Estimate costs|Test a prototype|Record feedback','#c07816'],
['Communication','Speaking practice','Practice minutes','Conversations','Record an introduction|Ask an open question|Practise a short pitch|Listen without interrupting|Retell a story|Ask for feedback','#1962be'],
['Psychology','Reflection journal','Mood (1–10)','Energy (1–10)','Name a feeling|Record a trigger|Question an assumption|Try another perspective|Notice a reaction|Write one insight','#be416d'],
['Learning','Study & revision','Study minutes','Topics revised','Choose a topic|Write recall questions|Test yourself|Explain it aloud|Review old notes|Schedule revision','#09838d'],
['Marketing and Sales','Sales pipeline','Leads','Conversions','Define an audience|Draft an offer|Contact a lead|Follow up|Review objections|Compare conversions','#bf5529'],
['AI','AI skills','Prompts tested','Minutes saved','Define a task|Add examples|Compare outputs|Check the facts|Refine instructions|Save a workflow','#4456d5']
];
const $=q=>document.querySelector(q), app=$('#app'), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const day=(offset=0)=>{let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let data={list:books.map(()=>({goal:'',logs:[]})),dark:false,sound:true},db,view=0,id=0,span=7,metric=0,timer,ctx,date=day();
function toast(s,error=false){clearTimeout(timer);const m=$('#msg');m.hidden=false;m.className=error?'error':'';m.textContent=s;timer=setTimeout(()=>m.hidden=true,2000)}
function save(){if(!db)return toast('Storage unavailable. Export a backup.',true);const t=db.transaction('records','readwrite');t.onabort=()=>toast('Save failed. Export a backup.',true);t.objectStore('records').put(data,'state')}
function chime(){if(!data.sound||!window.AudioContext)return;try{ctx??=new AudioContext();ctx.resume();[523,784].forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.26)})}catch{}}
const title=i=>'Master '+books[i][0], btn=(s,a,c='')=>'<button class="'+c+'" data-act="'+a+'">'+s+'</button>',ring=n=>'<div class="ring" style="--pct:'+n+'%"><b>'+n+'%</b></div>';
function streak(r){let i=r.logs.some(l=>l.date===day())?0:1,n=0;while(r.logs.some(l=>l.date===day(-i++)))n++;return n}
function render(){
 document.body.classList.toggle('dark',data.dark);$('#theme').textContent=data.dark?'Light mode':'Dark mode';$('#audio').textContent=data.sound?'Sound on':'Sound off';
 $('nav').innerHTML=['Home','Tracker','Progress','Backup'].map((s,i)=>btn(s,'v'+i,i===view?'active':'')).join('');
 const total=data.list.reduce((a,b)=>a+b.logs.length,0),r=data.list[id],b=books[id],n=r.logs.length,today=r.logs.find(l=>l.date===day());
 let s='<small>MASTER SERIES &nbsp; / &nbsp; 30-DAY CHALLENGES</small>';
 if(view===0)s+='<section class="hero row"><div><h1>Your daily practice</h1><p>'+total+' of 240 check-ins · '+data.list.filter(x=>x.logs.at(-1)?.date===day()).length+' today</p>'+btn('Open tracker →','v1')+'</div>'+ring(Math.round(total/2.4))+'</section><h2>My trackers</h2><div class="grid">'+books.map((x,i)=>{let count=data.list[i].logs.length;return '<button class="card" data-act="b'+i+'" style="--accent:'+x[5]+'"><img alt="" src="'+x[0].toLowerCase().replaceAll(' ','-')+'.png"><span><b>'+title(i)+'</b><small>'+x[1]+'</small><progress value="'+count+'" max="30"></progress>'+count+' / 30 days</span>›</button>'}).join('')+'</div><p>Saved in this browser. Export a backup before switching devices or clearing site data.</p>';
 if(view===1||view===2)s+='<h1>'+b[1]+'</h1><select aria-label="Select book" id="book">'+books.map((x,i)=>'<option '+(i===id?'selected':'')+'>'+title(i)+'</option>').join('')+'</select><section class="hero row"><div><small>'+title(id)+'</small><h2>'+n+' / 30 days</h2>'+streak(r)+' day streak · '+(n===30?'🏆 Finisher':n>=14?'⭐ Consistent':n>=7?'🏅 One week':n?'🌱 Started':'Ready to begin')+'</div>'+ring(Math.round(n*100/30))+'</section>';
 if(view===1){
 s+='<section><label>My goal<input id="goal" maxlength="180" value="'+esc(r.goal)+'" placeholder="What would you like to change?"></label><h2>'+(n===30?'Challenge complete':today?'Checked in today':'Today · '+b[4].split('|')[n%6])+'</h2><p>Complete the next box after your practice. One check per book per day, unlocked at local midnight.</p><div class="days">'+Array.from({length:30},(_,i)=>'<button role="checkbox" aria-label="Day '+(i+1)+'" aria-checked="'+(i<n)+'" class="'+(i<n?'checked':i===n&&!today?'primary':'locked')+'" data-act="d'+i+'">'+(i<n?'✓ ':'')+(i+1)+'</button>').join('')+'</div></section>';
 if(today||n<30)s+='<section><h2>Daily log</h2><small>'+day()+' · Autosaved</small><div class="grid">'+[0,1].map(i=>'<label>'+b[i+2]+'<input type="number" min="'+(id===4?1:0)+'" max="'+(id===4?10:1e9)+'" step="any" id="m'+i+'" value="'+esc((today||r.draft)?.values[i]??'')+'"></label>').join('')+'</div><label>Notes<textarea maxlength="3000" id="note" placeholder="What worked today?">'+esc((today||r.draft)?.note||'')+'</textarea></label>'+btn('View progress →','v2','primary')+'</section>';
 }
 if(view===2){
 const days=Array.from({length:span},(_,i)=>day(i-span+1)),logs=days.map(d=>r.logs.find(l=>l.date===d)),values=logs.map(l=>Number(l?.values[metric])||0),max=Math.max(...values,1);
 s+='<section><div class="row">'+[7,30].map(x=>btn(x+' days','s'+x,x===span?'primary':'')).join('')+'</div><h2>'+logs.filter(Boolean).length+' check-ins</h2>'+[0,1].map(i=>btn(b[2+i],'m'+i,metric===i?'primary':'')).join(' ')+'<div class="chart">'+values.map((v,i)=>'<div class="bar" title="'+days[i]+' · '+v+'" style="height:'+v/max*100+'%"></div>').join('')+'</div><small>'+days[0]+' → '+day()+' · Peak '+Math.max(...values)+' · Total '+Number(values.reduce((x,y)=>x+y,0).toFixed(2))+'</small></section>'+btn('Download report (CSV)','csv')+' '+btn('Print / Save PDF','print')+'<h2>Check-in history</h2>'+r.logs.slice().reverse().map(l=>'<article><strong>'+l.date+'</strong><p>'+b[2]+': '+esc(l.values[0]||'—')+' · '+b[3]+': '+esc(l.values[1]||'—')+'</p>'+esc(l.note)+'</article>').join('');
 }
 if(view===3)s+='<h1>Keep a copy</h1><section><h2>Browser storage</h2><p>Your goals, notes and logs stay on this device. Clearing site data or using private browsing can erase progress. Download a backup periodically and keep it private.</p><div class="row">'+btn('Export all trackers','export','primary')+btn('Restore backup','restore')+'</div></section>';
 app.innerHTML=s;
 if($('#book'))$('#book').onchange=e=>{id=e.target.selectedIndex;render()};
}
function download(text,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
app.oninput=e=>{
 const r=data.list[id];if(e.target.id==='goal')r.goal=e.target.value;
 else if(['m0','m1','note'].includes(e.target.id)){
 const log=r.logs.find(l=>l.date===day())||(r.draft??={values:['',''],note:''});
 log.note=$('#note').value;log.values=[0,1].map(i=>$('#m'+i).validity.valid?$('#m'+i).value:'');
 }else return;save()
};
document.onclick=e=>{
 const a=e.target.closest('button')?.dataset.act;if(!a)return;
 const k=Number(a.slice(1)),r=data.list[id];
 if(a==='export')return download(JSON.stringify(data),'Bookivo-'+day()+'.json');
 if(a==='restore')return $('#file').click();
 if(a==='print')return print();
 if(a==='csv')return download([['Date',books[id][2],books[id][3],'Notes','Goal'],...r.logs.map(l=>[l.date,...l.values,l.note,r.goal])].map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'),title(id)+'.csv');
 if(a[0]==='d'){
 if(k<r.logs.length)return toast('Completed on '+r.logs[k].date);
 if(r.logs.at(-1)?.date>=day())return toast('Next box unlocks at midnight.',true);
 if(k!==r.logs.length)return toast('Complete day '+(r.logs.length+1)+' first.',true);
 if(app.querySelector('input:invalid'))return app.querySelector('input:invalid').reportValidity();
 r.logs.push({date:day(),values:['',''],note:'',...r.draft});delete r.draft;save();chime();toast('Day '+(k+1)+' complete ✓');
 }else if(a[0]==='b'){id=k;view=1}else if(a[0]==='v')view=k;else if(a[0]==='s')span=k;else metric=k;
 render();if(/^[bv]/.test(a))scrollTo(0,0)
};
$('#theme').onclick=()=>{data.dark=!data.dark;save();render()};
$('#audio').onclick=()=>{data.sound=!data.sound;save();render();chime()};
$('#file').onchange=async e=>{
 try{const d=JSON.parse(await e.target.files[0].text()),valid=l=>typeof l.note==='string'&&Array.isArray(l.values)&&l.values.length===2&&l.values.every(v=>typeof v==='string'&&Number.isFinite(Number(v))&&Number(v)>=0);
 if(!Array.isArray(d.list)||d.list.length!==8||!d.list.every(r=>typeof r.goal==='string'&&(!r.draft||valid(r.draft))&&Array.isArray(r.logs)&&r.logs.length<=30&&r.logs.every((l,i)=>valid(l)&&/^\d{4}-\d\d-\d\d$/.test(l.date)&&(!i||l.date>r.logs[i-1].date))))throw Error();
 if(confirm('Replace all current progress with this backup?')){data=d;save();view=0;render();toast('Backup restored')}
 }catch{toast('Choose a valid Bookivo backup.',true)}finally{e.target.value=''}
};
const req=indexedDB.open('bookivo-master',1);
req.onupgradeneeded=()=>req.result.createObjectStore('records');
req.onsuccess=()=>{db=req.result;const read=db.transaction('records').objectStore('records').get('state');read.onsuccess=()=>{if(read.result)data=read.result;render()}};
req.onerror=()=>{render();toast('Storage unavailable. Export a backup.',true)};
setInterval(()=>{if(day()!==date){date=day();render()}},10000);
