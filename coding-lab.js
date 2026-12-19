// Mount after the exported site loads. The underlying lesson stays mounted.
function mountRookieLab() {
  const nav = document.querySelector('header nav[aria-label="Main navigation"]');
  if (!nav || document.getElementById('rp-lab')) return;
  const host = document.createElement('div');
  host.id = 'rp-lab';
  host.hidden = true;
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  const tab = document.createElement('button');
  tab.textContent = 'Coding lab';
  tab.setAttribute('aria-controls',host.id);
  nav.append(tab);
  const style = document.createElement('style');
  style.textContent = `
    #rp-lab[hidden],body.rp-open main,body.rp-open header nav button[aria-current=page]::after {display:none!important}
    body.rp-open header nav button[aria-current=page]{color:#52556b!important;background:transparent!important;box-shadow:none!important}
    body.rp-open header nav button[data-current]{color:#5234ce!important;background:#eeebff!important}
    body.rp-open{overflow:auto!important;height:auto!important}
    header nav[aria-label="Main navigation"]{overflow-x:auto;min-width:0}
    header nav[aria-label="Main navigation"] button{white-space:nowrap;flex-shrink:0}
    @media(max-width:1100px){header:has(nav[aria-label="Main navigation"]){display:flex!important;flex-wrap:wrap;height:auto!important;gap:6px;justify-content:space-between}
    header nav[aria-label="Main navigation"]{order:5;width:100%;display:flex!important;position:static!important;transform:none!important;justify-content:flex-start}}
  `;
  document.head.append(style);
  let restoreFocus, scroll=0;
  const card=document.createElement('section');
  card.className='end-track';
  card.style.marginBlock='16px';
  card.innerHTML='<div><h2>Coding lab</h2><p></p></div><button class="primary">Open lab</button>';
  function attachCard(){
    const end=document.querySelector('main.pathway .end-track:not([data-lab])');
    if(end && !card.isConnected) end.before(card);
  }
  card.dataset.lab='true';
  new MutationObserver(attachCard).observe(document.body,{subtree:true,childList:true});
  attachCard();
  function showLab(){
    if(!host.hidden)return;
    restoreFocus=document.activeElement;
    scroll=window.scrollY;
    host.hidden=false;
    tab.dataset.current='true';
    tab.setAttribute('aria-pressed','true');
    document.body.classList.add('rp-open');
    host.style.display='block';
    window.scrollTo(0,0);
    root.querySelector('h1').focus();
  }
  function leaveLab(back){
    if(host.hidden)return;
    host.hidden=true;host.style.display='none';
    document.body.classList.remove('rp-open');
    delete tab.dataset.current;
    tab.setAttribute('aria-pressed','false');
    if(back){
      restoreFocus?.focus({preventScroll:true});
      window.scrollTo(0,scroll);
    }
  }
  nav.closest('header').addEventListener('click',event=>{
    if(!tab.contains(event.target))leaveLab(false);
  },true);
  tab.onclick=()=>host.hidden?showLab():leaveLab(true);
  card.querySelector('button').onclick=showLab;
  document.addEventListener('keydown',e=>{if(e.key==='Escape')leaveLab(true)});
  function syncProgress(done){
    card.querySelector('p').textContent=done+' of 12 challenges passed · Drive, sensors, intake and autonomous';
  }
  // PILOT_TEMPLATE
  root.innerHTML = "<style>\n*{box-sizing:border-box}:host{margin:0;background:#f2f4f1;color:#202f32;font:16px/1.45 Arial}header{background:#132e32;color:white;padding:16px 4%;display:flex;justify-content:space-between;align-items:center}strong{font-size:20px}main{display:grid;grid-template-columns:245px 1fr;gap:24px;max-width:1260px;margin:24px auto;padding:0 18px}section,aside{background:white;border:1px solid #d6dfdb;border-radius:10px;padding:20px}aside{padding:12px}button{font:inherit;font-size:14px;color:inherit;background:white;border:1px solid #bacac6;border-radius:6px;padding:9px 12px;cursor:pointer}button:hover{border-color:#148064}nav button{display:block;width:100%;text-align:left;border-color:transparent;margin:2px 0}nav .active{background:#dff2e8;color:#145641;font-weight:bold}h1{font-size:27px;line-height:1.2;margin:6px 0}h2,small{font-size:13px;color:#45635d}h2{margin:14px 8px 5px;text-transform:uppercase;letter-spacing:1px}.cols{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:20px 0}textarea,pre{font:15px/1.6 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}textarea{width:100%;resize:vertical;color:white;background:#142f36;padding:15px;border:0;border-radius:6px;min-height:140px}canvas{width:100%;border-radius:6px}#run,#next{background:#13684f;color:white}#result{background:#edf4f1;border-left:4px solid #217356;padding:14px;margin:12px 0;white-space:pre-line}p{margin:10px 0}summary{cursor:pointer}footer{margin-top:16px}#next{float:right}button:disabled{opacity:.45;cursor:default} @media(max-width:850px){main,.cols{display:flex;flex-direction:column}nav{max-height:155px;overflow:auto}section{padding:13px}}\n :host{display:block;min-height:80vh;background:#f5f6fa;color:#222437;font:16px/1.5 \"Segoe UI\",Arial,sans-serif}\nheader{max-width:1260px;margin:auto;padding:18px 18px 0;background:transparent;color:inherit}\n#count,small,h2{color:#5c5880}\nmain{margin-top:14px}section,aside{border-color:#e1e2eb;border-radius:16px}\nnav .active{color:#4f35c2;background:#eeeaff}\n#run,#next{background:#573bd3;font-weight:bold}\nbutton:hover{border-color:#725adc}textarea{background:#1d2035}\n#result{background:#f3f1ff;border-color:#6852cb;overflow-wrap:anywhere}\n#cases{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0}\n#cases button{padding:4px 8px;font-size:13px}\n#cases button[aria-pressed=true]{outline:2px solid #6652ca}\nh1:focus{outline:none}section,.cols>div{min-width:0}\n@media(max-width:600px){main{padding:0 8px}header{padding:10px}strong{font-size:16px}h1{font-size:23px}}\n</style>\n<header><strong><button id=\"back\">\u2190 Back</button> &nbsp; Coding lab</strong><span id=count></span></header>\n<main><aside><nav></nav><footer><button id=save>Export CSV</button> <button id=clear>Clear session</button></footer></aside>\n<section><small id=track></small><h1 tabindex=\"-1\"></h1><p id=goal></p><div class=cols><div><b id=method></b><p id=vars></p><textarea spellcheck=false aria-label=\"Your method body\"></textarea><button id=run>Run code</button> <button id=hint>Hint</button> <button id=reset>Reset code</button><p id=tip></p></div>\n<div><canvas width=720 height=320 aria-label=\"Drivetrain or mechanism test diagram\"></canvas><small id=legend></small><div id=replay hidden><label>Autonomous timeline <input id=tick type=range min=0 step=1 style=width:100%></label></div><div id=cases></div><div id=result role=status></div><button id=next>Next \u2192</button><span id=tries></span></div></div>\n<details><summary>How to write your solution</summary><p>Write one return statement ending in a semicolon. Use the named inputs, numbers, true, false, parentheses, arithmetic (+ \u2212 * /), comparisons, !, &&, || and condition ? value : otherValue. Use a keyboard minus sign. All numeric operations here use decimals.</p><p>This offline practice model checks a subset of Java expressions. It uses simplified motion and scripted sensor readings. The desktop app runs the full Java compiler and WPILib drivetrain.</p></details>\n<p><small id=storage>Progress stays in this browser when storage is available. Export before leaving or switching computers. No names or code are exported.</small></p></section></main>\n";

const $=s=>root.querySelector(s), groups=['Drive the robot','Stop on target','Handle a ball','Build autonomous logic'];
// Each row defines the objective, starter, hint and behavioral cases. Last column is expected output.
const tasks=[
['Match wheel power','Left power is 0.40. Return right motor power so the robot travels straight forward.','rightPower','','0.00','The wheels should turn at equal speed in the same direction.',[[.4]]],
['Turn clockwise','Return the opposite of left power. With positive left power the chassis should pivot clockwise, even when speed changes.','rightPower','left','left','Negate the left input. A pivot has zero average wheel travel.',[[.4,-.4],[.2,-.2],[.6,-.6]]],
['Fix a drifting drive','The right side loses 20% of its power. Return the command that restores the requested speed. Cap it at 1.0 if needed. Inputs range from 0 to 1.','rightPower','requested','requested * 0.8','The measured output is command × 0.8. Divide to undo that loss, then use a conditional to cap the command.',[[.4,.5],[.6,.75],[.1,.125],[.96,1],[0,0],[.8,1],[1,1]]],
['Account for coasting','At 0.40 power, the robot coasts 0.14 m after cutoff in this model. Choose a cutoff in meters to finish inside 1.90–2.40 m.','cutoffMeters','','0.80','Subtract the coast distance from the desired final reading.',[[2]]],
['Stop at the boundary','Return true as soon as the encoder reaches or passes 1.90 m. Try the same line in the desktop Code exercise.','isFinished','distanceMeters','distanceMeters > 1.90','Test exactly 1.90 m as well as values on both sides.',[[0,false],[1.89,false],[1.90,true],[2.15,true]]],
['Park at any target','Return true when the current distance plus predicted coast reaches or exceeds the target. All readings are meters.','isFinished','distance target coast','','Compare the predicted final position to the target.',[[1.8,2,.1,false],[1.75,2,.25,true],[1.89,2,.1,false],[1.95,2,.1,true],[2.9,3,.2,true],[1.9,3,.1,false],[0,.1,.2,true]]],
['Collect one ball','Run the intake at 0.60 until the beam sensor detects a ball. Return zero while blocked.','intakePower','blocked','blocked ? 0.60 : 0.00','The value after ? is used when the beam is blocked.',[[false,.6],[true,0]]],
['Protect the conveyor','Feed only when a ball is present, the exit is clear and the robot is enabled. Return a boolean.','canFeed','present exitClear enabled','present && exitClear','Any one missing condition should stop the feeder.',[]],
['Clear a jam','When disabled, stop. Otherwise reverse at −0.30 during a jam, even when full. If clear, collect at 0.60 unless full.','intakePower','enabled jammed full','','Check disabled first, then jammed, then full. You can nest conditional expressions.',[]],
['Wait for the shooter','Return true only with a ball present and wheel speed within 100 RPM of the target, including both boundaries.','ready','present rpm target','','Check both the lower and upper speed limits.',[[true,2900,3000,true],[true,3100,3000,true],[false,3000,3000,false],[true,2899,3000,false],[true,3101,3000,false],[true,2450,2500,true],[true,2400,3000,false]]],
['Choose the next action','Each call returns one action. Drive (1) until the pickup line at 2 m. Then collect (2) until loaded. Once loaded, wait (0) until ready, then shoot (3). Assume an empty start.','action','meters loaded ready','','Check the distance first. Then check the ball sensor before shooter readiness.',[[0,false,false,1],[1.99,false,true,1],[2,false,true,2],[2.1,false,false,2],[2,true,false,0],[2.3,true,true,3]]],
['One-ball autonomous','Write a controller for each tick. Stop (0) when scored or at 15 seconds. Otherwise drive (1) to the pickup line, collect (2) until loaded, wait (0) for at least 3000 RPM, then shoot (3). The pickup line varies.','action','seconds scored meters line loaded rpm','','Order decisions by priority. A timeout overrides every other action.',[]]
];
for(const a of [false,true])for(const b of [false,true])for(const c of [false,true]){
tasks[7][6].push([a,b,c,a&&b&&c]);tasks[8][6].push([a,b,c,!a?0:b?-.3:c?0:.6])}
for(const line of [2,3.5])tasks[11][6].push([0,false,0,line,false,0,1],[3,false,line-.1,line,false,3100,1],[4,false,line,line,false,0,2],[5,false,line,line,true,2999,0],[6,false,line,line,true,3000,3],[7,true,line,line,false,0,0],[15,false,line,line,true,3200,0],[16,false,0,line,false,0,0]);
// Parse a small expression grammar. Never execute student text as JavaScript.
function calc(code,env){
const fail=m=>{throw Error(m)}, s=code.trim();
if(s.length>400||!/^return\s+[^;]+;$/.test(s))fail('Use one return expression ending in ; (400 characters maximum).')
let tokens=s.slice(6,-1).match(/\d*\.\d+|\d+|\w+|&&|\|\||[=!<>]=|\S/g)||[],i=0;
const ops=['||','&&','== !=','< <= > >=','+ -','* /'];
function expr(level=0){
let a,t;
if(level===6){t=tokens[i++];if(t==='('){a=expr();if(tokens[i++]!==')')fail('Close the parentheses.')}
else if(t==='!'||t==='-'){a=expr(6);if((typeof a==='boolean')!==(t==='!'))fail('Check the unary operator.');a=t==='!'?!a:-a}
else if(Object.hasOwn(env,t))a=env[t];else if(t==='true'||t==='false')a=t==='true';else if(t&&Number.isFinite(+t))a=+t;else fail('Unknown input or missing value: '+(t||'end'));return a}
a=expr(level+1);
while(ops[level].split(' ').includes(tokens[i])){
t=tokens[i++];let b=expr(level+1);
if(typeof a!==typeof b||level!==2&&(typeof a==='boolean')!==(level<2))fail('Check number and boolean types.');
a=({'||':()=>a||b,'&&':()=>a&&b,'==':()=>a===b,'!=':()=>a!==b,'<':()=>a<b,'>':()=>a>b,'<=':()=>a<=b,'>=':()=>a>=b,'+':()=>a+b,'-':()=>a-b,'*':()=>a*b,'/':()=>a/b})[t]();}
if(level===0&&tokens[i]==='?'){i++;let x=expr();if(tokens[i++]!==':')fail('A conditional needs :');let y=expr();if(typeof a!=='boolean'||typeof x!==typeof y)fail('Check conditional types.');a=a?x:y}
return a}
let value=expr();if(i!==tokens.length)fail('Unexpected token '+tokens[i]);return value}
const key='rp-pilot-v2',editor=$('textarea');let records={},n=0;
try{records=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(records))}catch{$('#storage').textContent='Storage unavailable. Export before closing.'}}
function summary(){
$('nav').replaceChildren();let done=0;
tasks.forEach((t,j)=>{if(j%3===0){let h=document.createElement('h2');h.textContent=groups[j/3];$('nav').append(h)}
let b=document.createElement('button'),ok=records[j]?.passed;if(ok)done++;
b.textContent=(ok?'✓ ':j+1+'. ')+t[0];b.className=j===n?'active':'';b.onclick=()=>openTask(j);$('nav').append(b)});
$('#count').textContent=done+' / 12 passed';$('#tries').textContent=records[n].attempts+' attempts';$('#next').disabled=!records[n].passed;$('#next').textContent=n===11?'Review →':'Next →';syncProgress(done);persist()}
function openTask(j){
n=j;try{localStorage.setItem(key+"-last",String(j))}catch{};let [name,goal,method,vars,start]=tasks[n],r=records[n]??={attempts:0,hints:0,passed:false};
$('#track').textContent=groups[Math.floor(n/3)]+' / Challenge '+(n+1);$('h1').textContent=name;$('#goal').textContent=goal;$('#method').textContent=method+'('+vars.split(' ').join(', ')+')';$('#vars').textContent='Return '+([4,5,7,9].includes(n)?'true or false':n>=10?'an action number':'a number')+'.';editor.value=r.code??('return '+start+';');$('#tip').textContent='';$('#result').textContent=r.passed?'Previously passed. Run again to check your edits.':'Run your code to inspect the first mismatch.';draw();summary()}
function draw(v,row){$("#replay").hidden=true;if(!row)$("#cases").replaceChildren();
let c=$('canvas').getContext('2d');c.fillStyle='#15363a';c.fillRect(0,0,720,320);c.font='24px monospace';
function label(s,x,y){c.fillStyle='white';c.fillText(s,x,y)}
function bar(y,w,color){c.fillStyle=color;c.fillRect(360,y,w,34)}
let legend='Decision diagram • first failing case or a passing example';
if(n<3){let left=row?.[0]??.4,right=n===2?v*.8:v;label('REVERSE         0         FORWARD',115,48);[left,right].forEach((x,k)=>{let y=92+k*85;label(k?'R':'L',20,y+25);bar(y,Math.max(-290,Math.min(290,(x||0)*290)),'#6fdfbc');label(Number.isFinite(x)?x.toFixed(2):'—',580,y+26)});c.fillStyle='white';c.fillRect(359,77,2,160);legend='Left and right wheel power • zero at center'}
else if(n===3){label('0 m             ZONE         3 m',42,60);c.fillStyle='#f7cb58';c.fillRect(420,92,100,125);if(Number.isFinite(v)){c.fillStyle='#76e6ce';c.fillRect(40,142,Math.max(0,Math.min(610,200*v)),15);c.fillStyle='white';c.fillRect(40+Math.min(610,200*(v+.14)),110,5,85);label('Final distance '+(v+.14).toFixed(2)+' m',45,275)}legend='Green = powered travel • white = stop • yellow = target'}
else{let labels=n>=10?['Wait / stop','Drive','Collect','Shoot']:['Read inputs','Check logic','Return output'];labels.forEach((s,k)=>{let active=n>=10?v===k:k===2&&v!==undefined;c.fillStyle=active?'#16765e':'#285056';c.fillRect(23,15+k*73,674,58);label(s,45,53+k*73);if(active)label(String(v).slice(0,15),420,53+k*73)})}
$('#legend').textContent=legend}
function check(j,code){
let t=tasks[j],keys=t[3]?t[3].split(' '):[],example;
for(let row of t[6]){let env=Object.fromEntries(keys.map((k,i)=>[k,row[i]])),v=calc(code,env),expected=row.at(-1);
let pass=j===3?typeof v==='number'&&v+.14>=1.90-1e-9&&v+.14<=2.40+1e-9:typeof v===typeof expected&&(v===expected||Math.abs(v-expected)<1e-8);
if(!pass)return {v,row,msg:Object.entries(env).map(([k,x])=>k+' = '+x).join(', ')+'\nReturned '+v+'. '+(j===3?'Check the final position after coasting.':'Expected '+expected+'.')};
if(!example||j>=10&&v===3)example={v,row}}
return {...example,ok:true,msg:'Passed all '+t[6].length+' checks. '+['How would reversing one motor change the path?','Why can the encoder average be zero while the robot moves?','When is the requested speed impossible?','Why cut power before the target?','What happens at exactly 1.90 m?','What changes with longer coast?','What if the beam starts blocked?','Which sensor prevents feeding?','Why does disable override a jam?','Why check both speed limits?','What prevents an early shot?','What prevents a second shot?'][j]}}
editor.oninput=()=>{records[n].code=editor.value;persist();$('#result').textContent='Edited. Run tests to check this version.';draw()};
$('#run').onclick=()=>{let r=records[n];r.attempts++;try{let x=check(n,editor.value);draw(x.v,x.row);showCases(x);if(n===11)previewRun(x,editor.value);$('#result').textContent=x.msg;if(x.ok&&!r.passed){r.passed=true;r.firstPass=r.attempts;r.assisted=!!r.hints}}catch(e){$('#result').textContent='Expression error. '+e.message;draw()}summary()};
$('#hint').onclick=()=>{records[n].hints++;$('#tip').textContent=tasks[n][5];persist()};
$('#reset').onclick=()=>{delete records[n].code;openTask(n)};
$('#next').onclick=()=>openTask(n===11?Math.max(0,tasks.findIndex((_,i)=>!records[i]?.passed)):n+1);
$('#clear').onclick=()=>{if(confirm('Erase all attempts and edits on this browser? Export first if needed.')){records={};openTask(0)}};
$('#save').onclick=()=>{let a=document.createElement('a');a.download='rookie-pit-session.csv';a.href=URL.createObjectURL(new Blob([['version,challenge,attempts,hint_clicks,passed,first_pass_attempt,hint_before_pass',...tasks.map((_,i)=>{let r=records[i]||{};return ['pilot2',i+1,r.attempts||0,r.hints||0,!!r.passed,r.firstPass||'',r.assisted??''].join(',')})].join('\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
let last=0;
try{last=Number(localStorage.getItem(key+"-last"))}catch{}
openTask(tasks[last]?last:0)

$('#back').onclick=()=>leaveLab(true);
editor.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();$('#run').click()}
});
function showCases(outcome){
 const panel=$('#cases');
 panel.replaceChildren();
 const [, , ,vars,,,rows]=tasks[n];
 const code=editor.value;
 const names=vars?vars.split(' '):[];
 rows.forEach((row,index)=>{
   const env=Object.fromEntries(names.map((name,k)=>[name,row[k]]));
   const value=calc(code,env);
   const expected=row.at(-1);
   const pass=n===3?typeof value==='number'&&value+.14>=1.90-1e-9&&value+.14<=2.40+1e-9:
      typeof value===typeof expected&&(value===expected||Math.abs(value-expected)<1e-8);
   const button=document.createElement('button');
   button.textContent=(pass?'✓ ':'× ')+(index+1);
   button.setAttribute('aria-pressed',String(row===outcome.row));
   button.onclick=()=>{
     for(const b of panel.children)b.setAttribute('aria-pressed',String(b===button));
     draw(value,row);if(n===11)$('#replay').hidden=false;
     $('#result').textContent=Object.entries(env).map(([k,v])=>k+' = '+v).join(', ')+'\nReturned '+value+' · '+(n===3?'Final travel '+(value+.14).toFixed(2)+' m':'Expected '+expected)+'\n'+outcome.msg;
   };
   panel.append(button);
 });
}

// Replay each decision at 10 Hz. The ball arrives after four pickup ticks.
// At slower spin-up the same controller must wait longer before firing.
function simulate(code,line,spin){
  let meters=0,loaded=false,rpm=0,scored=false,pickups=0;
  const frames=[];
  for(let tick=0;tick<=150;tick++){
    const env={seconds:tick/10,scored,meters,line,loaded,rpm};
    const action=calc(code,env);
    frames.push({...env,action});
    if(![0,1,2,3].includes(action))return {frames,error:'Return an action from 0 to 3.'};
    if(scored||tick===150)return {frames,error:action!==0?'The robot must stop.':scored?'':'Time expired before scoring.'};
    if(action===1)meters=Math.round((meters+.1)*10)/10;
    if(action===2&&Math.abs(line-meters)<.08&&++pickups>=4)loaded=true;
    if(action===3){
      if(!loaded||rpm<3000)return {frames,error:'Shot attempted without a ball or below 3000 RPM.'};
      scored=true;loaded=false;
    }
    if(loaded)rpm=Math.min(3400,rpm+spin);
  }
}
function previewRun(x,code){
  const traces=[simulate(code,2,150),simulate(code,3.5,60)];
  const trace=traces.find(t=>t.error)||traces[1];
  if(trace.error){x.ok=false;x.msg=trace.error+' '+x.msg.replace(/^Passed all.*$/,'Review your timing.')}
  else if(x.ok)x.msg+=' Both field runs scored and stopped.';
  const panel=$('#replay'), slider=$('#tick');
  panel.hidden=false;
  slider.max=trace.frames.length-1;
  slider.value=slider.max;
  slider.oninput=()=>{
    const f=trace.frames[Number(slider.value)];
    const ctx=$('canvas').getContext('2d');
    const pos=m=>54+Math.min(610,m*155);
    ctx.fillStyle='#1d2035';ctx.fillRect(0,0,720,320);
    ctx.fillStyle='#f4cf56';ctx.fillRect(pos(f.line),95,6,128);
    ctx.fillStyle='#9279ff';ctx.fillRect(pos(f.meters)-41,120,82,80);
    ctx.fillStyle='#fcad47';
    if(!f.scored)ctx.fillRect((f.loaded?pos(f.meters):pos(f.line))-10,150,20,20);
    ctx.fillStyle='white';ctx.font='24px monospace';
    ctx.fillText(f.seconds.toFixed(1)+' s   '+(['Wait / stop','Drive','Collect','Shoot'][f.action]||'Invalid action')+'   '+f.rpm+' RPM',30,55);
    ctx.fillText(f.meters.toFixed(1)+' m    '+(f.scored?'Scored':f.loaded?'Loaded':'Empty')+'    Pickup '+f.line+' m',30,275);
    $('#legend').textContent='Scrub the run to inspect each decision. Yellow marks pickup.';
  };
  slider.oninput();
}
}
if(document.readyState==='complete')mountRookieLab();
else window.addEventListener('load',mountRookieLab,{once:true});
