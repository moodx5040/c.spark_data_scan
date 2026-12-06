import ExifReader from "https://cdn.jsdelivr.net/npm/exifreader@4.25.0/+esm";

const $ = (id) => document.getElementById(id);
const state = { files: [], results: [], activeId: null, lang: "ar" };
const translations = {
 ar:{
  local:"معالجة محلية",about:"عن الأداة",eyebrow:"محلل البيانات الوصفية للصور",hero1:"كل ما تخفيه",hero2:"الصورة.",intro:"افحص البيانات الوصفية لصورك، واعرض التفاصيل التقنية والموقع الجغرافي إن كان محفوظًا داخل الملف.",
  addImages:"أضف الصور",dropTitle:"اسحب الصور إلى هنا",dropSub:"أو اضغط لاختيار ملفات من جهازك",browse:"اختيار الصور",dropNote:"يمكنك اختيار عدة صور دفعة واحدة · لا يتم رفع الملفات",
  urlLabel:"أو حلّل صورة من رابط مباشر",analyzeUrl:"جلب الصورة",urlWarning:"تنبيه: فتح رابط خارجي يكشف عنوان IP للجهة المستضيفة. وقد يمنع الموقع قراءة الملف بسبب إعدادات CORS.",
  queue:"قائمة الملفات",emptyQueue:"لم تتم إضافة صور بعد.",clearAll:"مسح الكل",startScan:"ابدأ التحليل",privateTitle:"خصوصيتك أولًا",privateText:"التحليل يتم داخل متصفحك. لا نرسل الصور إلى خادم ولا ننشئ حسابًا أو قاعدة بيانات.",privateStatus:"لا يوجد رفع للملفات",
  formatsTitle:"الصيغ والبيانات",formatsText:"تختلف البيانات المتاحة حسب صيغة الصورة والجهاز والتطبيق الذي أنشأها أو عدّلها.",results:"نتائج التحليل",resultsSub:"اختر ملفًا لمعاينة تفاصيله.",print:"طباعة / PDF",
  selectFile:"اختر صورة من القائمة",selectFileSub:"ستظهر معاينتها وبياناتها الوصفية هنا.",aboutTitle:"أداة واضحة. بلا ادعاءات.",aboutText:"DATA SCAN يعرض البيانات التي يمكن قراءتها من الملف فقط. إذا لم تتضمن الصورة إحداثيات GPS فلن يمكن استنتاج موقع التصوير منها. وقد تُحذف البيانات الوصفية عند مشاركة الصور عبر بعض التطبيقات.",
  footer:"صُممت للتحليل المحلي للصور",unsupported:"تعذرت قراءة بيانات هذه الصورة",noMetadata:"لم يعثر المحرك على بيانات وصفية قابلة للقراءة.",analysisDone:"اكتمل التحليل",added:"تمت إضافة الصور",removed:"تم حذف الملف",cleared:"تم مسح الجلسة",urlBad:"أدخل رابط صورة صحيحًا",urlFail:"تعذّر جلب الصورة. قد يمنع الخادم الوصول عبر CORS.",urlAdded:"تم جلب الصورة",copy:"نسخ",copied:"تم النسخ",noData:"لا توجد بيانات في هذه المجموعة",general:"معلومات الملف",exif:"بيانات EXIF",gps:"الموقع الجغرافي GPS",iptc:"بيانات IPTC",xmp:"بيانات XMP",icc:"ملف الألوان ICC",other:"بيانات أخرى",raw:"عرض البيانات الخام JSON",hideRaw:"إخفاء البيانات الخام",file:"الملف",size:"الحجم",type:"النوع",dimensions:"الأبعاد",lastModified:"آخر تعديل محلي",location:"الإحداثيات",openMap:"فتح على الخريطة",downloaded:"تم تصدير التقرير",noResults:"لا توجد نتائج بعد",select:"تحديد",scanError:"حدث خطأ أثناء تحليل الملف"
 },
 en:{
  local:"LOCAL PROCESSING",about:"About",eyebrow:"IMAGE METADATA ANALYZER",hero1:"Everything inside",hero2:"the image.",intro:"Inspect image metadata and explore technical details and location data when embedded in the file.",
  addImages:"Add images",dropTitle:"Drop images here",dropSub:"or click to choose files from your device",browse:"Choose images",dropNote:"Select multiple images at once · Files are never uploaded",
  urlLabel:"Or inspect an image from a direct URL",analyzeUrl:"Fetch image",urlWarning:"Notice: opening an external URL reveals your IP address to its host. CORS settings may also block metadata reading.",
  queue:"File queue",emptyQueue:"No images added yet.",clearAll:"Clear all",startScan:"Start analysis",privateTitle:"Privacy first",privateText:"Analysis runs in your browser. Images are not sent to a server. No accounts or database.",privateStatus:"No file uploads",
  formatsTitle:"Formats & metadata",formatsText:"Available metadata varies by image format, device, and the app that created or edited it.",results:"Analysis results",resultsSub:"Select a file to inspect its details.",print:"Print / PDF",
  selectFile:"Select an image",selectFileSub:"Its preview and metadata will appear here.",aboutTitle:"A clear tool. No false claims.",aboutText:"DATA SCAN only displays data readable from the file. If an image contains no GPS coordinates, its capture location cannot be inferred. Some apps remove metadata when sharing images.",
  footer:"Built for local image analysis",unsupported:"Could not read metadata from this image",noMetadata:"No readable metadata was found.",analysisDone:"Analysis complete",added:"Images added",removed:"File removed",cleared:"Session cleared",urlBad:"Enter a valid image URL",urlFail:"Could not fetch image. The host may block cross-origin access (CORS).",urlAdded:"Image fetched",copy:"Copy",copied:"Copied",noData:"No data in this group",general:"File information",exif:"EXIF data",gps:"GPS location",iptc:"IPTC data",xmp:"XMP data",icc:"ICC color profile",other:"Other data",raw:"Show raw JSON",hideRaw:"Hide raw JSON",file:"File",size:"Size",type:"Type",dimensions:"Dimensions",lastModified:"Local last modified",location:"Coordinates",openMap:"Open map",downloaded:"Report exported",noResults:"No results yet",select:"Select",scanError:"An error occurred while analyzing the file"
 }
};
const t = key => translations[state.lang][key] || key;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400)}
function uid(){return Math.random().toString(36).slice(2)+Date.now().toString(36)}
function formatSize(n){if(n<1024)return `${n} B`;if(n<1048576)return `${(n/1024).toFixed(1)} KB`;return `${(n/1048576).toFixed(2)} MB`}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function addFiles(fileList, source="local"){
 const incoming=[...fileList].filter(f=>f && (f.type.startsWith("image/") || /\.(heic|heif|tif|tiff|dng|cr2|nef|arw)$/i.test(f.name)));
 if(!incoming.length){toast(state.lang==="ar"?"لم يتم العثور على ملفات صور مدعومة":"No supported image files found");return}
 for(const file of incoming){const id=uid();state.files.push({id,file,source,url:URL.createObjectURL(file),status:"pending"});}
 renderQueue();toast(`${incoming.length} ${t("added")}`);setTimeout(()=>runAnalysis(),120);
}
function removeFile(id){const item=state.files.find(x=>x.id===id);if(item?.url)URL.revokeObjectURL(item.url);state.files=state.files.filter(x=>x.id!==id);state.results=state.results.filter(x=>x.id!==id);if(state.activeId===id)state.activeId=null;renderQueue();renderResults();toast(t("removed"))}
function clearSession(){state.files.forEach(x=>{if(x.url)URL.revokeObjectURL(x.url)});state.files=[];state.results=[];state.activeId=null;$("resultsSection").classList.add("hidden");renderQueue();renderResults();toast(t("cleared"))}
function renderQueue(){
 $("fileCount").textContent=state.files.length;
 $("fileList").classList.toggle("empty-state",!state.files.length);
 $("fileList").innerHTML=state.files.length?state.files.map(x=>`<div class="file-row"><img class="file-thumb" src="${x.url}" alt=""><div class="file-meta"><b>${escapeHtml(x.file.name)}</b><small>${formatSize(x.file.size)} · ${escapeHtml(x.file.type||"unknown")}</small></div><button class="remove-file" data-remove="${x.id}" aria-label="Remove">×</button></div>`).join():t("emptyQueue");
 $("analyzeAll").disabled=!state.files.length;$("clearAll").disabled=!state.files.length;
 document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>removeFile(b.dataset.remove)));
}
function tagValue(v){if(v===undefined||v===null)return "";if(v instanceof Uint8Array)return `[binary data: ${v.length} bytes]`;if(ArrayBuffer.isView(v))return `[binary data: ${v.byteLength} bytes]`;if(Array.isArray(v))return v.map(tagValue).join(", ");if(typeof v==="object"){if("description"in v && v.description!==undefined)return tagValue(v.description);if("value"in v && v.value!==undefined)return tagValue(v.value);try{return JSON.stringify(v)}catch{return String(v)}}return String(v)}
function normalizeTags(tags){
 const out={};
 function walk(obj,prefix=""){
  if(!obj||typeof obj!=="object")return;
  for(const [key,val] of Object.entries(obj)){
   if(["Thumbnail","MakerNote","makerNote"].includes(key))continue;
   const path=prefix?`${prefix}.${key}`:key;
   if(val&&typeof val==="object"&&("value"in val||"description"in val)){
    const value=tagValue(val);if(value!=="")out[path]=value;
   }else if(val&&typeof val==="object"&&!ArrayBuffer.isView(val)){walk(val,path)}
   else {const value=tagValue(val);if(value!=="")out[path]=value}
  }
 }
 walk(tags);return out;
}
function findGps(tags){
 const flat=normalizeTags(tags);
 const pick=(suffix)=>Object.entries(flat).find(([k])=>k.toLowerCase().endsWith(suffix.toLowerCase()))?.[1];
 const lat=pick("GPSLatitude"),lon=pick("GPSLongitude");
 const latRef=pick("GPSLatitudeRef")||"N";
 const lonRef=pick("GPSLongitudeRef")||"E";
 const toDecimal=v=>{if(typeof v==="number")return v;if(Array.isArray(v)&&v.length>=3){const nums=v.map(Number);return nums[0]+nums[1]/60+nums[2]/3600}if(typeof v==="string"){const m=v.match(/(-?[\d.]+).*?([\d.]+).*?([\d.]+)/);if(m)return +m[1]+(+m[2])/60+(+m[3])/3600;const n=parseFloat(v);return Number.isFinite(n)?n:null}return null};
 let a=toDecimal(lat),o=toDecimal(lon);if(a===null||o===null)return null;if(String(latRef).toUpperCase().includes("S"))a=-Math.abs(a);if(String(lonRef).toUpperCase().includes("W"))o=-Math.abs(o);return {latitude:a,longitude:o};
}
function classify(key){
 const leaf=key.split(".").pop();
 if(/^GPS/i.test(leaf))return "gps";
 if(/^IPTC/i.test(key)||["Byline","Caption","Copyright","Keywords","ObjectName","Credit","Source"].includes(leaf))return "iptc";
 if(/^XMP/i.test(key)||/^(Creator|Description|Rating|Label|Subject|Title|DateCreated|Rights|History|MetadataDate)/i.test(leaf))return "xmp";
 if(/^ICC/i.test(key)||/ColorSpace|Profile/i.test(leaf))return "icc";
 if(/^(Image|Thumbnail|File|JFIF|PNG|WebP|Photoshop|Maker)/i.test(leaf))return "other";
 return "exif";
}
function groupName(k){return t(k)}
async function analyze(item){
 try{
  const buffer=await item.file.arrayBuffer();
  const tags=ExifReader.load(buffer,{expanded:false,includeUnknown:true});
  const normalized=normalizeTags(tags);
  const groups={general:{FileName:item.file.name,FileSize:formatSize(item.file.size),MimeType:item.file.type||"Unknown",LastModified:new Date(item.file.lastModified).toISOString()},exif:{},gps:{},iptc:{},xmp:{},icc:{},other:{}};
  for(const [k,v] of Object.entries(normalized)){const g=classify(k);groups[g][k]=v}
  const gps=findGps(tags);
  const width=tags.ImageWidth?.value||tags["Image Width"]?.value||tags.ImageWidth?.description;
  const height=tags.ImageHeight?.value||tags["Image Height"]?.value||tags.ImageHeight?.description;
  const result={id:item.id,name:item.file.name,size:item.file.size,type:item.file.type||"Unknown",width:width||null,height:height||null,groups,gps,raw:normalized,error:null};
  item.status="done";return result;
 }catch(err){item.status="error";return {id:item.id,name:item.file.name,size:item.file.size,type:item.file.type||"Unknown",groups:{},raw:{},gps:null,error:String(err?.message||err)}}
}
async function runAnalysis(){
 $("analyzeAll").disabled=true;$("analyzeAll").textContent=state.lang==="ar"?"جارٍ التحليل…":"Analyzing…";
 const existing=new Set(state.results.map(x=>x.id));
 for(const item of state.files){if(existing.has(item.id))continue;const result=await analyze(item);state.results.push(result);renderResults(); }
 $("analyzeAll").innerHTML=`<span>${t("startScan")}</span><span>↗</span>`;$("analyzeAll").disabled=false;
 $("resultsSection").classList.remove("hidden");if(state.results.length){selectResult(state.results[state.results.length-1].id);$("exportJson").disabled=false;$("exportTxt").disabled=false;$("printReport").disabled=false}
 toast(t("analysisDone"));$("resultsSection").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderResults(){
 const root=$("resultFiles");root.innerHTML=state.results.map(r=>{const item=state.files.find(x=>x.id===r.id);return `<button class="result-file-button ${state.activeId===r.id?"active":""}" data-result="${r.id}"><img src="${item?.url||""}" alt=""><span><b>${escapeHtml(r.name)}</b><small>${formatSize(r.size)} · ${Object.values(r.groups||{}).reduce((n,g)=>n+Object.keys(g||{}).length,0)} TAGS</small></span></button>`}).join("");
 root.querySelectorAll("[data-result]").forEach(b=>b.addEventListener("click",()=>selectResult(b.dataset.result)));
}
function selectResult(id){state.activeId=id;renderResults();const r=state.results.find(x=>x.id===id);if(!r)return;const item=state.files.find(x=>x.id===id);renderDetail(r,item)}
function renderDetail(r,item){
 const panel=$("detailPanel");
 if(r.error){panel.innerHTML=`<div class="no-selection"><h3>${t("unsupported")}</h3><p>${escapeHtml(r.error)}</p></div>`;return}
 const dimensions=r.width&&r.height?`${r.width} × ${r.height}`:"—";
 let html=`<div class="detail-top"><img class="detail-preview" src="${item?.url||""}" alt=""><div><h3 class="detail-name">${escapeHtml(r.name)}</h3><div class="detail-sub">${formatSize(r.size)}<br>${escapeHtml(r.type)}<br>${dimensions}</div><div class="detail-badges"><span>${Object.values(r.groups).reduce((n,g)=>n+Object.keys(g).length,0)} TAGS</span><span>LOCAL FILE</span>${r.gps?'<span>GPS FOUND</span>':""}</div></div></div>`;
 const names=["general","exif","gps","iptc","xmp","icc","other"];
 for(const key of names){const data=r.groups[key]||{};if(!Object.keys(data).length)continue;html+=`<section class="group"><div class="group-head"><h3>${groupName(key)}</h3><small>${Object.keys(data).length} FIELDS</small></div>`;
  for(const [k,v] of Object.entries(data)){html+=`<div class="metadata-row"><div class="metadata-key">${escapeHtml(k)}</div><div class="metadata-value">${escapeHtml(v)}</div><button class="copy-one" data-copy="${encodeURIComponent(String(v))}">${t("copy")}</button></div>`}
  html+="</section>";
 }
 if(r.gps){const lat=r.gps.latitude,lon=r.gps.longitude;html+=`<section class="group"><div class="group-head"><h3>${t("location")}</h3><small>GPS</small></div><div class="metadata-row"><div class="metadata-key">Latitude</div><div class="metadata-value">${lat}</div><button class="copy-one" data-copy="${lat}">${t("copy")}</button></div><div class="metadata-row"><div class="metadata-key">Longitude</div><div class="metadata-value">${lon}</div><button class="copy-one" data-copy="${lon}">${t("copy")}</button></div><p><a class="map-link" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}">${t("openMap")} ↗</a></p></section>`}
 if(!names.some(k=>Object.keys(r.groups[k]||{}).length))html+=`<p class="url-warning">${t("noMetadata")}</p>`;
 html+=`<button id="rawToggle" class="raw-toggle">${t("raw")}</button><pre id="rawJson" class="raw-json hidden">${escapeHtml(JSON.stringify(r.raw,null,2))}</pre>`;
 panel.innerHTML=html;
 panel.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(decodeURIComponent(b.dataset.copy));toast(t("copied"))}catch{toast("Clipboard unavailable")}}));
 $("rawToggle").addEventListener("click",()=>{const pre=$("rawJson");pre.classList.toggle("hidden");$("rawToggle").textContent=pre.classList.contains("hidden")?t("raw"):t("hideRaw")});
}
function exportData(kind){
 const data=state.results.map(r=>({file:r.name,size:formatSize(r.size),type:r.type,dimensions:r.width&&r.height?`${r.width}x${r.height}`:null,gps:r.gps,metadata:r.raw}));
 if(kind==="json")download(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"cspark-data-scan.json");
 else {const text=data.map(x=>`FILE: ${x.file}\nSIZE: ${x.size}\nTYPE: ${x.type}\nDIMENSIONS: ${x.dimensions||"-"}\nGPS: ${x.gps?JSON.stringify(x.gps):"-"}\n\n${Object.entries(x.metadata).map(([k,v])=>`${k}: ${v}`).join("\n")}`).join("\n\n"+"=".repeat(65)+"\n\n");download(new Blob([text],{type:"text/plain;charset=utf-8"}),"cspark-data-scan.txt")}
 toast(t("downloaded"));
}
function download(blob,name){const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function fetchUrlImage(){
 const raw=$("imageUrl").value.trim();if(!raw){toast(t("urlBad"));return}
 let url;try{url=new URL(raw);if(!["http:","https:"].includes(url.protocol))throw 0}catch{toast(t("urlBad"));return}
 const btn=$("loadUrl");btn.disabled=true;btn.textContent=state.lang==="ar"?"جارٍ الجلب…":"Fetching…";
 try{const response=await fetch(url.href,{mode:"cors",credentials:"omit",cache:"no-store"});if(!response.ok)throw new Error("HTTP "+response.status);const blob=await response.blob();if(!blob.type.startsWith("image/")&& !/\.(jpe?g|png|webp|tiff?|heic|heif)(\?|$)/i.test(url.pathname))throw new Error("Not an image");const name=decodeURIComponent(url.pathname.split("/").pop()||"remote-image").slice(0,120);const file=new File([blob],name,{type:blob.type||"application/octet-stream",lastModified:Date.now()});addFiles([file],"remote");$("imageUrl").value="";toast(t("urlAdded"))}catch(e){console.warn(e);toast(t("urlFail"))}finally{btn.disabled=false;btn.textContent=t("analyzeUrl")}
}
function applyLanguage(){
 document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==="ar"?"rtl":"ltr";document.body.dir=document.documentElement.dir;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[state.lang][key])el.textContent=translations[state.lang][key]});
 $("langToggle").textContent=state.lang==="ar"?"EN":"عربي";
 renderQueue();renderResults();if(state.activeId){const r=state.results.find(x=>x.id===state.activeId);if(r)renderDetail(r,state.files.find(x=>x.id===r.id))}
}
$("fileInput").addEventListener("change",e=>{addFiles(e.target.files);e.target.value=""});
const dz=$("dropzone");["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("dragover")}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("dragover")}));dz.addEventListener("drop",e=>addFiles(e.dataTransfer.files));
dz.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("fileInput").click()}});
$("analyzeAll").addEventListener("click",runAnalysis);$("clearAll").addEventListener("click",clearSession);$("loadUrl").addEventListener("click",fetchUrlImage);$("imageUrl").addEventListener("keydown",e=>{if(e.key==="Enter")fetchUrlImage()});
$("exportJson").addEventListener("click",()=>exportData("json"));$("exportTxt").addEventListener("click",()=>exportData("txt"));$("printReport").addEventListener("click",()=>window.print());
$("langToggle").addEventListener("click",()=>{state.lang=state.lang==="ar"?"en":"ar";applyLanguage()});
function wipeOnExit(){state.files.forEach(x=>{if(x.url)URL.revokeObjectURL(x.url)});state.files=[];state.results=[];state.activeId=null}
window.addEventListener("pagehide",wipeOnExit);window.addEventListener("beforeunload",wipeOnExit);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){/* Keep the active session while switching apps; memory is cleared on page exit/reload. */}});
applyLanguage();renderQueue();
