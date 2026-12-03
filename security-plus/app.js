// ---------- schedule ----------
// Day 1 is the first day you open the app. It is saved in this browser only.
const SKEY="secplus701-start";
function today0(){const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function loadStart(){try{const s=localStorage.getItem(SKEY);if(s){const d=new Date(+s);if(!isNaN(d))return d}}catch(e){}return setStart()}
function setStart(){const d=today0();try{localStorage.setItem(SKEY,String(d.getTime()))}catch(e){}return d}
let START=loadStart();
const DAYS = [
 [1,"1.1 Security controls","lesson",["L1"]],
 [2,"1.2 Fundamental concepts","lesson",["L2"]],
 [3,"1.3 Change management","lesson",["L3"]],
 [4,"1.4 Cryptography, part 1","lesson",["L4"]],
 [5,"1.4 Cryptography, part 2 + Domain 1 review","review",["L5"],null,[1]],
 [6,"2.1–2.2 Threat actors & vectors","lesson",["L6"]],
 [7,"2.3 Vulnerability types","lesson",["L7"]],
 [8,"2.4 Malicious activity, part 1","lesson",["L8"]],
 [9,"2.4 Malicious activity, part 2","lesson",["L9"]],
 [10,"2.5 Mitigation + Domain 2 review","review",["L10"],null,[2]],
 [11,"3.1 Architecture models","lesson",["L11"]],
 [12,"3.2 Securing enterprise infrastructure","lesson",["L12"]],
 [13,"3.3–3.4 Data protection & resilience","lesson",["L13"]],
 [14,"Domain 3 review + baseline (30 questions)","mixed",[],"A low score today is normal.",[1,2,3],30],
 [15,"4.1 Securing computing resources","lesson",["L15"]],
 [16,"4.2–4.3 Asset & vulnerability management","lesson",["L16"]],
 [17,"4.4 Alerting and monitoring","lesson",["L17"]],
 [18,"4.5 Enterprise security capabilities","lesson",["L18"]],
 [19,"4.6 Identity and access management","lesson",["L19"]],
 [20,"4.7–4.8 Automation & incident response","lesson",["L20"]],
 [21,"4.9 Data sources + Domain 4 review","review",["L21"],null,[4]],
 [22,"5.1–5.2 Governance & risk, part 1","lesson",["L22"]],
 [23,"5.2–5.3 Risk math & third parties","lesson",["L23"]],
 [24,"5.4–5.5 Compliance, audits & pen tests","lesson",["L24"]],
 [25,"5.6 Security awareness + Domain 5 review","review",["L25"],"All content done!",[5]],
 [26,"Full practice exam #1","exam",[],"90 questions, 90 minutes, timed."],
 [27,"Weak spots: your 2 lowest domains","weak",[]],
 [28,"Performance-based question practice","pbq",[]],
 [29,"Full practice exam #2","exam",[],"90 questions, 90 minutes, timed."],
 [30,"Rest day","rest",[],"Optional: 10 quick questions."],
 [31,"Weak spots + acronyms","weak",[]],
 [32,"Full practice exam #3 (ready check)","exam",[],"Goal: 85% or higher."],
 [33,"Light review","mixed",[],"20 easy-pace questions. Sleep early.",[1,2,3,4,5],20],
 [34,"EXAM DAY","warmup",[],"15-question warm-up. You've got this."]
];
const DOMAINS={1:"General Security Concepts",2:"Threats, Vulnerabilities & Mitigations",3:"Security Architecture",4:"Security Operations",5:"Program Management & Oversight"};
const WEEKS=[
 [1,7,"week 1","domain 1 + start of 2","controls, CIA, crypto, threat actors","img/monitor.png"],
 [8,14,"week 2","domains 2 & 3","attacks, mitigations, architecture","img/keyboard.png"],
 [15,21,"week 3","domain 4","the biggest domain: 28% of the exam","img/device.png"],
 [22,28,"week 4","domain 5 + practice","risk, compliance, first full exam","img/greenmon.png"],
 [29,34,"final","exam stretch","practice exams, rest, exam day","img/terminal.png"]
];
const PICS=["img/monitor.png","img/keyboard.png","img/smallmon.png","img/terminal.png","img/greenmon.png","img/device.png","img/board.png","img/keypad.png"];

function dateOf(n){const d=new Date(START);d.setDate(d.getDate()+n-1);return d}
function fmt(d){return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
function todayNum(){const now=new Date();const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());const n=Math.round((t-START)/86400000)+1;return Math.max(1,Math.min(34,n))}
function lower(s){return s.toLowerCase()}

// ---------- questions ----------
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mk(q,d){return {q:q[0],opts:q[1].map(o=>o[0]),whys:q[1].map(o=>o[1]),exp:q[2],d}}
function fromLesson(id){const L=BANK[id];return L.qs.map(q=>mk(q,L.d))}
function allQ(domains){let out=[];for(const id in BANK){if(!domains||domains.includes(BANK[id].d))out=out.concat(fromLesson(id))}return out}
function pick(arr,n){return shuffle(arr).slice(0,n)}
function weakDomains(){const s=progress.dom||{};const list=[1,2,3,4,5].map(d=>{const x=s[d]||{c:0,t:0};return {d,p:x.t?x.c/x.t:-1}});list.sort((a,b)=>a.p-b.p);return list.slice(0,2).map(x=>x.d)}
function buildQuiz(n){
  const [num,title,type,lessons,,doms,count]=DAYS[n-1];
  let qs=[];
  if(type==="lesson") lessons.forEach(id=>qs=qs.concat(fromLesson(id)));
  else if(type==="review"){lessons.forEach(id=>qs=qs.concat(fromLesson(id)));const own=new Set(qs.map(x=>x.q));qs=qs.concat(pick(allQ(doms).filter(x=>!own.has(x.q)),10))}
  else if(type==="mixed") qs=pick(allQ(doms),count);
  else if(type==="exam") qs=pick(allQ(),90);
  else if(type==="weak") qs=pick(allQ(weakDomains()),25);
  else if(type==="pbq") qs=PBQ.qs.map(q=>mk(q,q[3]));
  else if(type==="rest") qs=pick(allQ(),10);
  else if(type==="warmup") qs=pick(allQ(),15);
  return prep(qs);
}
function prep(qs){return shuffle(qs).map(x=>{const order=shuffle([0,1,2,3]);return {...x,opts:order.map(i=>x.opts[i]),whys:order.map(i=>x.whys[i]),ans:order.indexOf(0)}})}
const POOL=()=>allQ().concat(PBQ.qs.map(q=>mk(q,q[3])));

// ---------- progress ----------
let progress={days:{},dom:{},q:{}};
const LS="secplus701-progress";
function loadLocal(){try{const s=localStorage.getItem(LS);if(s)progress=JSON.parse(s)}catch(e){}}
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(progress))}catch(e){}}
function save(){saveLocal()}
loadLocal();

// ---------- missed questions ----------
// Every answer is remembered by a short code for the question text. Wrong answers go on a list until you get them right.
const MISSED_DAY=[0,"Missed questions","missed"];
function qkey(t){let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)}
function trackQ(q,ok){const Q_=progress.q=progress.q||{};const k=qkey(q.q);const r=Q_[k]||{n:0,w:0,f:ok?1:0,r:1};r.n++;if(ok)r.r=1;else{r.w++;r.r=0}Q_[k]=r}
function missedPool(){const Q_=progress.q||{};return POOL().filter(x=>{const r=Q_[qkey(x.q)];return r&&r.r===0})}
function startMissed(){const pool=missedPool();if(!pool.length)return;
  S={n:0,missed:true,qs:prep(pick(pool,25)),i:0,picks:[],exam:false,end:null,right:0};clearInterval(timerId);renderQ()}
function missedSection(){
  const sec=el("section");sec.id="missed";sec.append(el("h2","big","missed questions"));
  const n=missedPool().length,tracked=Object.keys(progress.q||{}).length;
  const cols=el("div","cols");cols.style.marginTop="18px";
  cols.append(el("div","lead",n?n+" question"+(n===1?"":"s")+" you got wrong and haven't answered right since.":tracked?"No missed questions right now. Nice work.":"Nothing yet. Questions you get wrong show up here."),
    el("div","small","Get one right in this test and it leaves the list. Tracking starts from the first test you finish."),
    n?pill("start missed-question test ↗",null,startMissed):el("div"));
  sec.append(cols);return sec}

// ---------- helpers ----------
const app=document.getElementById("app");
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function img(src,cls){const i=document.createElement("img");i.src=src;i.alt="";if(cls)i.className=cls;return i}
function pill(text,cls,fn){const b=el("button","pill"+(cls?" "+cls:""),text);if(fn)b.onclick=fn;return b}
function setDark(on){document.body.classList.toggle("dark",on)}
function bestTxt(n){const r=progress.days[n];return r?r.best+"%":"—"}
document.getElementById("dayDot").textContent=todayNum();
document.getElementById("homeBtn").onclick=()=>{clearInterval(timerId);S=null;home()};
document.querySelectorAll("[data-go]").forEach(a=>a.onclick=()=>{if(a.dataset.go==="notes"){if(S){clearInterval(timerId);S=null}notesView();return}if(NV){NV=false;home()}if(S){clearInterval(timerId);S=null;home()}const t=document.getElementById(a.dataset.go);if(t)t.scrollIntoView({behavior:"smooth"})});

// ---------- home ----------
function home(){NV=false;setTimeout(()=>window.tutorSync&&tutorSync());
  setDark(false);app.innerHTML="";window.scrollTo(0,0);
  const t=todayNum();const td=DAYS[t-1];

  // hero
  const hero=el("div","hero");
  const lede=el("div","lede");lede.append("In our ",el("span","pill","calendar,")," every day has an exam made for that lesson");
  hero.append(lede,img("img/hero.png","photo"));
  const h1=el("h1");h1.append(el("span",null,"daily"),el("span",null,"exams"));hero.append(h1);
  const c=el("div","center");
  c.append(el("p",null,"Security+ SY0-701. 34 days, 255 questions, 3 timed practice exams. Good luck."));
  const r=el("div","row");
  r.append(pill("today",null,()=>document.getElementById("today").scrollIntoView({behavior:"smooth"})),
           pill("calendar",null,()=>document.getElementById("calendar").scrollIntoView({behavior:"smooth"})),
           pill("practice exams",null,()=>document.getElementById("exams").scrollIntoView({behavior:"smooth"})),
           pill("notes",null,()=>notesView()));
  c.append(r);hero.append(c);app.append(hero);

  // today
  const sec=el("section");sec.id="today";
  const hr=el("div","headrow");const h2=el("h2","big");h2.innerHTML="";h2.append("day "+t+" &",document.createElement("br"),"today's exam");
  hr.append(h2,pill(td[2]==="exam"?"start timed exam ↗":"start exam ↗",null,()=>startQuiz(t)));
  sec.append(hr);
  const br=el("div","bracket");br.style.marginTop="14px";sec.append(br);
  const cols=el("div","cols");
  const lead=el("div","lead");lead.append(el("div",null,fmt(dateOf(t))+" — "+td[1]+"."),el("div",null,td[4]||"Watch the Professor Messer videos for this topic first, then take the exam. Every wrong answer comes with a plain-English explanation."));
  const s1=el("div","small","The routine: 60 minutes of videos, 30 minutes of flashcards and explaining the topic out loud, then 30 minutes on this exam. Do yesterday's flashcards first, for 5–10 minutes.");
  const s2=el("div","small","Your best score today: "+bestTxt(t)+". The goal is 85% or higher. Missed a day? Don't skip ahead. Do the missed day first, then today's at a faster pace.");
  cols.append(lead,s1,s2);sec.append(cols);
  app.append(sec);

  // stats
  const ss=el("section");ss.id="stats";ss.style.marginTop="70px";
  const done=Object.keys(progress.days).length;
  const tot=Object.values(progress.dom||{}).reduce((a,x)=>({c:a.c+x.c,t:a.t+x.t}),{c:0,t:0});
  const wd=tot.t?weakDomains():[];
  const st=el("div","stats");
  [[done+"/34","days completed"],[tot.t?Math.round(tot.c/tot.t*100)+"%":"—","overall accuracy"],[String(34-t),"days left in plan"],[wd.length?"D"+wd[0]:"—",wd.length?"weakest: "+lower(DOMAINS[wd[0]]):"weakest domain"]].forEach(([v,l])=>{const d=el("div");d.append(el("b",null,v),el("span",null,l));st.append(d)});
  ss.append(st);app.append(ss);

  // calendar
  const cal=el("section");cal.id="calendar";
  cal.append(el("h2","big","calendar"));
  const grid=el("div");grid.style.marginTop="18px";
  WEEKS.forEach(([a,b,label,mid,sub,pic])=>{
    const w=el("div","week");
    const p=el("div","pic");p.append(img(pic));
    const first=t>=a&&t<=b?t:a;
    const pl=el("button","pill",label+" ");pl.append(el("span","arrowdot","↗"));pl.style.paddingRight="3px";pl.onclick=()=>startQuiz(first);p.append(pl);
    const m=el("div","mid");m.append(el("b",null,mid),el("small",null,sub+" · "+fmt(dateOf(a))+" – "+fmt(dateOf(b))));
    const l=el("div","dlist");
    for(let n=a;n<=b;n++){const d=DAYS[n-1];const bt=el("button",n===t?"today":"");
      bt.append(el("span","n","day "+n),el("span","t",lower(d[1])),el("span","s",bestTxt(n)),el("span","a","↗"));
      bt.title=fmt(dateOf(n))+" · "+d[1];bt.onclick=()=>startQuiz(n);l.append(bt)}
    w.append(p,m,l);grid.append(w);
  });
  cal.append(grid);app.append(cal);

  // practice exam posters
  const ex=el("section");ex.id="exams";
  const eh=el("div","headrow");eh.append(el("h2","big","practice exams"));ex.append(eh);
  const ps=el("div","posters");
  [[26,"exam\none",PICS[2]],[29,"exam\ntwo",PICS[6]],[32,"exam\nthree",PICS[7]]].forEach(([n,ttl,pic])=>{
    const p=el("button","poster");const h=el("h3");ttl.split("\n").forEach((x,i)=>{if(i)h.append(document.createElement("br"));h.append(x)});
    p.append(h,img(pic));
    const f=el("div","foot");f.append(el("span",null,"day "+n+" · "+fmt(dateOf(n))+" · 90 questions · 90 min · best "+bestTxt(n)),el("span","arrowdot","↗"));
    p.append(f);p.onclick=()=>startQuiz(n);ps.append(p)});
  ex.append(ps);app.append(ex);app.append(missedSection());

  const note=el("div","note");note.append(el("span",null,"Scores and notes save in this browser only."),pill("restart plan from today","out",()=>{if(confirm("Make today Day 1? Your scores and notes are kept.")){START=setStart();document.getElementById("dayDot").textContent=todayNum();home()}}),el("span",null,"Practice questions written to the SY0-701 objectives. Not official CompTIA questions. Not affiliated with CompTIA."));
  app.append(note);
}

// ---------- quiz ----------
let S=null,timerId=null;
function startQuiz(n){
  const qs=buildQuiz(n);
  S={n,qs,i:0,picks:[],exam:DAYS[n-1][2]==="exam",end:null,right:0};
  if(S.exam)S.end=Date.now()+90*60*1000;
  clearInterval(timerId);if(S.exam)timerId=setInterval(tick,1000);
  renderQ();
}
function weekOf(n){return WEEKS.find(w=>n>=w[0]&&n<=w[1])[2]}
function tick(){const t=document.getElementById("timer");if(!S||!S.exam)return;const left=Math.max(0,S.end-Date.now());if(t)t.textContent=Math.floor(left/60000)+":"+String(Math.floor(left/1000)%60).padStart(2,"0");if(left<=0){clearInterval(timerId);finish()}}
function renderQ(){
  setDark(true);setTimeout(()=>window.tutorSync&&tutorSync());app.innerHTML="";window.scrollTo(0,0);
  const q=S.qs[S.i];const d=S.missed?MISSED_DAY:DAYS[S.n-1];
  app.append(el("div","crumbs",(S.missed?"home > missed questions > question "+(S.i+1):"home > calendar > "+weekOf(S.n)+" > day "+S.n+" > question "+(S.i+1))));
  const pr=el("div","prog");const fi=el("i");fi.style.width=(S.i/S.qs.length*100)+"%";pr.append(fi);app.append(pr);
  const g=el("div","quiz");
  // left specs
  const sp=el("div","specs");const ttl=el("span","ttl");ttl.append(el("div",null,lower(d[1])),el("div",null,S.missed?"“missed”":"“day "+S.n+"”"));sp.append(ttl);
  [["Question",(S.i+1)+" of "+S.qs.length],["Domain",q.d?q.d+" · "+DOMAINS[q.d]:"mixed"],["Mode",S.exam?"Timed exam":"Practice"],["Score so far",S.exam?"hidden until end":S.right+" / "+S.i]].forEach(([k,v])=>{const r=el("div");r.append(el("span",null,k),el("span",null,v));sp.append(r)});
  if(S.exam){const tm=el("div","timer");tm.id="timer";sp.append(tm)}
  // center question
  const ctr=el("div");ctr.append(el("div","qtext",q.q));const fb=el("div");fb.id="fb";ctr.append(fb);
  // right options
  const op=el("div","opts");
  const btns=q.opts.map((o,k)=>{const b=el("button");b.append(el("span","k",String.fromCharCode(97+k))),b.append(el("span","tx",o));b.append(el("span",null,"↗"));b.onclick=()=>choose(k,btns);op.append(b);return b});
  g.append(sp,ctr,op);app.append(g);
  const foot=el("div","qfoot");foot.id="qfoot";
  foot.append(el("span","price",(S.i+1)+"/"+S.qs.length),pill("quit","out lg",()=>{clearInterval(timerId);S=null;home()}));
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
  const key=el("div","key");key.append(el("b",null,"Key idea: "),document.createTextNode(q.exp));e.append(key);
  e.append(el("div","tip","Tap any other answer to see why it's right or wrong."));
  fb.append(e);
}
function finish(){
  clearInterval(timerId);setTimeout(()=>window.tutorSync&&tutorSync());
  const total=S.qs.length;let correct=0;const misses=[];
  S.qs.forEach((q,i)=>{const ok=S.picks[i]===q.ans;if(ok)correct++;else misses.push({q,pick:S.picks[i]});
    if(S.picks[i]!=null)trackQ(q,ok);if(q.d&&!S.missed){progress.dom[q.d]=progress.dom[q.d]||{c:0,t:0};progress.dom[q.d].t++;if(ok)progress.dom[q.d].c++}});
  const pct=Math.round(correct/total*100);
  if(!S.missed){const prev=progress.days[S.n];progress.days[S.n]={best:Math.max(pct,prev?prev.best:0),last:pct,att:(prev?prev.att:0)+1}}
  save();
  setDark(false);app.innerHTML="";window.scrollTo(0,0);
  const sc=el("h1","score");sc.append("sco",img(PICS[S.n%PICS.length]),"re");app.append(sc);
  const big=el("h1","score");big.style.marginTop="0";big.textContent=pct+"%";app.append(big);
  const box=el("div","box");
  box.append(el("div",null,(S.missed?"Missed questions. ":"Day "+S.n+" — "+DAYS[S.n-1][1]+". ")+correct+" of "+total+" correct."));
  box.append(el("div",null,pct>=85?"Great work. You're on track.":pct>=70?"Close. Review the misses below, then retake.":(S.missed?"Retake to clear the ones you still miss.":"Rewatch this lesson's videos, then retake.")));
  if(!S.missed&&DAYS[S.n-1][2]!=="lesson"){const by={};S.qs.forEach((q,i)=>{if(!q.d)return;by[q.d]=by[q.d]||{c:0,t:0};by[q.d].t++;if(S.picks[i]===q.ans)by[q.d].c++});
    Object.keys(by).sort().forEach(d=>box.append(el("div",null,"Domain "+d+" · "+DOMAINS[d]+": "+Math.round(by[d].c/by[d].t*100)+"%")))}
  const r=el("div","row");r.style.marginTop="12px";
  const n=S.n,wasMissed=S.missed;r.append(pill("retake",null,()=>wasMissed?startMissed():startQuiz(n)),pill("back to calendar","out",()=>{S=null;home()}));box.append(r);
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
let NV=false,notesTimer=null;const NLS="secplus701-notes";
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

home();

// ---------- AI tutor hookup (see tutor.js) ----------
window.TUTOR={subject:()=>"Security+",system:()=>"You are a friendly CompTIA Security+ (SY0-701) tutor inside a study app. The student is a beginner with no coding background. Answer in plain, simple English. Lead with the direct answer in the first sentence, then explain briefly. Define every technical term in a few words the first time you use it. Use one everyday example or analogy when it helps. Say how it shows up on the Security+ exam if relevant (e.g. which domain, common traps). Keep it short: under 150 words unless asked for more. Plain text only: no markdown, no asterisks, no headings; use short lines or '- ' bullets if needed. Keep every name, number and date exact. If unsure, say so.",chips:["What is hashing?","Symmetric vs asymmetric?","RPO vs RTO?","What's a SIEM?","Explain the CIA triad"],
  inExam:()=>!!(S&&S.exam&&document.getElementById("timer")),
  question:(visible)=>{if(!S||S.exam||!document.getElementById("fb"))return null;const q=S.qs[S.i],L=i=>String.fromCharCode(97+i);
    return "Current quiz question: "+q.q+"\nOptions: "+q.opts.map((o,i)=>L(i)+") "+o).join(" | ")+(visible&&S.picks[S.i]==null?"":"\nCorrect answer: "+L(q.ans))+(S.picks[S.i]!=null?"\nStudent picked: "+L(S.picks[S.i]):"\n(Student hasn't answered yet: don't reveal the answer, give a hint instead.)")}};
