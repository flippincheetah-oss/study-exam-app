// Optional AI tutor. Off until the visitor chooses to connect Claude. Nothing is sent anywhere before that.
(()=>{
const SDK="https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm"; // official Anthropic SDK, loaded only when you connect
const KEY="studyapp-claude-key",MODELKEY="studyapp-claude-model";
const MODELS=[["claude-opus-5-5","Opus 5.5 (smartest)"],["claude-sonnet-5-5","Sonnet 5.5 (lower cost)"],["claude-haiku-5-5","Haiku 5.5 (lowest cost)"]];
const T=()=>window.TUTOR; // set by app.js: {subject(), system(), question(), inExam(), chips[]}
const $=id=>document.getElementById(id);
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function store(kind){try{return window[kind]}catch(e){return null}}
function getKey(){try{return store("sessionStorage").getItem(KEY)||store("localStorage").getItem(KEY)||""}catch(e){return ""}}
function forgetKey(){for(const k of ["sessionStorage","localStorage"])try{store(k).removeItem(KEY)}catch(e){}}
let memKey="",Anthropic=null,history=[],busy=false;
const key=()=>memKey||getKey();
function model(){try{const m=localStorage.getItem(MODELKEY);if(MODELS.some(x=>x[0]===m))return m}catch(e){}return MODELS[0][0]}
async function client(k){if(!Anthropic)Anthropic=(await import(SDK)).default;return new Anthropic({apiKey:k,dangerouslyAllowBrowser:true})}
function explain(e){
  if(!Anthropic)return "Could not load the Claude software. Check your internet connection and try again.";
  if(e instanceof Anthropic.AuthenticationError)return "That API key was not accepted. Check it and paste it again.";
  if(e instanceof Anthropic.PermissionDeniedError)return "That key is not allowed to use this model. Try another model.";
  if(e instanceof Anthropic.NotFoundError)return "Your account can't use this model. Pick another one.";
  if(e instanceof Anthropic.RateLimitError)return "Too many requests. Try again in a minute.";
  if(e instanceof Anthropic.APIConnectionError)return "Could not reach Claude. Check your internet connection.";
  if(e instanceof Anthropic.APIError)return "Claude returned an error"+(e.status?" ("+e.status+")":"")+". Check that your account has API credit, then try again.";
  return "Something went wrong. Try asking again.";
}
function say(cls,text,label){const m=make("div","msg "+cls);if(label)m.append(make("div","lbl",label));const b=make("div",null,text);m.append(b);$("askLog").append(m);m.scrollIntoView({block:"end"});return b}
// visible: the student can read this text, so leave out unanswered answers
function promptFor(text,visible){const q=T().question(visible);return (q?q+"\n\n":"")+"Student's question: "+text}

// Works with any Claude account, no key: opens claude.ai with the question filled in.
function openInClaude(){
  const text=$("askIn").value.trim()||(T().question()?"Explain this question.":"Help me study "+T().subject()+".");
  const full=T().system()+"\n\n"+promptFor(text,true);
  try{navigator.clipboard.writeText(full).catch(()=>{})}catch(e){}
  window.open("https://claude.ai/new?q="+encodeURIComponent(full.slice(0,6000)),"_blank","noopener");
  $("askNote").textContent="Opening Claude in a new tab. If the box there is empty, paste: your question was copied.";
}

function chips(){
  const c=make("div","chips");const list=[...T().chips];if(T().question())list.unshift("Explain this question");
  list.forEach(t=>{const b=make("button",null,t);b.type="button";b.onclick=()=>{if(key())send(t);else{$("askIn").value=t;openInClaude()}};c.append(b)});
  $("askLog").querySelectorAll(".chips").forEach(x=>x.remove());$("askLog").append(c);
}
function draw(){
  const on=!!key();
  $("askSetup").classList.toggle("hidden",on);$("askBar").classList.toggle("hidden",!on);$("askSend").classList.toggle("hidden",!on);
  $("askNote").textContent="";
  if(!$("askLog").querySelector(".msg"))say("ai","Hi! Ask me anything about "+T().subject()+". On a quiz question? Tap 'Explain this question'.","tutor");
  chips();
}
async function connect(e){
  e.preventDefault();const input=$("askKey"),k=input.value.trim(),btn=$("askConnect");
  if(!k){$("askNote").textContent="Paste your API key first.";return}
  btn.disabled=true;$("askNote").textContent="Checking your key…";
  try{const c=await client(k);await c.models.retrieve(model());
    forgetKey();memKey=k;try{store($("askRemember").checked?"localStorage":"sessionStorage").setItem(KEY,k)}catch(x){}
    input.value="";$("askLog").innerHTML="";draw()}
  catch(x){$("askNote").textContent=explain(x)}
  btn.disabled=false;
}
async function send(text){
  text=(text||"").trim();if(!text||busy||!key())return;
  busy=true;$("askSend").disabled=true;$("askLog").querySelectorAll(".chips").forEach(c=>c.remove());
  say("me",text);const out=say("ai","Thinking…","tutor");const user=promptFor(text);
  try{
    const c=await client(key()),m=model();
    const params={model:m,max_tokens:16000,system:T().system(),output_config:{effort:"low"},messages:[...history.slice(-8),{role:"user",content:user}]};
    // If a safety filter declines on Opus or Sonnet, let the API retry on a fallback model.
    const stream=m.startsWith("claude-haiku")?c.messages.stream(params):c.beta.messages.stream({...params,betas:["server-side-fallback-2026-07-01"],fallbacks:"default"});
    let shown="";stream.on("text",d=>{shown+=d;out.textContent=shown});
    const r=await stream.finalMessage();
    if(r.stop_reason==="refusal")out.textContent="Claude declined to answer that one. Try asking another way.";
    else{const answer=r.content.filter(b=>b.type==="text").map(b=>b.text).join("");
      out.textContent=answer||"No answer came back. Try again.";
      if(answer)history.push({role:"user",content:user},{role:"assistant",content:answer});
      if(r.stop_reason==="max_tokens")out.textContent+="\n\n(Answer cut short. Ask me to continue.)"}
  }catch(x){out.textContent=explain(x)}
  busy=false;$("askSend").disabled=false;chips();
}

// ---------- build the panel ----------
const fab=make("button");fab.id="askFab";fab.type="button";fab.setAttribute("aria-label","Ask the AI tutor");
const pic=src=>{const i=make("img");i.src=src;i.alt="";return i};
fab.append(pic("img/macface_sm.png"),make("span",null,"ask me anything ↗"));
const panel=make("div","hidden");panel.id="askPanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","AI tutor");
panel.innerHTML=`
<div class="askHead"><button class="x" id="askClose" type="button" aria-label="Close">✕</button>
<div class="t">a<img src="img/macface.png" alt="">sk</div>
<div class="sub"><span>Optional AI tutor</span><span>powered by Claude ↗</span></div></div>
<div class="askBody">
<form id="askSetup">
<p><b>Have a Claude account?</b> Type a question below and press <b>open in Claude</b>. No setup.</p>
<details><summary>Or chat right here with an API key</summary>
<p>An API key is a password that lets this page use your Claude API account. It is billed by use, separately from a Claude subscription. Get one at console.anthropic.com and set a spending limit.</p>
<p>The key stays in your browser and is sent only to Anthropic. Do not use this on a shared computer.</p>
<input id="askKey" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your API key" aria-label="Claude API key">
<label><input id="askRemember" type="checkbox"> Remember on this device</label>
<button class="pill" id="askConnect" type="submit">connect</button>
</details>
</form>
<div id="askBar" class="hidden"><select id="askModel" aria-label="Model"></select><button class="pill out" id="askOff" type="button">disconnect</button></div>
<div id="askNote" role="status"></div>
<div class="askLog" id="askLog"></div>
</div>
<form class="askForm" id="askForm"><textarea id="askIn" placeholder="Ask a question" rows="1" aria-label="Your question"></textarea><button class="pill" type="submit" id="askSend">ask ↗</button><button class="pill out" type="button" id="askOpen">open in Claude ↗</button></form>`;
document.body.append(fab,panel);
MODELS.forEach(([v,t])=>{const o=make("option",null,t);o.value=v;$("askModel").append(o)});$("askModel").value=model();
$("askModel").onchange=e=>{try{localStorage.setItem(MODELKEY,e.target.value)}catch(x){}};
fab.onclick=()=>{if(panel.classList.toggle("hidden"))return;draw();setTimeout(()=>$("askIn").focus(),50)};
$("askClose").onclick=()=>panel.classList.add("hidden");
$("askSetup").onsubmit=connect;
$("askOff").onclick=()=>{forgetKey();memKey="";history=[];$("askLog").innerHTML="";draw()};
$("askOpen").onclick=openInClaude;
$("askForm").onsubmit=e=>{e.preventDefault();if(!key())return openInClaude();const i=$("askIn"),t=i.value;if(busy)return;i.value="";send(t)};
$("askIn").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("askForm").requestSubmit()}};
// Used by the setup screen to write questions with the visitor's own key.
window.CLAUDE={connected:()=>!!key(),
  openConnect(){panel.classList.remove("hidden");draw();panel.querySelector("details").open=true;$("askKey").focus()},
  async writeJSON(prompt,schema,onProgress){
    let r;
    try{const c=await client(key()),m=model();
      const params={model:m,max_tokens:64000,output_config:{effort:"medium",format:{type:"json_schema",schema}},messages:[{role:"user",content:prompt}]};
      const stream=m.startsWith("claude-haiku")?c.messages.stream(params):c.beta.messages.stream({...params,betas:["server-side-fallback-2026-07-01"],fallbacks:"default"});
      let chars=0;stream.on("text",d=>{chars+=d.length;onProgress(chars)});
      r=await stream.finalMessage()}
    catch(x){throw new Error(explain(x))}
    if(r.stop_reason==="refusal")throw new Error("Claude declined to write questions for that subject. Try describing it another way.");
    if(r.stop_reason==="max_tokens")throw new Error("The reply was cut off. Choose fewer questions and try again.");
    return r.content.filter(b=>b.type==="text").map(b=>b.text).join("");
  }};
// Hidden during timed exams.
window.tutorSync=()=>{const off=T().inExam();fab.classList.toggle("hidden",off);if(off)panel.classList.add("hidden");else if(!panel.classList.contains("hidden"))chips()};
tutorSync();
})();
