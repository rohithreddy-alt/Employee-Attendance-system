(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const COL={Present:"#1f9d55",Late:"#d98200",Absent:"#d64545",Leave:"#3b82f6"};
const LEAVE_STORAGE_KEY="attendflow-leave-requests";
const ATTENDANCE_STORAGE_KEY="attendflow-attendance-records";
try{const savedAttendance=JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY)||"[]");if(Array.isArray(savedAttendance))savedAttendance.forEach(saved=>{const index=ATTENDANCE_RECORDS.findIndex(record=>record.date===saved.date&&record.id===saved.id);if(index>=0)ATTENDANCE_RECORDS[index]={...ATTENDANCE_RECORDS[index],...saved};else ATTENDANCE_RECORDS.push(saved)})}catch(e){}
const todayAttendance=employee=>ATTENDANCE_RECORDS.find(record=>record.date===TODAY_KEY&&record.id===employee.id);
function saveAttendance(){try{localStorage.setItem(ATTENDANCE_STORAGE_KEY,JSON.stringify(ATTENDANCE_RECORDS.filter(record=>record.date===TODAY_KEY)))}catch(e){}}
const initialLeaves=LEAVES.map((l,i)=>({id:`seed-${i}`,name:l[0],type:l[1],dates:l[2],status:l[3],createdAt:0}));
let sharedLeaves=initialLeaves;
try{const saved=JSON.parse(localStorage.getItem(LEAVE_STORAGE_KEY)||"null");if(Array.isArray(saved))sharedLeaves=[...initialLeaves,...saved.filter(l=>!initialLeaves.some(s=>s.id===l.id))]}catch(e){}
const leaveRows=()=>sharedLeaves.map(l=>[l.name,l.type,l.dates,l.status,l.id]);
const ini=n=>n.split(" ").map(w=>w[0]).join("").slice(0,2);
const hrs=e=>{if(!e.in||!e.out)return"—";const[a,b]=e.in.split(":"),[c,d]=e.out.split(":");return((+c*60+ +d-(+a*60+ +b))/60).toFixed(1)+"h"};
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.remove("hide");setTimeout(()=>t.classList.add("hide"),2200)};
$("#today").textContent=new Date().toLocaleDateString([], {weekday:"long",day:"numeric",month:"long",year:"numeric"});

/* Overview */
function overview(){
  const n=EMPLOYEES.length,c=k=>EMPLOYEES.filter(e=>e.status===k).length;
  const rate=Math.round((c("Present")+c("Late"))/n*100);
  $("#kpis").innerHTML=[["Total employees",n,"+2 this month","up"],["Present today",c("Present"),rate+"% attendance","up"],["Late arrivals",c("Late"),"vs 2 yesterday","down"],["Absent / on leave",c("Absent")+c("Leave"),"1 unplanned","down"]]
    .map(k=>`<div class="card kpi"><span>${k[0]}</span><b>${k[1]}</b><small class="${k[3]}">${k[2]}</small></div>`).join("");
  // line chart
  const w=600,h=200,p=16,max=100,min=40,pts=TREND.map((v,i)=>[p+i*(w-2*p)/(TREND.length-1),h-p-(v-min)/(max-min)*(h-2*p)]);
  const path=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  $("#line").innerHTML=`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3157d5" stop-opacity=".25"/><stop offset="1" stop-color="#3157d5" stop-opacity="0"/></linearGradient></defs>
   <path d="${path} L${w-p} ${h-p} L${p} ${h-p}Z" fill="url(#g)"/><path d="${path}" fill="none" stroke="#3157d5" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`;
  // donut
  let off=0;const r=45,C=2*Math.PI*r;
  $("#donut").innerHTML=Object.keys(COL).map(k=>{const f=c(k)/n,d=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="${COL[k]}" stroke-width="16" stroke-dasharray="${f*C} ${C}" stroke-dashoffset="${-off*C}" transform="rotate(-90 60 60)"/>`;off+=f;return d}).join("")+`<text x="60" y="66" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${rate}%</text>`;
  $("#legend").innerHTML=Object.keys(COL).map(k=>`<li><i class="dot" style="background:${COL[k]}"></i>${k} · <b>${c(k)}</b></li>`).join("");
  // departments
  const ds=[...new Set(EMPLOYEES.map(e=>e.dept))];
  $("#depts").innerHTML=ds.map(d=>{const g=EMPLOYEES.filter(e=>e.dept===d),p=Math.round(g.filter(e=>e.in).length/g.length*100);return`<div class="bar"><span>${d}</span><div class="track"><i style="width:${p}%"></i></div><b>${p}%</b></div>`}).join("");
  $("#feed").innerHTML=FEED.map(f=>`<li><time>${f[0]}</time>${f[1]}</li>`).join("");
  $("#fd").innerHTML+=ds.map(d=>`<option>${d}</option>`).join("");
}

/* Attendance table */
let page=0;const PER=8;
const filtered=()=>{const q=$("#q").value.toLowerCase(),s=$("#fs").value,d=$("#fd").value,date=$("#attendanceDate").value;return ATTENDANCE_RECORDS.filter(e=>(!date||e.date===date)&&(!s||e.status===s)&&(!d||e.dept===d)&&(e.id+e.name+e.dept).toLowerCase().includes(q))};
function table(){
  const list=filtered(),pages=Math.max(1,Math.ceil(list.length/PER));page=Math.min(page,pages-1);
  $("#tb").innerHTML=list.slice(page*PER,page*PER+PER).map(e=>`<tr><td>${new Date(`${e.date}T00:00:00`).toLocaleDateString()}</td><td><div class="who"><span class="av">${ini(e.name)}</span><div><b>${e.name}</b><div class="muted">${e.id}</div></div></div></td><td>${e.dept}</td><td>${e.in||"—"}</td><td>${e.out||"—"}</td><td>${hrs(e)}</td><td>${e.method}</td><td><span class="pill ${e.status}">${e.status}</span></td></tr>`).join("")||`<tr><td colspan="8" class="muted">No matching records</td></tr>`;
  $("#count").textContent=`${list.length} records · page ${page+1} of ${pages}`;
  $("#prev").disabled=page===0;$("#next").disabled=page>=pages-1;
}
["#q","#fs","#fd","#attendanceDate"].forEach(s=>$(s).addEventListener("input",()=>{page=0;table()}));
window.addEventListener("storage",event=>{if(event.key===ATTENDANCE_STORAGE_KEY){try{const saved=JSON.parse(event.newValue||"[]");if(Array.isArray(saved))saved.forEach(record=>{const index=ATTENDANCE_RECORDS.findIndex(item=>item.date===record.date&&item.id===record.id);if(index>=0)ATTENDANCE_RECORDS[index]={...ATTENDANCE_RECORDS[index],...record};else ATTENDANCE_RECORDS.push(record)})}catch(e){}table();overview();renderEmployee()}});
$("#prev").onclick=()=>{page--;table()};$("#next").onclick=()=>{page++;table()};

/* Employees & leaves */
$("#people").innerHTML=EMPLOYEES.map(e=>`<div class="card person"><div class="av">${ini(e.name)}</div><b>${e.name}</b><div class="muted">${e.dept} · ${e.id}</div><div class="muted">${e.email}</div><p><span class="pill ${e.status}">${e.status}</span></p></div>`).join("");
function saveLeaves(){try{localStorage.setItem(LEAVE_STORAGE_KEY,JSON.stringify(sharedLeaves))}catch(e){}}
function syncLeaves({notify=false}={}){
  const before=new Set(sharedLeaves.map(l=>l.id));
  try{const saved=JSON.parse(localStorage.getItem(LEAVE_STORAGE_KEY)||"[]");if(Array.isArray(saved))sharedLeaves=[...initialLeaves,...saved.filter(l=>!initialLeaves.some(s=>s.id===l.id))]}catch(e){}
  leaves();renderEmployee();
  const fresh=sharedLeaves.filter(l=>l.createdAt>0&&!before.has(l.id));
  if(notify&&currentRole==="admin"&&fresh.length){const latest=fresh[fresh.length-1];toast(`New leave request from ${latest.name}`);if(location.hash!=="#leaves"){$("#leaveBadge").textContent=String(sharedLeaves.filter(l=>l.status==="Pending").length);$("#leaveBadge").classList.remove("hide")}}
}
function leaves(){
  const rows=leaveRows();
  $("#lb").innerHTML=rows.map((l,i)=>`<tr><td>${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td><span class="pill ${l[3]}">${l[3]}</span></td><td>${l[3]==="Pending"?`<button class="btn sm" data-a="${i}">Approve</button> <button class="btn sm ghost" data-r="${i}">Reject</button>`:""}</td></tr>`).join("");
  const badge=$("#leaveBadge"),pending=sharedLeaves.filter(l=>l.status==="Pending").length;if(badge){badge.textContent=String(pending);badge.classList.toggle("hide",currentRole!=="admin"||pending===0||location.hash==="#leaves")}
}
$("#lb").addEventListener("click",e=>{const a=e.target.dataset.a,r=e.target.dataset.r,index=a??r;if(index==null)return;const item=sharedLeaves[Number(index)];if(!item)return;item.status=a!=null?"Approved":"Rejected";saveLeaves();syncLeaves();toast(`Leave ${item.status.toLowerCase()}`)});
window.addEventListener("storage",event=>{if(event.key===LEAVE_STORAGE_KEY)syncLeaves({notify:true})});
window.addEventListener("focus",()=>syncLeaves({notify:true}));
if("BroadcastChannel" in window){const leaveChannel=new BroadcastChannel("attendflow-leaves");leaveChannel.onmessage=event=>{if(event.data?.type==="updated")syncLeaves({notify:true})}}

/* Navigation, theme, export */
let currentRole="admin",currentEmployee=null;
function route(){const allowed=currentRole==="employee"?["employeeHome","myLeaves"]:["overview","attendance","employees","leaves"],requested=(location.hash|| (currentRole==="employee"?"#employeeHome":"#overview")).slice(1),v=allowed.includes(requested)?requested:allowed[0];
  $$(".view").forEach(s=>s.classList.toggle("hide",s.id!==v));$$("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+v));
  const active=$("nav a.on");$("#title").textContent=active?(active.querySelector("span")?.textContent||active.textContent):"Overview";$("#sidebar").classList.remove("open");if(v==="leaves")$("#leaveBadge").classList.add("hide")}
addEventListener("hashchange",route);$("#menu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#theme").onclick=()=>{const d=document.documentElement,n=d.dataset.theme==="dark"?"light":"dark";d.dataset.theme=n;try{localStorage.setItem("af-theme",n)}catch(e){}};
try{const t=localStorage.getItem("af-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
$("#export").onclick=()=>{const rows=[["Date","ID","Name","Department","Check-in","Check-out","Method","Status"],...filtered().map(e=>[e.date,e.id,e.name,e.dept,e.in,e.out,e.method,e.status])];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"}));a.download="attendance.csv";a.click();toast("CSV exported")};

function renderEmployee(){
  const e=currentEmployee;if(!e)return;
  const todayRecord=todayAttendance(e);if(todayRecord){e.status=todayRecord.status;e.in=todayRecord.in;e.out=todayRecord.out;e.method=todayRecord.method}
  $("#employeeGreeting").textContent=`Hello, ${e.name.split(" ")[0]}`;
  $("#employeeDepartment").textContent=`${e.dept} · ${e.id} · ${e.email}`;
  $("#employeeAvatar").textContent=ini(e.name);
  const hours=hrs(e);
  $("#employeeKpis").innerHTML=[["Today’s status",e.status], ["Check-in",e.in||"Not recorded"], ["Hours today",hours]].map(k=>`<div class="card kpi"><span>${k[0]}</span><b>${k[1]}</b></div>`).join("");
  $("#checkInButton").disabled=Boolean(todayRecord?.in);
  $("#checkOutButton").disabled=!todayRecord?.in||Boolean(todayRecord?.out);
  $("#punchMessage").textContent=todayRecord?.out?`Attendance complete: ${todayRecord.in}–${todayRecord.out}.`:todayRecord?.in?`Checked in at ${todayRecord.in}. Remember to check out when you finish.`:"Record your attendance for today.";
  const history=ATTENDANCE_RECORDS.filter(record=>record.id===e.id).sort((a,b)=>b.date.localeCompare(a.date));
  $("#myAttendance").innerHTML=history.map(record=>`<tr><td>${new Date(`${record.date}T00:00:00`).toLocaleDateString()}</td><td>${record.in||"—"}</td><td>${record.out||"—"}</td><td>${hrs(record)}</td><td><span class="pill ${record.status}">${record.status}</span></td></tr>`).join("")||`<tr><td colspan="5" class="muted">No attendance records yet.</td></tr>`;
  const requests=sharedLeaves.filter(l=>l.name===e.name);
  $("#myLeaveRows").innerHTML=requests.map(l=>`<tr><td>${l.type}</td><td>${l.dates}</td><td><span class="pill ${l.status}">${l.status}</span></td></tr>`).join("")||`<tr><td colspan="3" class="muted">No leave requests yet.</td></tr>`;
}

function recordPunch(kind){
  if(currentRole!=="employee"||!currentEmployee)return;
  let record=todayAttendance(currentEmployee);
  if(kind==="in"){
    if(record?.in){toast("You have already checked in today");return}
    const now=new Date(),time=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`,status=time>"09:00"?"Late":"Present";
    if(record){record.in=time;record.status=status;record.method="Web"}
    else{record={date:TODAY_KEY,id:currentEmployee.id,name:currentEmployee.name,dept:currentEmployee.dept,in:time,out:"",method:"Web",status};ATTENDANCE_RECORDS.push(record)}
    toast(`Checked in at ${time}`);
  }else{
    if(!record?.in){toast("Check in before checking out");return}
    if(record.out){toast("You have already checked out today");return}
    const now=new Date();record.out=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;toast(`Checked out at ${record.out}`);
  }
  saveAttendance();renderEmployee();table();overview();
}
$("#checkInButton").addEventListener("click",()=>recordPunch("in"));
$("#checkOutButton").addEventListener("click",()=>recordPunch("out"));

function showWorkspace(role,employee){
  currentRole=role;currentEmployee=employee||null;
  $("#authScreen").classList.add("hide");$("#appShell").classList.remove("hide");document.body.classList.remove("auth-mode");
  $("#signedInAs").textContent=role==="admin"?"Admin · HR Ops":`${employee.email} · Employee`;
  $("#mainNav").innerHTML=role==="admin"
    ?`<a href="#overview">Overview</a><a href="#attendance">Attendance</a><a href="#employees">Employees</a><a href="#leaves"><span>Leave requests</span><span class="nav-badge hide" id="leaveBadge"></span></a>`
    :`<a href="#employeeHome">My overview</a><a href="#myLeaves">My leave requests</a>`;
  $("#export").classList.toggle("hide",role!=="admin");
  if(role==="employee")renderEmployee();else leaves();
  const destination=role==="admin"?"#overview":"#employeeHome";
  if(location.hash===destination)route();else location.hash=destination;
}

$("#loginForm").addEventListener("submit",event=>{
  event.preventDefault();
  const email=$("#loginEmail").value.trim().toLowerCase(),password=$("#loginPassword").value;
  if(!password){$("#loginError").textContent="Enter a password to continue.";$("#loginError").classList.remove("hide");return}
  if(email.includes("@admin")){showWorkspace("admin");$("#loginError").classList.add("hide")}
  else if(email.includes("@employee")){const localPart=email.split("@")[0],name=localPart.replace(/[._-]+/g," ").replace(/\b\w/g,c=>c.toUpperCase()),employee=EMPLOYEES.find(e=>e.email.split("@")[0].toLowerCase()===localPart)||{id:"EMP-NEW",name:name||"Employee",dept:"Employee",email,status:"Not recorded",in:"",out:"",method:"—"};showWorkspace("employee",employee);$("#loginError").classList.add("hide")}
  else{$("#loginError").textContent="Use an email containing @admin or @employee.";$("#loginError").classList.remove("hide")}
});
$("#loginEmail").addEventListener("input",()=>$("#loginError").classList.add("hide"));
$("#loginPassword").addEventListener("input",()=>$("#loginError").classList.add("hide"));
$("#logout").onclick=()=>{$("#appShell").classList.add("hide");$("#authScreen").classList.remove("hide");document.body.classList.add("auth-mode");$("#loginForm").reset();$("#loginError").classList.add("hide");history.replaceState(null,"",location.pathname+location.search)};
$("#employeeLeaveForm").addEventListener("submit",event=>{
  event.preventDefault();if(!currentEmployee)return;
  const request={id:`leave-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:currentEmployee.name,email:currentEmployee.email,type:$("#employeeLeaveType").value,dates:$("#employeeLeaveDates").value.trim(),status:"Pending",createdAt:Date.now()};
  sharedLeaves.push(request);saveLeaves();try{const channel=new BroadcastChannel("attendflow-leaves");channel.postMessage({type:"updated"});channel.close()}catch(e){}
  $("#employeeLeaveForm").reset();renderEmployee();toast("Leave request submitted; admin notified");
});

document.body.classList.add("auth-mode");
overview();table();leaves();
})();
