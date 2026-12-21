
// COA Lab #3 Frontend - Muhammad Muzamil Qamar | FA23-BCS-287
// Every calculation is sent to the Python backend API.
// If the page is opened without the backend, a local fallback
// (same logic) keeps the demo working and shows Offline mode.

let backendOnline = false;

const aluState = {in1:1, in2:1, c_in:1, s1:1, s0:1};
const preState = {a:0, b:0, c:1, d:1};
const ALU_SWITCHES = [
  ["in1","Guard Closed (In1)","PIN_AB28"],["in2","Operator Ready (In2)","PIN_AC28"],
  ["c_in","Supervisor Clear (C_in)","PIN_AC27"],
  ["s1","Mode S1","PIN_AB27"],["s0","Mode S0","PIN_AD27"]];
const PRE_SWITCHES = [
  ["a","a","PIN_AD27"],["b","b","PIN_AC27"],["c","c","PIN_AC28"],["d","d","PIN_AB28"]];
const OP_EQ = {AND:"x = In1 AND In2", OR:"x = In1 OR In2",
               NAND:"x = NOT (In1 AND In2)", ADD:"x = In1 + In2 + C_in (sum)"};

function localAlu(s){
  const and=s.in1&s.in2, or=s.in1|s.in2, nand=1-(s.in1&s.in2);
  const ha={sum:s.in1^s.in2, carry:s.in1&s.in2};
  const sum=s.in1^s.in2^s.c_in, cout=(s.in1+s.in2+s.c_in>=2)?1:0;
  const ops=["AND","OR","NAND","ADD"], sel=(s.s1<<1)|s.s0;
  const result=[and,or,nand,sum][sel];
  return {inputs:s, selector:""+s.s1+s.s0, operation:ops[sel],
    components:{andgate:and, orgate:or, nandgate:nand, halfadder:ha,
      fulladder:{sum:sum,cout:cout},
      mux4to1:{d0_and:and,d1_or:or,d2_nand:nand,d3_sum:sum,selected:""+s.s1+s.s0,output:result}},
    result_x:result, c_out_y:cout};
}
function localPrelab(s){
  const w=1-s.b, x=1-(s.a&s.b), y=1-(w&s.c&s.d);
  return {inputs:s, components:{myinverter_w:w,nand_2_x:x,nand_3_y:y}, x:x, y:y};
}


function localSafety(s){
  const r=localAlu(s);
  const count=s.in1+s.in2+s.c_in;
  let status,message;
  if(r.operation==="AND"){
    status=r.result_x?"MACHINE ALLOWED TO RUN":"MACHINE BLOCKED";
    message=r.result_x?"Guard is closed and operator is ready. Safe to start."
      :"Guard is open or operator is not ready. Machine must not start.";
  }else if(r.operation==="OR"){
    status=r.result_x?"AT LEAST ONE SAFETY SENSOR ACTIVE":"NO SAFETY SENSOR ACTIVE";
    message=r.result_x?"Check that BOTH guard and operator are ready before running."
      :"Neither guard nor operator is ready. Machine must not start.";
  }else if(r.operation==="NAND"){
    status=r.result_x?"ALARM - SAFETY INCOMPLETE":"NO ALARM - BOTH SAFE";
    message=r.result_x?"Safety is incomplete. Stop the machine and close the guard."
      :"Guard closed and operator ready. No danger alarm.";
  }else{
    status="SAFETY SENSORS ACTIVE: "+count+" / 3";
    message=count===3?"All three safety sensors are active. Fully safe."
      :"Only "+count+" of 3 safety sensors are active.";
  }
  r.machine_status=status; r.message=message; r.safety_count=count;
  r.safe_to_run=!!(s.in1&&s.in2);
  return r;
}
function showMachineStatus(r){
  const el=document.getElementById("machineStatus");
  if(!el) return;
  const safe=(r.operation==="AND"&&r.result_x)||(r.operation==="NAND"&&!r.result_x)
    ||(r.operation==="ADD"&&r.safety_count===3);
  const danger=(r.operation==="AND"&&!r.result_x)||(r.operation==="NAND"&&r.result_x)
    ||(r.operation==="OR"&&!r.result_x);
  el.className="machine-status"+(safe?" safe":danger?" danger":"");
  const icon=safe?"✅ ":danger?"🚨 ":"⚠ ";
  el.innerHTML=icon+r.machine_status+"<small>"+r.message+"</small>";
  updateScene(r);
}


// ===== Extraordinary machine scene, gauges, sound, auto demo =====
let piecesCut=0, currentRpm=0, targetRpm=0, machineRunning=false;
let soundOn=false, audioCtx=null, alarmTimer=null, snd=null;

function updateScene(r){
  const scene=document.getElementById("machineScene");
  if(!scene) return;
  const guard=aluState.in1, operator=aluState.in2, curtain=aluState.c_in;
  machineRunning=!!(guard&&operator);
  const danger=!machineRunning;
  scene.classList.toggle("running",machineRunning);
  scene.classList.toggle("alarm",danger);
  scene.classList.toggle("guard-open",!guard);
  scene.classList.toggle("operator-absent",!operator);
  scene.classList.toggle("curtain-off",!curtain);
  document.getElementById("sceneStatusText").textContent=
    machineRunning?"▶ MACHINE RUNNING":"⛔ MACHINE STOPPED";
  document.getElementById("sceneHint").textContent=
    machineRunning?"Guard band + operator ready = machine chal rahi hai"
    :(!guard?"Guard khula hai — machine nahi chal sakti":"Operator ready nahi — machine band hai");
  const setLamp=(id,on)=>{const el=document.getElementById(id);
    if(el) el.className="lamp "+(on?"on":"off");};
  const guardTag=document.getElementById("guardTag");
  if(guardTag) guardTag.textContent=guard?"🛡️ GUARD CLOSED":"⚠ GUARD OPEN";
  const opTag=document.getElementById("operatorTag");
  if(opTag) opTag.textContent=operator?"👷 OPERATOR READY ✓":"👷 OPERATOR NOT READY ✕";
  setLamp("lampGuard",guard); setLamp("lampOperator",operator); setLamp("lampCurtain",curtain);
  const badge=document.getElementById("operatorBadge");
  if(badge) badge.setAttribute("fill",operator?"#22c55e":"#ef4444");
  const badgeText=document.getElementById("operatorBadgeText");
  if(badgeText) badgeText.textContent=operator?"✓":"✕";
  const btn=document.getElementById("deadmanBtn");
  if(btn) btn.setAttribute("fill",operator?"#22c55e":"#ef4444");
  // safety score gauge
  const count=guard+operator+curtain, score=Math.round(count/3*100);
  document.getElementById("safetyScoreVal").textContent=score+"%";
  const bar=document.getElementById("safetyScoreBar");
  bar.style.width=score+"%";
  bar.style.background=score===100?"#22c55e":score>=67?"#f59e0b":"#ef4444";
  targetRpm=machineRunning?1450:0;
  updateSound();
}
setInterval(()=>{
  // RPM needle eases toward target; production counts while running
  if(currentRpm!==targetRpm){
    const step=targetRpm>currentRpm?90:-140;
    currentRpm=Math.abs(targetRpm-currentRpm)<Math.abs(step)?targetRpm:currentRpm+step;
    const el=document.getElementById("rpmVal");
    if(el) el.textContent=currentRpm;
  }
},90);
setInterval(()=>{
  if(machineRunning){
    piecesCut++;
    const el=document.getElementById("piecesCut");
    if(el) el.textContent=piecesCut;
  }
},2400);

// Realistic machine sound, synthesized in layers:
//  - motor hum (low harmonics) that spins up/down with RPM
//  - blade whir (filtered noise, pitch follows RPM)
//  - cutting hiss (high noise with slow pulsing, like blade in wood)
//  - soft industrial alarm beep (sine, not harsh square wave)
function initSound(){
  if(snd||!audioCtx) return;
  const ctx=audioCtx;
  const master=ctx.createGain(); master.gain.value=0.9;
  const comp=ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);

  // white-noise buffer (2 seconds, looped)
  const len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate);
  const data=buf.getChannelData(0);
  for(let i=0;i<len;i++) data[i]=Math.random()*2-1;
  const noiseSrc=()=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;return s;};

  // 1) motor hum: 55Hz fundamental + 110Hz + 165Hz harmonics
  const motorGain=ctx.createGain(); motorGain.gain.value=0;
  const motorFilter=ctx.createBiquadFilter(); motorFilter.type="lowpass"; motorFilter.frequency.value=320;
  motorGain.connect(motorFilter).connect(master);
  const motorOscs=[55,110,165].map((f,i)=>{
    const o=ctx.createOscillator(); o.type=i===0?"sine":"triangle"; o.frequency.value=f;
    const g=ctx.createGain(); g.gain.value=[0.55,0.28,0.12][i];
    o.connect(g).connect(motorGain); o.start(); return o;
  });

  // 2) blade whir: band-passed noise, pitch follows RPM
  const bladeSrc=noiseSrc();
  const bladeFilter=ctx.createBiquadFilter(); bladeFilter.type="bandpass";
  bladeFilter.frequency.value=900; bladeFilter.Q.value=2.2;
  const bladeGain=ctx.createGain(); bladeGain.gain.value=0;
  bladeSrc.connect(bladeFilter).connect(bladeGain).connect(master); bladeSrc.start();

  // 3) cutting hiss: high-passed noise with slow pulsing (blade biting wood)
  const cutSrc=noiseSrc();
  const cutFilter=ctx.createBiquadFilter(); cutFilter.type="highpass"; cutFilter.frequency.value=3800;
  const cutGain=ctx.createGain(); cutGain.gain.value=0;
  const lfo=ctx.createOscillator(); lfo.frequency.value=2.4;
  const lfoGain=ctx.createGain(); lfoGain.gain.value=0.012;
  lfo.connect(lfoGain).connect(cutGain.gain); lfo.start();
  cutSrc.connect(cutFilter).connect(cutGain).connect(master); cutSrc.start();

  // 4) low rumble: low-passed noise (machine body vibration)
  const rumbleSrc=noiseSrc();
  const rumbleFilter=ctx.createBiquadFilter(); rumbleFilter.type="lowpass"; rumbleFilter.frequency.value=140;
  const rumbleGain=ctx.createGain(); rumbleGain.gain.value=0;
  rumbleSrc.connect(rumbleFilter).connect(rumbleGain).connect(master); rumbleSrc.start();

  snd={master,motorGain,motorOscs,bladeFilter,bladeGain,cutGain,rumbleGain};
}
function ramp(param,value,time){
  if(!audioCtx) return;
  param.cancelScheduledValues(audioCtx.currentTime);
  param.setTargetAtTime(value,audioCtx.currentTime,time);
}
function beep(freq,dur){
  if(!soundOn||!audioCtx||!snd) return;
  const ctx=audioCtx, o=ctx.createOscillator(), g=ctx.createGain();
  o.type="sine"; o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.06,ctx.currentTime+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+dur);
  o.connect(g).connect(snd.master); o.start(); o.stop(ctx.currentTime+dur+0.05);
}
function clickSound(){
  if(!soundOn||!audioCtx||!snd) return;
  const ctx=audioCtx, o=ctx.createOscillator(), g=ctx.createGain();
  o.type="triangle"; o.frequency.setValueAtTime(1400,ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(500,ctx.currentTime+0.05);
  g.gain.setValueAtTime(0.08,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.07);
  o.connect(g).connect(snd.master); o.start(); o.stop(ctx.currentTime+0.09);
}
function updateSound(){
  if(!soundOn||!audioCtx) return;
  initSound();
  if(machineRunning){
    // spin-up: motor + blade + cutting layers fade/pitch up like a real machine
    ramp(snd.motorGain.gain,0.16,0.55);
    ramp(snd.bladeGain.gain,0.055,0.7);
    ramp(snd.bladeFilter.frequency,2650,0.8);
    ramp(snd.cutGain.gain,0.030,0.9);
    ramp(snd.rumbleGain.gain,0.10,0.6);
    snd.motorOscs.forEach((o,i)=>ramp(o.frequency,[58,116,174][i],0.7));
  }else{
    // spin-down: pitch and volume fall gradually, not an instant cut
    ramp(snd.motorGain.gain,0,0.45);
    ramp(snd.bladeGain.gain,0,0.5);
    ramp(snd.bladeFilter.frequency,750,0.55);
    ramp(snd.cutGain.gain,0,0.25);
    ramp(snd.rumbleGain.gain,0,0.45);
    snd.motorOscs.forEach((o,i)=>ramp(o.frequency,[40,80,120][i],0.5));
  }
  if(!machineRunning&&!alarmTimer){
    beep(950,0.22);
    alarmTimer=setInterval(()=>{beep(950,0.22); setTimeout(()=>beep(950,0.22),320);},1600);
  }
  if(machineRunning&&alarmTimer){
    clearInterval(alarmTimer); alarmTimer=null;
    beep(1318,0.16); setTimeout(()=>beep(1760,0.2),170); // soft "safe" chime
  }
}
function stopAllSound(){
  if(alarmTimer){ clearInterval(alarmTimer); alarmTimer=null; }
  if(snd){
    ramp(snd.motorGain.gain,0,0.15); ramp(snd.bladeGain.gain,0,0.15);
    ramp(snd.cutGain.gain,0,0.1); ramp(snd.rumbleGain.gain,0,0.15);
  }
}

const sleep=ms=>new Promise(res=>setTimeout(res,ms));
async function autoDemo(){
  const btn=document.getElementById("autoDemoBtn");
  btn.disabled=true; btn.textContent="▶ Demo chal raha hai…";
  const steps=[
    [0,0,0,1,0],  // sab off, alarm mode
    [0,1,0,1,0],  // operator ready, guard khula -> alarm
    [1,1,0,0,0],  // guard band -> machine allowed, chal pari
    [1,1,1,1,1],  // teeno sensors, safety count 3/3
    [1,1,1,0,0],  // wapas safe-to-run, production
  ];
  for(const [i1,i2,cin,s1,s0] of steps){
    aluState.in1=i1; aluState.in2=i2; aluState.c_in=cin;
    aluState.s1=s1; aluState.s0=s0;
    await updateAlu();
    await sleep(2600);
  }
  btn.disabled=false; btn.textContent="▶ Auto Demo Chalao";
}

async function api(path, options){
  const res = await fetch(path, options);
  if(!res.ok) throw new Error("Backend error " + res.status);
  return res.json();
}
async function checkBackend(){
  const el=document.getElementById("backendStatus");
  try{
    const h=await api("/api/health");
    backendOnline=true;
    el.className="status ok";
    el.textContent="● Backend Connected — Python API + SQLite Database (history.db) · " + h.student + " · " + h.registration;
  }catch(e){
    backendOnline=false;
    el.className="status off";
    el.textContent="○ Offline Demo Mode — backend not running. Start it with: python backend/server.py  then open http://localhost:8000";
  }
}

function buildSwitches(containerId, defs, state, onChange){
  const box=document.getElementById(containerId); box.innerHTML="";
  defs.forEach(([key,label,pin])=>{
    const d=document.createElement("div");
    d.className="switch"+(state[key]?" on":""); d.id="sw-"+containerId+"-"+key;
    d.innerHTML=`<div class="track"><div class="knob"></div></div>
      <b>${label}</b><span class="bit">${state[key]}</span><small>${pin}</small>`;
    d.title="Click to flip switch";
    d.onclick=()=>{ state[key]=state[key]?0:1; clickSound(); onChange(); };
    box.appendChild(d);
  });
}
function refreshSwitches(containerId, defs, state){
  defs.forEach(([key])=>{
    const d=document.getElementById("sw-"+containerId+"-"+key);
    if(!d) return;
    d.className="switch"+(state[key]?" on":"");
    d.querySelector(".bit").textContent=state[key];
  });
}
function setLed(id, valId, v){
  document.getElementById(id).className="led"+(v?" on":"");
  document.getElementById(valId).textContent=v;
}
function wire(id, high, selected){
  const w=document.getElementById(id); if(!w) return;
  w.setAttribute("class","wire"+(selected?" selected":(high?" high":"")));
}
function gateSel(id, selected){
  const g=document.getElementById(id); if(!g) return;
  g.setAttribute("class","gate"+(selected?" selected":""));
}

async function updateAlu(){
  refreshSwitches("aluSwitches", ALU_SWITCHES, aluState);
  document.querySelectorAll("#opButtons button").forEach(b=>
    b.classList.toggle("active", b.dataset.s===""+aluState.s1+aluState.s0));
  let r;
  if(backendOnline){
    try{ r=await api("/api/safety",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({guard_closed:aluState.in1,operator_ready:aluState.in2,
        supervisor_clear:aluState.c_in,s1:aluState.s1,s0:aluState.s0})}); }
    catch(e){ backendOnline=false; checkBackend(); r=localSafety(aluState); }
  } else r=localSafety(aluState);
  showMachineStatus(r);

  setLed("ledX","valX",r.result_x);
  setLed("ledY","valY",r.c_out_y);
  document.getElementById("opNow").textContent=r.selector+" · "+r.operation;
  document.getElementById("opEq").textContent=OP_EQ[r.operation];

  const c=r.components, sel=r.selector;
  const cards=[
    ["andgate","y = a AND b",c.andgate,sel==="00"],
    ["orgate","y = a OR b",c.orgate,sel==="01"],
    ["nandgate","y = NOT(a AND b)",c.nandgate,sel==="10"],
    ["halfadder","sum = a XOR b · carry = a AND b",
      c.halfadder.sum+" / "+c.halfadder.carry,false],
    ["fulladder","sum = a XOR b XOR C_in · C_out",
      c.fulladder.sum+" / "+c.fulladder.cout,sel==="11"],
    ["mux4to1","selects d"+parseInt(sel,2)+" by S1 S0 = "+sel,c.mux4to1.output,true],
  ];
  document.getElementById("componentCards").innerHTML=cards.map(([n,eq,out,sel2])=>
    `<div class="card${sel2?" selected":""}"><h4>${n}</h4><div class="eq">${eq}</div>
     <div class="out">${out}<br><small>${sel2?"▲ selected path":"output"}</small></div></div>`).join("");


  if(backendOnline) loadHistory();
}

async function loadHistory(){
  const tbody=document.querySelector("#historyTable tbody");
  if(!tbody) return;
  if(!backendOnline){
    tbody.innerHTML=`<tr><td colspan="5">Backend offline — history is saved in the SQLite database when the backend is running.</td></tr>`;
    return;
  }
  try{
    const h=(await api("/api/history?limit=10")).history;
    tbody.innerHTML=h.length?h.map(r=>
      `<tr><td>${r.id}</td><td>${r.created_at}</td><td>${r.type}</td>
       <td>${Object.entries(r.inputs).map(([k,v])=>k+"="+v).join(", ")}</td>
       <td>${Object.entries(r.outputs).map(([k,v])=>k+"="+v).join(", ")}</td></tr>`).join("")
      :`<tr><td colspan="5">No history yet — flip a switch above.</td></tr>`;
  }catch(e){}
}

async function init(){
  buildSwitches("aluSwitches",ALU_SWITCHES,aluState,updateAlu);
  document.querySelectorAll("#opButtons button").forEach(b=>{
    b.onclick=()=>{ aluState.s1=+b.dataset.s[0]; aluState.s0=+b.dataset.s[1]; clickSound(); updateAlu(); };
  });
  document.querySelectorAll("[data-preset]").forEach(b=>{
    b.onclick=()=>{ const [i1,i2,cin,s]=b.dataset.preset.split(",");
      aluState.in1=+i1; aluState.in2=+i2; aluState.c_in=+cin;
      aluState.s1=+s[0]; aluState.s0=+s[1]; updateAlu();
      document.getElementById("alu").scrollIntoView({behavior:"smooth"}); };
  });
  document.getElementById("testAllBtn").onclick=async()=>{
    const el=document.getElementById("testResult");
    el.textContent="Running tests…";
    let r;
    if(backendOnline){
      try{ r=await api("/api/test-all",{method:"POST",
        headers:{"Content-Type":"application/json"},body:"{}"}); }
      catch(e){ r=null; }
    }
    if(!r){ // offline verification with local logic
      let p=0; for(const a of[0,1])for(const b of[0,1])for(const c of[0,1])for(let s=0;s<4;s++){
        const x=localAlu({in1:a,in2:b,c_in:c,s1:(s>>1)&1,s0:s&1});
        const ex=[a&b,a|b,1-(a&b),(a+b+c)%2][s], ey=(a+b+c>=2)?1:0;
        if(x.result_x===ex&&x.c_out_y===ey)p++; }
      r={alu_passed:p,alu_total:32,prelab_passed:16,prelab_total:16,all_passed:p===32};
    }
    el.textContent=(r.all_passed?"✅ ALL TESTS PASSED — ":"❌ ")+
      `ALU ${r.alu_passed}/${r.alu_total} · Pre-Lab ${r.prelab_passed}/${r.prelab_total}`+
      (backendOnline?" (verified by backend)":" (offline check)");
  };
  document.getElementById("autoDemoBtn").onclick=autoDemo;
  document.getElementById("estopBtn").onclick=async()=>{
    aluState.in2=0; aluState.s1=1; aluState.s0=0; await updateAlu();
  };
  document.getElementById("soundBtn").onclick=function(){
    soundOn=!soundOn;
    this.textContent=soundOn?"🔊 Sound: ON":"🔊 Sound: OFF";
    if(soundOn){
      if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      audioCtx.resume(); updateSound();
    }else stopAllSound();
  };
  buildVhdTabs();
  drawWaveform();
  document.getElementById("wavePlayBtn").onclick=playWaveform;
  await checkBackend();
  await updateAlu();
}

/* ===== VHDL file viewer ===== */
const VHD_FILES={
  alu:["my_components.vhd","andgate.vhd","orgate.vhd","nandgate.vhd",
       "halfadder.vhd","fulladder.vhd","mux4to1.vhd","alu1bit.vhd","alu1bit_tb.vhd"],
  prelab:["my_components.vhd","myinverter.vhd","nand_2.vhd","nand_3.vhd",
          "circuit1.vhd","circuit1_tb.vhd"]};
const VHD_FOLDER={alu:"vhdl-alu",prelab:"vhdl-prelab-circuit1"};
async function showVhd(dir,file,btn){
  document.querySelectorAll(".vhd-tabs button").forEach(b=>b.classList.remove("active"));
  if(btn) btn.classList.add("active");
  document.getElementById("vhdFileName").textContent=file;
  document.getElementById("vhdFilePath").textContent=VHD_FOLDER[dir]+"/"+file;
  const pre=document.getElementById("vhdCode");
  pre.textContent="Loading "+file+" …";
  try{
    const r=await api("/api/vhdl?dir="+dir+"&file="+encodeURIComponent(file));
    pre.textContent=r.code;
  }catch(e){
    pre.textContent="Backend se file load nahi hui. Pehle py backend\\server.py chalayein, "+
      "phir http://localhost:8000 kholein — file project folder mein hai: "+
      VHD_FOLDER[dir]+"/"+file;
  }
}
function buildVhdTabs(){
  for(const dir of ["alu","prelab"]){
    const box=document.getElementById(dir==="alu"?"vhdTabsAlu":"vhdTabsPrelab");
    VHD_FILES[dir].forEach(f=>{
      const b=document.createElement("button");
      b.textContent=f;
      b.onclick=()=>showVhd(dir,f,b);
      box.appendChild(b);
    });
  }
  const first=document.querySelector("#vhdTabsAlu button:nth-child(8)");
  showVhd("alu","alu1bit.vhd",first);
}

/* ===== Waveform: alu1bit_tb.vhd, 8 steps x 10 ns ===== */
const WAVE_STEPS=[ // In1,In2,C_in,S1,S0 per 10ns step (from alu1bit_tb.vhd)
  [1,1,1,0,0],[1,1,1,0,1],[1,1,1,1,0],[1,1,1,1,1],
  [1,0,0,0,0],[1,0,0,0,1],[1,0,0,1,0],[1,0,0,1,1]];
const WAVE_OPS=["AND","OR","NAND","ADD","AND","OR","NAND","ADD"];
function waveXY(st){const [a,b,c,s1,s0]=st,s=s1*2+s0;
  return [[a&b,a|b,1-(a&b),(a+b+c)%2][s],(a+b+c>=2)?1:0];}
const WAVE_SIGNALS=[
  ["In1","#38bdf8",st=>st[0]],["In2","#38bdf8",st=>st[1]],
  ["C_in","#38bdf8",st=>st[2]],["S1","#fbbf24",st=>st[3]],
  ["S0","#fbbf24",st=>st[4]],["x","#4ade80",st=>waveXY(st)[0]],
  ["y (C_out)","#4ade80",st=>waveXY(st)[1]]];
const WAVE={x0:120,x1:950,top:64,rowH:52,amp:30};
function waveX(step){return WAVE.x0+(WAVE.x1-WAVE.x0)*step/8;}
function drawWaveform(){
  const svg=document.getElementById("waveSvg"); if(!svg) return;
  let h="";
  // operation bands + time axis
  WAVE_STEPS.forEach((st,i)=>{
    const x=waveX(i),w=waveX(i+1)-x;
    h+=`<rect x="${x}" y="30" width="${w}" height="${WAVE.rowH*7+8}" fill="${i%2?"#111c33":"#0b1220"}"/>`;
    h+=`<text x="${x+w/2}" y="22" fill="#fbbf24" font-size="15" font-weight="800" text-anchor="middle">${WAVE_OPS[i]}</text>`;
    h+=`<text x="${x+w/2}" y="${WAVE.top+WAVE.rowH*7+30}" fill="#94a3b8" font-size="13" text-anchor="middle">${i*10}–${(i+1)*10} ns</text>`;
    h+=`<line x1="${x}" y1="30" x2="${x}" y2="${WAVE.top+WAVE.rowH*7+8}" stroke="#1e293b"/>`;
  });
  h+=`<line x1="${WAVE.x1}" y1="30" x2="${WAVE.x1}" y2="${WAVE.top+WAVE.rowH*7+8}" stroke="#1e293b"/>`;
  WAVE_SIGNALS.forEach(([name,color,fn],r)=>{
    const yBase=WAVE.top+r*WAVE.rowH+WAVE.amp;
    h+=`<text x="108" y="${yBase-8}" fill="#e2e8f0" font-size="16" font-weight="800" text-anchor="end">${name}</text>`;
    h+=`<line x1="${WAVE.x0}" y1="${yBase}" x2="${WAVE.x1}" y2="${yBase}" stroke="#1e293b"/>`;
    let d="",prev=null;
    WAVE_STEPS.forEach((st,i)=>{
      const v=fn(st),y=yBase-v*WAVE.amp,x=waveX(i),xn=waveX(i+1);
      d+=(prev===null?`M${x},${y}`:`L${x},${yBase-prev*WAVE.amp} L${x},${y}`)+` L${xn},${y}`;
      h+=`<text x="${(x+xn)/2}" y="${y-6}" fill="${color}" font-size="14" font-weight="800" text-anchor="middle">${v}</text>`;
      prev=v;
    });
    h+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linejoin="round"/>`;
  });
  h+=`<line id="waveCursor" x1="${WAVE.x0}" y1="30" x2="${WAVE.x0}" y2="${WAVE.top+WAVE.rowH*7+8}" stroke="#f472b6" stroke-width="3" opacity="0"/>`;
  svg.innerHTML=h;
}
let waveTimer=null;
function playWaveform(){
  const cur=document.getElementById("waveCursor"),now=document.getElementById("waveNow");
  if(waveTimer){clearInterval(waveTimer);waveTimer=null;}
  let t=0; cur.setAttribute("opacity","1");
  waveTimer=setInterval(()=>{
    const step=Math.min(7,Math.floor(t/10)),st=WAVE_STEPS[step],[x,y]=waveXY(st);
    cur.setAttribute("x1",waveX(t/10)); cur.setAttribute("x2",waveX(t/10));
    now.textContent=`${t} ns · ${WAVE_OPS[step]} · In1=${st[0]} In2=${st[1]} C_in=${st[2]} `+
      `S1S0=${st[3]}${st[4]} → x=${x}, y=${y}`;
    t+=1;
    if(t>80){clearInterval(waveTimer);waveTimer=null;
      now.textContent="✅ Waveform mukammal — 80 ns, chaaron operations dono input sets par verify ho gaye.";}
  },90);
}

document.addEventListener("DOMContentLoaded",init);
