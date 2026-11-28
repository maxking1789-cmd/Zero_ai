const ADMIN_EMAIL = "maxking1789@gmail.com";
// ضع بيانات Firebase الخاصة بمشروع Zero AI هنا من إعدادات تطبيق الويب في Firebase.
// لا تستخدم إعدادات مشروع MangaZERO القديم.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA4JdqJCkVnRlWx_ooHCsnoWHHGNv8Skqw",
  authDomain: "zero-ai-daceb.firebaseapp.com",
  projectId: "zero-ai-daceb",
  appId: "1:1005981479906:web:70b558b53755d2e2423fbb"
};
let firebaseAuth = null;
function firebaseConfigured(){
  return FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith("YOUR_") &&
    FIREBASE_CONFIG.authDomain && !FIREBASE_CONFIG.authDomain.startsWith("YOUR_") &&
    FIREBASE_CONFIG.projectId && !FIREBASE_CONFIG.projectId.startsWith("YOUR_") &&
    FIREBASE_CONFIG.appId && !FIREBASE_CONFIG.appId.startsWith("YOUR_");
}
function initFirebaseAuth(){
  if(!firebaseConfigured() || !window.firebase) return;
  try{
    if(!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    firebaseAuth=firebase.auth();
    firebaseAuth.onAuthStateChanged(user=>{
      if(!user) return;
      currentUser={uid:user.uid,email:(user.email||"").toLowerCase(),name:user.displayName||user.email||"مستخدم",provider:"google"};
      store.set("user",currentUser);updateProfile();closeModal("authModal");showToast("تم تسجيل الدخول باستخدام Google");
    });
  }catch(err){console.error("Firebase initialization:",err);}
}
const $ = (id) => document.getElementById(id);
const store = {
  get(key, fallback){ try{return JSON.parse(localStorage.getItem("zero_"+key)) ?? fallback}catch{return fallback} },
  set(key, value){ localStorage.setItem("zero_"+key, JSON.stringify(value)); }
};
let currentUser = store.get("user", null);
let authMode = "login";
let credits = 5;
let dailyStamp = new Date().toLocaleDateString("en-CA");
let saved = store.get("saved", []);
let history = store.get("history", []);
let lastToast;
const demoResults = [
  {title:"Solo Leveling",type:"مانهوا",chapters:"متعدد الفصول",genre:"أكشن · نظام · فانتازيا",desc:"صياد يبدأ من مستوى ضعيف ويحصل على فرصة استثنائية لتطوير قوته عبر نظام غامض.",match:"مطابقة وصفية",emoji:"⚔",poster:""},
  {title:"The Beginning After the End",type:"مانهوا",chapters:"متعدد الفصول",genre:"تناسخ · سحر · مغامرة",desc:"ملك سابق يولد من جديد في عالم يعتمد على السحر، ويحاول بناء حياة مختلفة.",match:"مطابقة وصفية",emoji:"♜",poster:"p2"},
  {title:"Omniscient Reader’s Viewpoint",type:"مانهوا",chapters:"متعدد الفصول",genre:"نظام · بقاء · فانتازيا",desc:"قارئ يجد نفسه داخل عالم روايته المفضلة، ومعرفته بالأحداث تصبح سلاحه.",match:"مطابقة وصفية",emoji:"◈",poster:"p3"},
  {title:"The Great Mage Returns After 4000 Years",type:"مانهوا",chapters:"متعدد الفصول",genre:"سحر · عودة · قتال",desc:"ساحر عظيم يعود بعد زمن طويل في جسد طالب، ويبدأ رحلة استعادة قوته.",match:"مطابقة وصفية",emoji:"✧",poster:"p4"},
  {title:"Doom Breaker",type:"مانهوا",chapters:"متعدد الفصول",genre:"آلهة · عودة بالزمن · أكشن",desc:"محارب يحصل على فرصة ثانية لمواجهة مصير عالمه وتغيير مجرى الأحداث.",match:"مطابقة وصفية",emoji:"☄",poster:"p5"},
  {title:"The Player Who Returned 10,000 Years Later",type:"مانهوا",chapters:"متعدد الفصول",genre:"شياطين · قوة · كوميديا",desc:"شخصية تعود إلى العالم بعد زمن طويل بقوة وخبرة غير عاديتين.",match:"مطابقة وصفية",emoji:"🐉",poster:"p6"}
];
function isAdmin(){return !!currentUser && currentUser.email.toLowerCase()===ADMIN_EMAIL;}
function getCredits(){
  if(isAdmin()) return Infinity;
  const savedDay=store.get("creditDay","");
  if(savedDay!==dailyStamp){store.set("creditDay",dailyStamp);store.set("dailyCredits",5);}
  return store.get("dailyCredits",5)+store.get("bonusCredits",0);
}
function setCredits(total){
  const bonus=store.get("bonusCredits",0);
  const daily=store.get("dailyCredits",5);
  const delta=total-(daily+bonus);
  if(delta<0){
    let remaining=-delta;
    const fromBonus=Math.min(bonus,remaining);
    store.set("bonusCredits",bonus-fromBonus);remaining-=fromBonus;
    if(remaining>0)store.set("dailyCredits",Math.max(0,daily-remaining));
  }else store.set("bonusCredits",bonus+delta);
  updateCredits();
}
function updateCredits(){
  credits=getCredits();
  const admin=isAdmin();
  $("sideCredits").textContent=admin?"∞":credits;
  $("topCreditNumber").textContent=admin?"∞":credits;
  $("creditUnit").textContent=admin?"استخدام غير محدود":"كريدت متاح";
  $("creditBar").style.width=admin?"100%":Math.min(100,credits/10*100)+"%";
}
function showToast(message){
  $("toast").textContent=message;$("toast").classList.add("show");
  clearTimeout(lastToast);lastToast=setTimeout(()=>$("toast").classList.remove("show"),2600);
}
function openModal(id){$(id).classList.add("show")}
function closeModal(id){$(id).classList.remove("show")}
function updateProfile(){
  const logged=!!currentUser;
  $("profileName").textContent=logged?(currentUser.name||currentUser.email.split("@")[0]):"زائر";
  $("profileEmail").textContent=logged?currentUser.email:"سجّل الدخول للبدء";
  $("avatarLetter").textContent=logged?(currentUser.name||currentUser.email)[0].toUpperCase():"ز";
  $("loginTop").textContent=logged?"حسابي":"تسجيل الدخول";
  updateCredits();
}
function closeSidebar(){
  $("sidebar").classList.remove("open");
  $("sidebarOverlay").classList.remove("show");
  $("mobileMenu").setAttribute("aria-expanded","false");
}
function openSidebar(){
  $("sidebar").classList.add("open");
  $("sidebarOverlay").classList.add("show");
  $("mobileMenu").setAttribute("aria-expanded","true");
}
function switchView(view){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  const target=$(view+"View");if(target)target.classList.add("active");
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const labels={discover:"اكتشف عملاً",history:"سجل البحث",favorites:"مكتبتي",results:"نتائج الاكتشاف"};
  $("pageLabel").textContent=labels[view]||"اكتشف عملاً";
  closeSidebar();
  if(view==="history")renderHistory();
  if(view==="favorites")renderFavorites();
}
function requireLogin(){
  if(!currentUser){openModal("authModal");showToast("سجّل الدخول أولاً عشان تبدأ البحث");return false;}
  return true;
}
const ZERO_WORKER="https://zero-ai.maxking1789.workers.dev";
async function doSearch(){
  const prompt=$("promptInput").value.trim();
  if(!prompt){showToast("اكتب وصف العمل اللي بتدور عليه أولاً");$("promptInput").focus();return;}
  if(!requireLogin())return;
  if(!isAdmin()&&getCredits()<1){showToast("رصيدك خلص. تقدر تكسب كريدت إضافي من المكافآت.");openModal("earnModal");return;}
  const btn=$("searchButton");btn.disabled=true;showToast("بدور وبتأكد من أكتر من مصدر...");
  try{
    const r=await fetch(ZERO_WORKER,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:prompt,structured:true})});
    const d=await r.json();
    if(!d.items||!d.items.length){showToast("ملقيتش نتيجة واضحة، جرب وصف تاني.");btn.disabled=false;return;}
    demoResults.length=0;
    d.items.forEach(x=>demoResults.push({title:String(x.title||""),type:x.type==="anime"?"أنمي":x.type==="manga"?"مانجا":"مانهوا",chapters:String(x.chapters||"—"),genre:String(x.genre||""),desc:String(x.desc||""),match:"نتيجة من البحث",emoji:"✦",poster:""}));
    if(!isAdmin())setCredits(getCredits()-1);
    history.unshift({prompt,date:new Date().toLocaleString("ar-EG"),id:Date.now()});
    history=history.slice(0,30);store.set("history",history);
    $("resultQuery").textContent="بحثك: "+prompt;
    $("resultStatus").textContent="نتائج من بحث الويب";
    renderResults();switchView("results");
  }catch(e){showToast("مفيش اتصال، جرب تاني.");}
  btn.disabled=false;
}
function renderResults(){
  $("resultGrid").innerHTML=demoResults.map((r,i)=>`<article class="result-card"><div class="poster ${r.poster}"><span>${r.emoji}</span><small class="poster-label">${r.type}</small></div><div class="result-info"><div class="result-title-row"><h3>${escapeHtml(r.title)}</h3><button class="copy-title" type="button" data-copy-title="${i}" aria-label="نسخ اسم العمل">نسخ</button></div><div class="result-meta"><span>${escapeHtml(r.chapters)}</span><span>${escapeHtml(r.genre)}</span></div><p>${escapeHtml(r.desc)}</p><div class="result-actions"><span class="match">✦ ${r.match}</span><button class="save-button ${saved.includes(r.title)?"saved":""}" data-save="${i}">${saved.includes(r.title)?"♥ محفوظ":"♡ حفظ العمل"}</button></div></div></article>`).join("");
  $("resultGrid").querySelectorAll("[data-copy-title]").forEach(btn=>btn.addEventListener("click",async()=>{
    const title=demoResults[Number(btn.dataset.copyTitle)].title;
    try{
      if(navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(title);
      else {const area=document.createElement("textarea");area.value=title;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();document.execCommand("copy");area.remove();}
      showToast("تم نسخ اسم العمل");
    }catch(err){showToast("تعذر النسخ؛ اضغط مطولًا على الاسم لنسخه");}
  }));
  $("resultGrid").querySelectorAll("[data-save]").forEach(btn=>btn.addEventListener("click",()=>{
    const title=demoResults[Number(btn.dataset.save)].title;
    if(saved.includes(title)){saved=saved.filter(x=>x!==title);showToast("تمت إزالة العمل من مكتبتك");}
    else{saved.push(title);showToast("تم حفظ العمل في مكتبتك");}
    store.set("saved",saved);renderResults();
  }));
}
function renderHistory(){
  $("historyList").innerHTML=history.length?history.map(item=>`<div class="history-item"><span class="history-symbol">⌕</span><div class="history-copy"><b>${escapeHtml(item.prompt)}</b><small>${item.date}</small></div><button data-repeat="${item.id}">إعادة البحث</button></div>`).join(""):'<div class="empty-state">لسه مفيش عمليات بحث. ابدأ أول اكتشاف ليك!</div>';
  $("historyList").querySelectorAll("[data-repeat]").forEach(btn=>btn.addEventListener("click",()=>{const item=history.find(x=>x.id==btn.dataset.repeat);if(item){$("promptInput").value=item.prompt;switchView("discover");}}));
}
function renderFavorites(){
  $("favoritesList").innerHTML=saved.length?saved.map(title=>`<div class="favorite-item"><span class="history-symbol">♡</span><div class="history-copy"><b>${escapeHtml(title)}</b><small>محفوظ في مكتبتك</small></div><button data-remove="${escapeHtml(title)}">إزالة</button></div>`).join(""):'<div class="empty-state">مكتبتك لسه فاضية. احفظ الأعمال اللي تعجبك من نتائج البحث.</div>';
  $("favoritesList").querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>{saved=saved.filter(x=>x!==btn.dataset.remove);store.set("saved",saved);renderFavorites();}));
}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function renderRecent(){
  $("recentList").innerHTML=history.length?history.slice(0,5).map(x=>`<button class="recent-entry" title="${escapeHtml(x.prompt)}">${escapeHtml(x.prompt)}</button>`).join(""):'<p class="empty-small">لا توجد عمليات بحث بعد</p>';
}
function selectAuth(mode){
  authMode=mode;
  document.querySelectorAll("[data-auth]").forEach(b=>b.classList.toggle("selected",b.dataset.auth===mode));
  $("authTitle").textContent=mode==="login"?"سجّل دخولك واكتشف":"أنشئ حسابك وابدأ";
  $("authSubmit").innerHTML=mode==="login"?'دخول إلى حسابي <span>←</span>':'إنشاء الحساب <span>←</span>';
}
const GOOGLE_CLIENT_ID="1005981479906-r5r40cavasfr62kvces5rh8898eks0ua.apps.googleusercontent.com";
function loadGsi(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
$("googleSignIn").addEventListener("click",async()=>{
  if(!firebaseConfigured() || !firebaseAuth){showToast("إعدادات Firebase ناقصة");return;}
  try{
    await loadGsi();
    const client=google.accounts.oauth2.initTokenClient({
      client_id:GOOGLE_CLIENT_ID,
      scope:"openid email profile",
      callback:async(resp)=>{
        if(resp.error||!resp.access_token){$("authMessage").textContent="تم إلغاء تسجيل الدخول أو فشل. حاول مرة تانية.";return;}
        try{
          const cred=firebase.auth.GoogleAuthProvider.credential(null,resp.access_token);
          await firebaseAuth.signInWithCredential(cred);
        }catch(err){console.error(err);$("authMessage").textContent="تعذر الدخول: "+(err.code||"خطأ");}
      }
    });
    client.requestAccessToken();
  }catch(err){console.error(err);$("authMessage").textContent="تعذر تحميل خدمة Google. جرب شبكة تانية.";}
});
$("authForm").addEventListener("submit",e=>{
  e.preventDefault();
  const email=$("authEmail").value.trim().toLowerCase(),password=$("authPassword").value;
  if(!email||password.length<6)return;
  const users=store.get("users",{});
  if(authMode==="register"){
    if(users[email]){$("authMessage").textContent="البريد ده مسجل بالفعل. جرّب تسجيل الدخول.";return;}
    users[email]={password,name:email.split("@")[0]};store.set("users",users);
    store.set("creditDay",dailyStamp);store.set("dailyCredits",5);store.set("bonusCredits",0);
  }else if(!users[email]||users[email].password!==password){
    $("authMessage").textContent="بيانات الدخول غير صحيحة في النسخة التجريبية.";return;
  }
  currentUser={email,name:users[email]?.name||email.split("@")[0]};store.set("user",currentUser);
  closeModal("authModal");updateProfile();showToast("أهلاً بك في Zero AI");$("authMessage").textContent="نسخة تجريبية: تسجيل الدخول محفوظ محليًا على هذا الجهاز فقط.";
});
$("searchButton").addEventListener("click",doSearch);
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();doSearch();}});
document.querySelectorAll(".example-chip").forEach(btn=>btn.addEventListener("click",()=>{$("promptInput").value=btn.textContent; $("promptInput").focus();}));
document.querySelectorAll(".inspiration-card").forEach(btn=>btn.addEventListener("click",()=>{$("promptInput").value=btn.dataset.prompt;$("promptInput").focus();window.scrollTo({top:0,behavior:"smooth"});}));
document.querySelectorAll(".nav-item").forEach(btn=>btn.addEventListener("click",()=>switchView(btn.dataset.view)));
$("newSearch").addEventListener("click",()=>{ $("promptInput").value="";switchView("discover");$("promptInput").focus();});
$("backDiscover").addEventListener("click",()=>switchView("discover"));
$("loginTop").addEventListener("click",()=>{if(currentUser){showToast("أنت مسجل الدخول بالفعل");}else openModal("authModal");});
$("profileButton").addEventListener("click",()=>{if(currentUser){if(confirm("هل تريد تسجيل الخروج؟")){if(firebaseAuth && currentUser.provider==="google"){firebaseAuth.signOut().catch(console.error);}currentUser=null;store.set("user",null);updateProfile();showToast("تم تسجيل الخروج");}}else openModal("authModal");});
$("earnFromSide").addEventListener("click",()=>{if(!requireLogin())return;openModal("earnModal");});
$("topCredits").addEventListener("click",()=>{if(!requireLogin())return;openModal("earnModal");});
$("rewardButton").addEventListener("click",()=>{
  if(!requireLogin())return;
  if(isAdmin()){showToast("حساب المدير لديه كريدت غير محدود");closeModal("earnModal");return;}
  store.set("bonusCredits",store.get("bonusCredits",0)+2);updateCredits();closeModal("earnModal");showToast("تمت إضافة نقطتين تجريبيًا إلى رصيدك");
});
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>closeModal(btn.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(back=>back.addEventListener("click",e=>{if(e.target===back)back.classList.remove("show");}));
document.querySelectorAll("[data-auth]").forEach(btn=>btn.addEventListener("click",()=>selectAuth(btn.dataset.auth)));
updateProfile();renderRecent();

$("mobileMenu").addEventListener("click",()=>{
  if($("sidebar").classList.contains("open")) closeSidebar(); else openSidebar();
});
$("sidebarOverlay").addEventListener("click",closeSidebar);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSidebar();});
initFirebaseAuth();
