// Reusable daily-exam app. Put your questions in questions.json (see README). No code changes needed.
const CFG_KEY="studyapp-config";
const MAX_DAYS=365;
const PICS=["img/monitor.png","img/keyboard.png","img/smallmon.png","img/terminal.png","img/greenmon.png","img/device.png","img/board.png","img/keypad.png"];
let CFG=null,Q=[],TOPICS=[],DAYS=[],loadError="",source="";
let progress={days:{},topics:Object.create(null)};
let S=null,timerId=null,NLS="studyapp-notes";

// ---------- storage ----------
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function keyFor(kind){return "studyapp-"+kind+"-"+CFG.name.toLowerCase()}
function loadProgress(){const p=read(keyFor("progress-"+CFG.days))||{};progress={days:p.days||{},topics:Object.assign(Object.create(null),p.topics)};NLS=keyFor("notes")}
function save(){write(keyFor("progress-"+CFG.days),progress)}

// ---------- questions file ----------
function parseQuestions(text){
  let data;
  try{data=JSON.parse(text.replace(/^﻿/,""))}
  catch(e){throw new Error("The file is not valid JSON. Common causes: a missing comma, an extra comma after the last item, or curly “smart” quotes.\n\nDetails: "+e.message)}
  const list=Array.isArray(data)?data:data&&data.questions;
  if(!Array.isArray(list)||!list.length)throw new Error('The file needs a "questions" list with at least one question.');
  const str=v=>typeof v==="string"&&v.trim()!=="";
  return list.map((x,i)=>{
    const bad=m=>{throw new Error("Question "+(i+1)+": "+m)};
    if(!x||typeof x!=="object")bad("it must be wrapped in { }.");
    if(!str(x.question))bad('"question" is missing or empty.');
    if(!str(x.answer))bad('"answer" is missing or empty. Put the correct answer here, in quotes.');
    if(!Array.isArray(x.wrong)||x.wrong.length<1||x.wrong.length>7)bad('"wrong" must be a list of 1 to 7 wrong answers.');
    const wrong=x.wrong.map(w=>{const o=typeof w==="string"?{answer:w}:w;
      if(!o||!str(o.answer))bad('every item in "wrong" needs text.');
      return {answer:o.answer,why:str(o.why)?o.why:"This isn't the right answer."}});
    return {q:x.question,topic:str(x.topic)?x.topic.trim():"General",
      opts:[x.answer,...wrong.map(w=>w.answer)],
      whys:[str(x.why)?x.why:"This is the correct answer.",...wrong.map(w=>w.why)],
      exp:str(x.keyIdea)?x.keyIdea:""};
  });
}
function useQuestions(list,from){Q=list;source=from;TOPICS=[...new Set(Q.map(q=>q.topic))];loadError=""}
async function loadDefault(){
  try{const r=await fetch("questions.json",{cache:"no-store"});if(!r.ok)throw new Error("Could not find questions.json ("+r.status+").");
    useQuestions(parseQuestions(await r.text()),"questions.json")}
  catch(e){Q=[];loadError=location.protocol==="file:"?"This page was opened straight from your computer, so the browser blocks reading questions.json. Use “load your own file” below and pick it.":e.message}
}

// ---------- plan ----------
// Last day = timed practice exam. Earlier days cover the topics in order, then mixed review.
function buildPlan(n){
  const days=[],study=n-1,lessons=Math.min(study,TOPICS.length);
  for(let i=0;i<lessons;i++){
    const group=TOPICS.slice(Math.floor(i*TOPICS.length/lessons),Math.floor((i+1)*TOPICS.length/lessons));
    days.push({type:"lesson",topics:group,title:group.length>1?group[0]+" + "+(group.length-1)+" more":group[0]});
  }
  for(let i=lessons;i<study;i++)days.push(i%2?{type:"weak",title:"Weak spots"}:{type:"mixed",title:"Mixed review"});
  days.push({type:"exam",title:"Practice exam"});
  return days;
}
const examSize=()=>Math.min(90,Q.length);
function todayNum(){const now=new Date();const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());const n=Math.round((t-new Date(CFG.start))/86400000)+1;return Math.max(1,Math.min(DAYS.length,n))}
function dateOf(n){const d=new Date(CFG.start);d.setDate(d.getDate()+n-1);return d}
function fmt(d){return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}

// ---------- questions ----------
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pick(arr,n){return shuffle(arr).slice(0,n)}
function weakTopics(){return TOPICS.filter(t=>progress.topics[t]).sort((a,b)=>progress.topics[a].c/progress.topics[a].t-progress.topics[b].c/progress.topics[b].t)}
function buildQuiz(n){
  const d=DAYS[n-1];let qs;
  if(d.type==="lesson")qs=pick(Q.filter(q=>d.topics.includes(q.topic)),40);
  else if(d.type==="exam")qs=pick(Q,examSize());
  else if(d.type==="weak"){const w=weakTopics().slice(0,2);qs=pick(w.length?Q.filter(q=>w.includes(q.topic)):Q,25)}
  else qs=pick(Q,20);
  return qs.map(x=>{const order=shuffle(x.opts.map((_,i)=>i));return {...x,opts:order.map(i=>x.opts[i]),whys:order.map(i=>x.whys[i]),ans:order.indexOf(0)}});
}

// ---------- helpers ----------
const app=document.getElementById("app");
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function img(src,cls){const i=document.createElement("img");i.src=src;i.alt="";if(cls)i.className=cls;return i}
function pill(text,cls,fn){const b=el("button","pill"+(cls?" "+cls:""),text);b.type="button";if(fn)b.onclick=fn;return b}
function setDark(on){document.body.classList.toggle("dark",on)}
function bestTxt(n){const r=progress.days[n];return r?r.best+"%":"—"}
function stopQuiz(){clearInterval(timerId);S=null}
document.getElementById("homeBtn").onclick=()=>{if(!CFG||!DAYS.length)return setupView();stopQuiz();home()};
document.querySelectorAll("[data-go]").forEach(a=>a.onclick=()=>{if(!CFG||!DAYS.length)return;
  if(a.dataset.go==="notes"){stopQuiz();notesView();return}
  if(NV||S){NV=false;stopQuiz();home()}
  const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:"smooth"})});

// ---------- setup ----------
function setupView(){
  NV=false;stopQuiz();setDark(false);app.innerHTML="";window.scrollTo(0,0);
  document.getElementById("dayDot").textContent="–";setTimeout(()=>window.tutorSync&&tutorSync());
  const f=el("form","setup");f.noValidate=true;
  f.append(el("h1","big","set up your test"));
  f.append(el("p",null,"Name your test and choose how many days you have to study. Your plan, scores and notes stay in this browser."));
  const field=(id,label,type,value,ph)=>{const l=el("label",null,label);l.htmlFor=id;const i=el("input");i.id=id;i.type=type;i.value=value;i.placeholder=ph;f.append(l,i);return i};
  const name=field("tname","Test name","text",CFG?CFG.name:"","e.g. Biology Final");name.maxLength=60;
  const days=field("tdays","Number of days","number",CFG?CFG.days:"","e.g. 14");days.min=1;days.max=MAX_DAYS;
  const info=el("p",null,Q.length?"Questions loaded: "+Q.length+" in "+TOPICS.length+" topic(s), from "+source+".":"No questions loaded yet.");
  const fl=el("label",null,"Load your own file (optional)");fl.htmlFor="tfile";
  const file=el("input");file.id="tfile";file.type="file";file.accept=".json,application/json";
  const err=el("div","err",loadError);err.setAttribute("role","alert");err.classList.toggle("hidden",!loadError);
  const show=m=>{err.textContent=m;err.classList.toggle("hidden",!m)};
  file.onchange=async()=>{const x=file.files[0];if(!x)return;
    try{const text=await x.text();useQuestions(parseQuestions(text),x.name);
      if(!write("studyapp-file",{text,name:x.name}))show("Loaded, but too large to remember. You will need to pick it again next visit.");else show("");
      info.textContent="Questions loaded: "+Q.length+" in "+TOPICS.length+" topic(s), from "+source+"."}
    catch(e){show(e.message);file.value=""}};
  const row=el("div","row");const go=el("button","pill lg","start studying ↗");go.type="submit";row.append(go);
  if(source&&source!=="questions.json")row.append(pill("use the built-in questions.json","out",async()=>{try{localStorage.removeItem("studyapp-file")}catch(e){}source="";await loadDefault();setupView()}));
  f.append(info,fl,file,err,row);
  f.onsubmit=e=>{e.preventDefault();const n=name.value.trim(),d=Number(days.value);
    if(!n)return show("Type a test name.");
    if(!Number.isInteger(d)||d<1||d>MAX_DAYS)return show("Number of days must be a whole number from 1 to "+MAX_DAYS+".");
    if(!Q.length)return show("Load a questions file first.");
    const same=CFG&&CFG.name.toLowerCase()===n.toLowerCase()&&CFG.days===d;
    const t=new Date();CFG={name:n,days:d,start:same?CFG.start:new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime()};
    write(CFG_KEY,CFG);start()};
  app.append(f);
}
function start(){DAYS=buildPlan(CFG.days);loadProgress();document.title=CFG.name+" · Daily Exams";home()}

// ---------- home ----------
function home(){NV=false;setTimeout(()=>window.tutorSync&&tutorSync());
  setDark(false);app.innerHTML="";window.scrollTo(0,0);
  const t=todayNum(),td=DAYS[t-1],N=DAYS.length;
  document.getElementById("dayDot").textContent=t;

  const hero=el("div","hero text");const h1=el("h1",null,CFG.name);
  const r=el("div","row");r.style.marginTop="18px";
  r.append(pill("today",null,()=>document.getElementById("today").scrollIntoView({behavior:"smooth"})),
           pill("calendar",null,()=>document.getElementById("calendar").scrollIntoView({behavior:"smooth"})),
           pill("notes",null,()=>notesView()),pill("change test setup","out",setupView));
  hero.append(h1,el("p",null,N+" day(s) · "+Q.length+" questions"),r);app.append(hero);

  const sec=el("section");sec.id="today";sec.style.marginTop="30px";
  const hr=el("div","headrow");const h2=el("h2","big");h2.append("day "+t+" &",document.createElement("br"),"today's exam");
  hr.append(h2,pill(td.type==="exam"?"start timed exam ↗":"start exam ↗",null,()=>startQuiz(t)));
  const br=el("div","bracket");br.style.marginTop="14px";
  const cols=el("div","cols");
  cols.append(el("div","lead",fmt(dateOf(t))+" — "+td.title+"."),
    el("div","small","Study the topic first, then take the exam. Every answer comes with an explanation."),
    el("div","small","Your best score today: "+bestTxt(t)+". The goal is 85% or higher."));
  sec.append(hr,br,cols);app.append(sec);

  const ss=el("section");ss.id="stats";ss.style.marginTop="70px";
  const done=Object.keys(progress.days).filter(k=>k<=N).length;
  const tot=Object.values(progress.topics).reduce((a,x)=>({c:a.c+x.c,t:a.t+x.t}),{c:0,t:0});
  const weak=weakTopics()[0];
  const st=el("div","stats");
  [[done+"/"+N,"days completed"],[tot.t?Math.round(tot.c/tot.t*100)+"%":"—","overall accuracy"],[String(N-t),"days left in plan"],
   [weak?Math.round(progress.topics[weak].c/progress.topics[weak].t*100)+"%":"—",weak?"weakest: "+weak:"weakest topic"]].forEach(([v,l])=>{const d=el("div");d.append(el("b",null,v),el("span",null,l));st.append(d)});
  ss.append(st);app.append(ss);

  const cal=el("section");cal.id="calendar";cal.append(el("h2","big","calendar"));
  const grid=el("div");grid.style.marginTop="18px";
  for(let a=1,i=0;a<=N;a+=7,i++){const b=Math.min(a+6,N);
    const w=el("div","week");const p=el("div","pic");p.append(img(PICS[i%PICS.length]));
    const first=t>=a&&t<=b?t:a;const label="week "+(i+1);
    const pl=el("button","pill",label+" ");pl.append(el("span","arrowdot","↗"));pl.style.paddingRight="3px";pl.onclick=()=>startQuiz(first);p.append(pl);
    const m=el("div","mid");m.append(el("b",null,label),el("small",null,fmt(dateOf(a))+" – "+fmt(dateOf(b))));
    const l=el("div","dlist");
    for(let n=a;n<=b;n++){const d=DAYS[n-1];const bt=el("button",n===t?"today":"");
      bt.append(el("span","n","day "+n),el("span","t",d.title),el("span","s",bestTxt(n)),el("span","a","↗"));
      bt.title=fmt(dateOf(n))+" · "+d.title;bt.onclick=()=>startQuiz(n);l.append(bt)}
    w.append(p,m,l);grid.append(w);
  }
  cal.append(grid);app.append(cal);

  const ex=el("section");ex.id="exams";ex.append(el("h2","big","practice exam"));
  const ps=el("div","posters");const po=el("button","poster");po.type="button";
  po.append(el("h3",null,"final exam"),img(PICS[2]));
  const f=el("div","foot");f.append(el("span",null,"day "+N+" · "+examSize()+" questions · "+examSize()+" min · best "+bestTxt(N)),el("span","arrowdot","↗"));
  po.append(f);po.onclick=()=>startQuiz(N);ps.append(po);ex.append(ps);app.append(ex);

  app.append(el("div","note","Scores and notes save in this browser only."));
}

// ---------- quiz ----------
function startQuiz(n){
  const qs=buildQuiz(n);
  S={n,qs,i:0,picks:[],exam:DAYS[n-1].type==="exam",end:null,right:0};
  if(S.exam)S.end=Date.now()+qs.length*60*1000;
  clearInterval(timerId);if(S.exam)timerId=setInterval(tick,1000);
  renderQ();
}
function tick(){const t=document.getElementById("timer");if(!S||!S.exam)return;const left=Math.max(0,S.end-Date.now());if(t)t.textContent=Math.floor(left/60000)+":"+String(Math.floor(left/1000)%60).padStart(2,"0");if(left<=0){clearInterval(timerId);finish()}}
function renderQ(){
  setDark(true);setTimeout(()=>window.tutorSync&&tutorSync());app.innerHTML="";window.scrollTo(0,0);
  const q=S.qs[S.i];const d=DAYS[S.n-1];
  app.append(el("div","crumbs","home > calendar > day "+S.n+" > question "+(S.i+1)));
  const pr=el("div","prog");const fi=el("i");fi.style.width=(S.i/S.qs.length*100)+"%";pr.append(fi);app.append(pr);
  const g=el("div","quiz");
  const sp=el("div","specs");const ttl=el("span","ttl");ttl.append(el("div",null,d.title),el("div",null,"“day "+S.n+"”"));sp.append(ttl);
  [["Question",(S.i+1)+" of "+S.qs.length],["Topic",q.topic],["Mode",S.exam?"Timed exam":"Practice"],["Score so far",S.exam?"hidden until end":S.right+" / "+S.i]].forEach(([k,v])=>{const r=el("div");r.append(el("span",null,k),el("span",null,v));sp.append(r)});
  if(S.exam){const tm=el("div","timer");tm.id="timer";sp.append(tm)}
  const ctr=el("div");ctr.append(el("div","qtext",q.q));const fb=el("div");fb.id="fb";ctr.append(fb);
  const op=el("div","opts");
  const btns=q.opts.map((o,k)=>{const b=el("button");b.append(el("span","k",String.fromCharCode(97+k)),el("span","tx",o),el("span",null,"↗"));b.onclick=()=>choose(k,btns);op.append(b);return b});
  g.append(sp,ctr,op);app.append(g);
  const foot=el("div","qfoot");foot.id="qfoot";
  foot.append(el("span","price",(S.i+1)+"/"+S.qs.length),pill("quit","out lg",()=>{stopQuiz();home()}));
  app.append(foot);
  if(S.exam)tick();
}
function choose(k,btns){
  const q=S.qs[S.i];
  if(S.picks[S.i]!=null){if(!S.exam)peek(k,btns);return}
  S.picks[S.i]=k;const ok=k===q.ans;if(ok)S.right++;
  if(S.exam){btns[k].classList.add("sel");btns.forEach(b=>b.disabled=true)}
  else{btns.forEach((b,j)=>{if(j===q.ans)b.classList.add("right");else if(j===k)b.classList.add("wrong")});
    btns[0].parentNode.classList.add("done");peek(k,btns)}
  const last=S.i===S.qs.length-1;
  const nx=pill(last?"see results":"next question","white lg",()=>{if(last)finish();else{S.i++;renderQ()}});
  const foot=document.getElementById("qfoot");foot.insertBefore(nx,foot.lastChild);nx.focus();
}
function peek(k,btns){
  const q=S.qs[S.i],mine=S.picks[S.i];
  btns.forEach((b,j)=>b.classList.toggle("peek",j===k));
  const fb=document.getElementById("fb");fb.innerHTML="";
  const e=el("div","exp");
  const head=k===mine?(mine===q.ans?"Correct. ":"Not quite. "):(k===q.ans?"Why "+String.fromCharCode(97+k)+" is right: ":"Why "+String.fromCharCode(97+k)+" is wrong: ");
  e.append(el("b",null,head),document.createTextNode(q.whys[k]));
  if(k===mine&&mine!==q.ans){const w=el("div","why");w.append(el("b",null,"Right answer ("+String.fromCharCode(97+q.ans)+"): "),document.createTextNode(q.whys[q.ans]));e.append(w)}
  const key=el("div","key");key.append(el("b",null,"Key idea: "),document.createTextNode(q.exp));if(q.exp)e.append(key);
  e.append(el("div","tip","Tap any other answer to see why it's right or wrong."));
  fb.append(e);
}
function finish(){
  clearInterval(timerId);setTimeout(()=>window.tutorSync&&tutorSync());
  const total=S.qs.length;let correct=0;const misses=[];
  S.qs.forEach((q,i)=>{const ok=S.picks[i]===q.ans;if(ok)correct++;else misses.push({q,pick:S.picks[i]});
    const x=progress.topics[q.topic]=progress.topics[q.topic]||{c:0,t:0};x.t++;if(ok)x.c++});
  const pct=Math.round(correct/total*100);
  const prev=progress.days[S.n];progress.days[S.n]={best:Math.max(pct,prev?prev.best:0),last:pct,att:(prev?prev.att:0)+1};
  save();
  setDark(false);app.innerHTML="";window.scrollTo(0,0);
  const sc=el("h1","score");sc.append("sco",img(PICS[S.n%PICS.length]),"re");app.append(sc);
  const big=el("h1","score");big.style.marginTop="0";big.textContent=pct+"%";app.append(big);
  const box=el("div","box");
  box.append(el("div",null,"Day "+S.n+" — "+DAYS[S.n-1].title+". "+correct+" of "+total+" correct."));
  box.append(el("div",null,pct>=85?"Great work. You're on track.":pct>=70?"Close. Review the misses below, then retake.":"Review this topic, then retake."));
  if(DAYS[S.n-1].type!=="lesson"){const by=Object.create(null);S.qs.forEach((q,i)=>{by[q.topic]=by[q.topic]||{c:0,t:0};by[q.topic].t++;if(S.picks[i]===q.ans)by[q.topic].c++});
    Object.keys(by).forEach(k=>box.append(el("div",null,k+": "+Math.round(by[k].c/by[k].t*100)+"%")))}
  const r=el("div","row");r.style.marginTop="12px";
  const n=S.n;r.append(pill("retake",null,()=>startQuiz(n)),pill("back to calendar","out",()=>{S=null;home()}));box.append(r);
  app.append(box);
  if(misses.length){const sec=el("section");sec.style.marginTop="70px";sec.append(el("h2","big","review misses"));
    const wrap=el("div");wrap.style.marginTop="18px";
    misses.forEach(m=>{const d=el("div","miss");const left=el("div");left.append(el("b",null,m.q.q));
      const right=el("div");right.append(el("div","lbl","your answer"),el("div",null,m.pick==null?"(no answer)":m.q.opts[m.pick]),el("div","lbl","correct"),el("div",null,m.q.opts[m.q.ans]),el("div","lbl","why yours is wrong"),el("div",null,m.pick==null?"You didn’t answer.":m.q.whys[m.pick]),el("div","lbl","why the right one is right"),el("div",null,m.q.whys[m.q.ans]),el("div","lbl","key idea"),el("div",null,m.q.exp));
      right.querySelectorAll(".lbl").forEach((x,i)=>{if(i)x.style.marginTop="6px"});
      d.append(left,right);wrap.append(d)});
    sec.append(wrap);app.append(sec)}
}


// ---------- notes ----------
let NV=false,notesTimer=null;
const NOK={P:"p",DIV:"p",H1:"h1",H2:"h2",H3:"h2",UL:"ul",OL:"ul",LI:"li",B:"b",STRONG:"b",I:"i",EM:"i",MARK:"mark",BR:"br"};
function cleanNotes(root){ // rebuild with only safe tags, no attributes
  const out=document.createDocumentFragment();
  (function walk(src,dst){src.childNodes.forEach(n=>{
    if(n.nodeType===3){dst.append(document.createTextNode(n.nodeValue));return}
    if(n.nodeType!==1)return;
    let tag=NOK[n.tagName];
    const bg=(n.style&&(n.style.backgroundColor||n.style.background))||"";
    if(!tag&&bg&&bg!=="transparent"&&!/255, 255, 255|rgba\(0, 0, 0, 0\)/.test(bg))tag="mark";
    if(!tag){walk(n,dst);return}
    const e=document.createElement(tag);dst.append(e);if(tag!=="br")walk(n,e)})})(root,out);
  return out}
function loadNotesLocal(){try{return JSON.parse(localStorage.getItem(NLS))||{html:"",at:0}}catch(e){return {html:"",at:0}}}
function htmlToFrag(html){const t=document.createElement("template");t.innerHTML=html;return cleanNotes(t.content)}
function saveNotes(){const ed=document.getElementById("notesEd");if(!ed)return;
  const data={html:ed.innerHTML,at:Date.now()};try{localStorage.setItem(NLS,JSON.stringify(data))}catch(e){}
  const st=document.getElementById("nst");if(st)st.textContent="Saved";}
function notesView(){
  NV=true;setDark(false);app.innerHTML="";window.scrollTo(0,0);setTimeout(()=>window.tutorSync&&tutorSync());
  const h=el("h1","score");h.append("no",img(PICS[1]),"tes");app.append(h);
  const box=el("div","box");box.append(el("div",null,"Your free-writing space. Everything saves automatically in this browser."));app.append(box);
  const bar=el("div","ntools");
  const ed=el("div");ed.id="notesEd";ed.contentEditable="true";ed.spellcheck=true;
  const T=[["Text",()=>block("p")],["Header",()=>block("h1")],["Subheader",()=>block("h2")],["• List",()=>list()],["B",()=>{document.execCommand("bold")}],["Highlight",()=>hl()]];
  T.forEach(([t,f])=>{const b=el("button",t==="Highlight"?"hl":null,t);b.type="button";b.onmousedown=e=>e.preventDefault();b.onclick=()=>{f();ed.focus();changed()};bar.append(b);if(t==="• List")bar.append(el("span","sep"))});
  bar.append(el("span","st","Saved"));bar.lastChild.id="nst";
  app.append(bar,ed);
  const local=loadNotesLocal();ed.append(htmlToFrag(local.html));
  function changed(){const st=document.getElementById("nst");if(st)st.textContent="Saving…";clearTimeout(notesTimer);notesTimer=setTimeout(saveNotes,600)}
  function curBlock(){const s=getSelection();if(!s.rangeCount)return null;let n=s.anchorNode;while(n&&n!==ed&&!(n.nodeType===1&&/^(P|H1|H2|LI|DIV)$/.test(n.tagName)))n=n.parentNode;return n===ed?null:n}
  function block(tag){const b=curBlock();if(b&&b.tagName===tag.toUpperCase())tag="p";document.execCommand("formatBlock",false,tag)}
  function list(){document.execCommand("insertUnorderedList")}
  function hl(){const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;
    let n=s.anchorNode;while(n&&n!==ed){if(n.nodeName==="MARK"){const m=n;m.replaceWith(...m.childNodes);return}n=n.parentNode}
    document.execCommand("styleWithCSS",false,true);document.execCommand("hiliteColor",false,"#ffd8a8");document.execCommand("styleWithCSS",false,false);
    const frag=cleanNotes(ed);ed.innerHTML="";ed.append(frag)}
  // slash menu
  let menu=null,mi=0;
  const MENU=[["Text","",()=>block("p")],["Header","#",()=>block("h1")],["Subheader","##",()=>block("h2")],["Bullet list","-",()=>list()],["Highlight line","",()=>{const b=curBlock();if(b){const r=document.createRange();r.selectNodeContents(b);const s=getSelection();s.removeAllRanges();s.addRange(r);hl();s.collapseToEnd()}}]];
  function closeMenu(){if(menu){menu.remove();menu=null}}
  function openMenu(){closeMenu();const s=getSelection();const rect=s.getRangeAt(0).getBoundingClientRect();menu=el("div","slash");mi=0;
    MENU.forEach(([t,k,f],i)=>{const b=el("button",i===0?"act":null);b.append(el("b",null,t),el("span",null,k));b.onmousedown=e=>{e.preventDefault();pickMenu(i)};menu.append(b)});
    menu.style.left=Math.min(rect.left,innerWidth-210)+"px";menu.style.top=Math.min(rect.bottom+6,innerHeight-220)+"px";document.body.append(menu)}
  function pickMenu(i){closeMenu();document.execCommand("delete");MENU[i][2]();changed()}
  ed.addEventListener("keydown",e=>{
    if(menu){const bs=menu.querySelectorAll("button");
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();bs[mi].classList.remove("act");mi=(mi+(e.key==="ArrowDown"?1:bs.length-1))%bs.length;bs[mi].classList.add("act");return}
      if(e.key==="Enter"){e.preventDefault();pickMenu(mi);return}
      closeMenu()}
    if(e.key==="/"){setTimeout(openMenu,0)}
    if(e.key===" "){const b=curBlock();const s=getSelection();const txt=(b||ed).textContent;const off=s.anchorOffset;
      const pre=s.anchorNode&&s.anchorNode.nodeType===3?s.anchorNode.nodeValue.slice(0,off):"";
      const m={"#":"h1","##":"h2","-":"ul","*":"ul"}[pre];
      if(m&&(!b||b.textContent.trim()===pre||txt.trim()===pre)){e.preventDefault();for(let i=0;i<pre.length;i++)document.execCommand("delete");m==="ul"?list():block(m);changed()}}
    if(e.key==="Enter"){const b=curBlock();if(b&&/^H[12]$/.test(b.tagName)){setTimeout(()=>{const nb=curBlock();if(nb&&/^H[12]$/.test(nb.tagName)&&!nb.textContent)document.execCommand("formatBlock",false,"p")},0)}}
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="h"){e.preventDefault();hl();changed()}
  });
  ed.addEventListener("input",changed);
  ed.addEventListener("blur",()=>setTimeout(closeMenu,100));
  ed.addEventListener("paste",e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");document.execCommand("insertText",false,t)});
  document.execCommand("defaultParagraphSeparator",false,"p");
  if(!ed.childNodes.length)ed.focus();
}


// ---------- boot ----------
(async()=>{
  const c=read(CFG_KEY);
  if(c&&typeof c.name==="string"&&c.days>=1&&c.days<=MAX_DAYS&&c.start)CFG=c;
  const saved=read("studyapp-file");
  if(saved){try{useQuestions(parseQuestions(saved.text),saved.name)}catch(e){}}
  if(!Q.length)await loadDefault();
  if(CFG&&Q.length)start();else setupView();
})();

// ---------- AI tutor hookup (see tutor.js) ----------
window.TUTOR={subject:()=>CFG?CFG.name:"your test",system:()=>"You are a friendly study tutor. The student is preparing for this test: "+(CFG?CFG.name:"an exam")+". Answer in plain, simple language. Lead with the direct answer, then explain briefly. Keep it under 150 words unless asked for more. Plain text only, no markdown. If unsure, say so.",chips:["Give me a study tip","Quiz me with a new question"],
  inExam:()=>!!(S&&S.exam&&document.getElementById("timer")),
  question:(visible)=>{if(!S||S.exam||!document.getElementById("fb"))return null;const q=S.qs[S.i],L=i=>String.fromCharCode(97+i);
    return "Current quiz question: "+q.q+"\nOptions: "+q.opts.map((o,i)=>L(i)+") "+o).join(" | ")+(visible&&S.picks[S.i]==null?"":"\nCorrect answer: "+L(q.ans))+(S.picks[S.i]!=null?"\nStudent picked: "+L(S.picks[S.i]):"\n(Student hasn't answered yet: don't reveal the answer, give a hint instead.)")}};
