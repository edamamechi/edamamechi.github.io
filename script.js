const OWNER="edamamechi",REPO="NOTES",BRANCH="main";
const API_URL=`https://api.github.com/repos/${OWNER}/${REPO}/contents/?ref=${BRANCH}`;
const REPO_URL=`https://github.com/${OWNER}/${REPO}/blob/${BRANCH}/`;

const categories={
 mathematicalAnalysis:{title:"Mathematical Analysis",description:"General analysis and foundational analysis notes.",keywords:["math analysis","mathematical analysis","functional analysis","συναρτησιακη αναλυση","συναρτησιακή ανάλυση"]},
 complexAnalysis:{title:"Complex Analysis",description:"Complex analysis notes and proofs.",keywords:["complex analysis","complex","harmonic conjugate","harmonic_conjugate"]},
 realAnalysis:{title:"Real Analysis",description:"Real analysis notes and proofs.",keywords:["real analysis","continuity","limit","compactness","compact","uniformly convergent","uniform convergence","monotone","thomae","small o","big o","differentiability","partial differentiability","cauchy"]},
 differentialEquations:{title:"Differential Equations",description:"ODE, PDE, and differential-equation material.",keywords:["differential equation","differential equations","ode","pde","deriving ode","sturm","strum","equation"]}
};

function normalize(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function displayName(s){return s.replace(/\.[^/.]+$/,"").replace(/_/g," ").replace(/-/g," ").replace(/\s+/g," ").trim()}
function fileURL(name){return REPO_URL+name.split("/").map(encodeURIComponent).join("/")}
function isPython(f){return f.name.toLowerCase().endsWith(".py")}
function isExam(f){let n=normalize(f.name);return n.includes("θεματα πανελλαδικων")||n.includes("πανελλαδικ")}
function isResearch(f){let n=normalize(f.name);return n.includes("ερευνα")||n.includes("research")}
function isBooks(f){let n=normalize(f.name);return n.includes("recommended")&&n.includes("book")}

function classify(f){
 const n=normalize(f.name);
 if(isExam(f))return"exam";
 if(isResearch(f))return"research";
 if(isBooks(f))return"books";
 if(n.includes("συναρτησιακη αναλυση"))return"mathematicalAnalysis";
 if(categories.complexAnalysis.keywords.some(k=>n.includes(normalize(k))))return"complexAnalysis";
 if(categories.differentialEquations.keywords.some(k=>n.includes(normalize(k))))return"differentialEquations";
 if(categories.realAnalysis.keywords.some(k=>n.includes(normalize(k))))return"realAnalysis";
 if(categories.mathematicalAnalysis.keywords.some(k=>n.includes(normalize(k))))return"mathematicalAnalysis";
 if(n.includes("analysis"))return"mathematicalAnalysis";
 return"other";
}

function escapeHTML(s){const d=document.createElement("div");d.textContent=s;return d.innerHTML}
function card(file,i){
 const a=document.createElement("a");a.className="file-card";a.href=fileURL(file.name);a.target="_blank";a.rel="noopener";
 const ext=file.name.includes(".")?file.name.split(".").pop().toUpperCase():"FILE";
 a.innerHTML=`<span class="file-number">${String(i+1).padStart(2,"0")}</span><span class="file-title">${escapeHTML(displayName(file.name))}</span><span class="file-meta">${ext} ↗</span>`;
 return a;
}
function renderList(container,files){
 if(!container)return;
 container.innerHTML="";
 if(!files.length){container.innerHTML='<div class="empty">No files in this section yet.</div>';return}
 const list=document.createElement("div");list.className="file-list";
 files.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})).forEach((f,i)=>list.appendChild(card(f,i)));
 container.appendChild(list);
}
function renderSubject(container,cat,files){
 const s=document.createElement("section");s.className="subject-section";
 s.innerHTML=`<h2 class="subject-heading">${escapeHTML(cat.title)}</h2><p class="muted" style="margin:10px 0 20px">${escapeHTML(cat.description)}</p>`;
 const list=document.createElement("div");s.appendChild(list);renderList(list,files);container.appendChild(s);
}
async function getFiles(){
 const r=await fetch(API_URL,{headers:{"Accept":"application/vnd.github+json"}});
 if(!r.ok)throw new Error("GitHub API "+r.status);
 return (await r.json()).filter(x=>x.type==="file");
}
async function loadNotes(){
 const container=document.getElementById("notes-container"),status=document.getElementById("notes-status");
 if(!container)return;
 try{
  const files=await getFiles(),groups={mathematicalAnalysis:[],complexAnalysis:[],realAnalysis:[],differentialEquations:[]};
  files.forEach(f=>{if(isPython(f)||isExam(f)||isResearch(f)||isBooks(f))return;const c=classify(f);if(groups[c])groups[c].push(f)});
  Object.entries(groups).forEach(([k,v])=>renderSubject(container,categories[k],v));
  const other=files.filter(f=>!isPython(f)&&!isExam(f)&&!isResearch(f)&&!isBooks(f)&&classify(f)==="other");
  if(other.length)renderSubject(container,{title:"Other Notes",description:"Files not matched by the current title rules."},other);
  status.textContent=`${files.length} files found in the repository.`;
 }catch(e){console.error(e);status.textContent="Could not load the repository. Make sure it is public and the branch is named main."}
}
async function loadResearch(){
 const status=document.getElementById("research-status");if(!status)return;
 try{
  const files=await getFiles();
  renderList(document.getElementById("python-files"),files.filter(isPython));
  renderList(document.getElementById("research-notes"),files.filter(isResearch));
  renderList(document.getElementById("exam-material"),files.filter(isExam));
  status.textContent="Repository loaded automatically.";
 }catch(e){console.error(e);status.textContent="Could not load the repository."}
}
async function loadBooks(){
 const c=document.getElementById("recommended-books");if(!c)return;
 try{renderList(c,(await getFiles()).filter(isBooks))}
 catch(e){console.error(e);c.innerHTML='<div class="empty">Could not load the recommended books file.</div>'}
}
loadNotes();loadResearch();loadBooks();
