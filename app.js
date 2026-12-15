const $=id=>document.getElementById(id);
const STORAGE_KEY="daily-music-archive-v1";
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
let selectedDate=today(),selectedVersion="normal",records=loadRecords();
function loadRecords(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}catch{return {}}}
function saveRecords(){localStorage.setItem(STORAGE_KEY,JSON.stringify(records))}
function key(date,version){return date+"|"+version}
function tracks(){return records[key(selectedDate,selectedVersion)]||[]}
function formatDate(v){const [y,m,d]=v.split("-").map(Number);return new Intl.DateTimeFormat("ko-KR",{year:"numeric",month:"long",day:"numeric",weekday:"long"}).format(new Date(y,m-1,d))}
function render(){
 $("dateLabel").textContent=formatDate(selectedDate);
 document.body.classList.toggle("alternate",selectedVersion==="alternate");
 $("versionEyebrow").textContent=selectedVersion==="normal"?"THE ORDINARY SIDE":"THE OTHER SIDE";
 $("versionTitle").textContent=selectedVersion==="normal"?"익숙한 하루":"조금 다른 하루";
 document.querySelectorAll(".version-tab").forEach(b=>{let on=b.dataset.version===selectedVersion;b.classList.toggle("active",on);b.setAttribute("aria-selected",String(on))});
 const list=tracks();$("trackCount").textContent=String(list.length).padStart(2,"0")+" / 02";$("emptyNote").hidden=list.length>0;$("trackList").replaceChildren();
 list.forEach((t,i)=>{const card=document.createElement("article");card.className="track-card";const n=document.createElement("span");n.className="track-number";n.textContent=String(i+1).padStart(2,"0");const info=document.createElement("div");info.className="track-info";const h=document.createElement("h3");h.textContent=t.title;const a=document.createElement("p");a.textContent=t.artist;info.append(h,a);if(t.note){const note=document.createElement("p");note.className="track-note";note.textContent=t.note;info.append(note)}const audio=document.createElement("audio");audio.controls=true;audio.preload="none";audio.src=t.url;const del=document.createElement("button");del.className="remove-track";del.textContent="×";del.setAttribute("aria-label","기록 삭제");del.onclick=()=>deleteTrack(i);card.append(n,info,audio,del);$("trackList").append(card)});
}
function deleteTrack(i){if(!confirm("이 음악 기록을 삭제할까요?"))return;const k=key(selectedDate,selectedVersion);records[k].splice(i,1);if(!records[k].length)delete records[k];saveRecords();render();renderSaved()}
function renderSaved(){const box=$("savedEntries");box.replaceChildren();tracks().forEach((t,i)=>{const row=document.createElement("div");row.className="saved-row";const name=document.createElement("span");name.textContent=t.title+" — "+t.artist;const del=document.createElement("button");del.textContent="삭제";del.onclick=()=>deleteTrack(i);row.append(name,del);box.append(row)});if(!tracks().length){const p=document.createElement("p");p.textContent="저장된 기록이 없습니다.";box.append(p)}}
$("calendarButton").onclick=()=>{const p=$("datePicker");p.value=selectedDate;if(p.showPicker)p.showPicker();else p.click()};
$("datePicker").onchange=e=>{if(e.target.value){selectedDate=e.target.value;render()}};
document.querySelectorAll(".version-tab").forEach(b=>b.onclick=()=>{selectedVersion=b.dataset.version;render()});
$("adminButton").onclick=()=>{$("entryDate").value=selectedDate;$("entryVersion").value=selectedVersion;renderSaved();$("adminDialog").showModal()};
$("trackForm").onsubmit=e=>{e.preventDefault();const date=$("entryDate").value,version=$("entryVersion").value;const t={title:$("entryTitle").value.trim(),artist:$("entryArtist").value.trim(),url:$("entryUrl").value.trim(),note:$("entryNote").value.trim()};try{const u=new URL(t.url);if(!["http:","https:"].includes(u.protocol))throw Error()}catch{alert("올바른 http 또는 https 음원 주소를 입력해 주세요.");return}const k=key(date,version);records[k]??=[];if(records[k].length>=2){alert("한 날짜의 한 버전에는 최대 2곡까지 등록할 수 있어요.");return}records[k].push(t);saveRecords();selectedDate=date;selectedVersion=version;render();renderSaved();$("trackForm").reset();$("entryDate").value=selectedDate};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden){const now=today();if(selectedDate===today()&&now!==selectedDate){selectedDate=now;render()}}});
render();
