'use strict';
const $ = (selector) => document.querySelector(selector);
const state = { mood: 'calm', flavor: 'all', filter: 'all', query: '', saved: new Set() };
try { const value = JSON.parse(localStorage.getItem('todays-whisky:saved') || '[]'); if(Array.isArray(value)) state.saved = new Set(value.filter(id => WHISKIES.some(w => w.id === id))); } catch { /* Browsing remains available if storage is unavailable. */ }
let toastTimer;
function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2500); }
function bottle(w) { return `<div class="product-art"><span class="category-label">${w.category}</span><div class="bottle ${w.style}" aria-hidden="true"><div class="bottle-label"><b>${w.label}</b><strong>${w.age || '✦'}</strong><small>WHISKY COLLECTION</small></div></div></div>`; }
function saveButton(w) { const saved=state.saved.has(w.id); return `<button class="save ${saved?'active':''}" data-save="${w.id}" aria-label="${w.name} ${saved?'저장 해제':'저장'}" aria-pressed="${saved}">${saved?'♥':'♡'}</button>`; }
function renderCards(){
 const list=WHISKIES.filter(w=>(state.filter==='all'||(state.filter==='saved'?state.saved.has(w.id):w.types.includes(state.filter))) && `${w.name} ${w.en} ${w.tags.join(' ')} ${w.region}`.toLocaleLowerCase().includes(state.query.toLocaleLowerCase().trim()));
 $('#result-count').textContent=`${list.length}개의 위스키`;
 $('#cards').innerHTML=list.length?list.map(w=>`<article class="card"><div style="position:relative">${bottle(w)}${saveButton(w)}</div><div class="card-body"><div class="country">${w.region}</div><h3>${w.name}</h3><div class="english">${w.en}</div><div class="tags">${w.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div><div class="card-bottom"><span>향미를 발견해보세요</span><button class="detail-button" data-detail="${w.id}" aria-label="${w.name} 자세히 보기">자세히 보기 ＋</button></div></div></article>`).join(''):`<div class="empty">${state.filter==='saved'?'아직 저장한 위스키가 없습니다. 카드의 하트를 눌러 나만의 목록을 만들어보세요.':'검색 결과가 없습니다. 다른 이름이나 향으로 찾아보세요.'}</div>`;
 $('#saved-count').textContent=state.saved.size;
}
function toggleSave(id){ if(state.saved.has(id))state.saved.delete(id);else state.saved.add(id); let persisted=true; try{localStorage.setItem('todays-whisky:saved',JSON.stringify([...state.saved]));}catch{persisted=false;} renderCards(); const w=WHISKIES.find(w=>w.id===id); if($('#detail').open)updateDetail(w); toast(persisted?(state.saved.has(id)?'나의 위스키에 저장했습니다.':'저장을 해제했습니다.'):'브라우저 저장 공간에 접근할 수 없어 이번 화면에서만 유지됩니다.'); }
function updateDetail(w){
 $('#detail-content').innerHTML=`<div class="eyebrow">WHISKY NOTE</div>${bottle(w)}<h2>${w.name}</h2><div class="english">${w.en}</div><p>${w.region}</p><p>${w.description}</p><h3>향미 한눈에 보기</h3>${['과일','달콤함','스모키','우디'].map((label,i)=>`<div class="flavor-row"><span>${label}</span><div class="bar" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${w.tones[i]}"><span style="width:${w.tones[i]*20}%"></span></div></div>`).join('')}<p class="muted">향미 강도와 분위기 추천은 서비스 자체 분류이며 개인의 감각과 다를 수 있습니다. 병 그림은 제품 사진이 아닌 설명용 일러스트입니다.</p><p><a href="${w.source}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">제품 정보 출처 확인</a></p><button class="button primary" data-save="${w.id}">${state.saved.has(w.id)?'저장 해제':'나의 위스키에 저장'}</button>`;
}
function recommend(){
 const flavorMatches=WHISKIES.filter(w=>state.flavor==='all'||w.flavor===state.flavor);
 const ranked=flavorMatches.map(w=>({w,score:(w.moods.includes(state.mood)?3:0)+(state.flavor!=='all'?5:0)})).sort((a,b)=>b.score-a.score);
 const w=ranked[0].w;
 const moods={calm:'여유로운 저녁',bright:'기분 좋은 날',social:'함께하는 시간',explore:'새로운 발견'};
 const flavors={fruit:'과일 향',sweet:'달콤한 향',smoke:'스모키한 향',spice:'스파이시한 향'};
 $('#recommendation').innerHTML=`<div class="rec"><div><div class="eyebrow">YOUR DRAM TODAY</div><h3>${w.name}</h3><p>${state.flavor==='all'?moods[state.mood]+'에 어울리는 향미를 살펴보세요.':flavors[state.flavor]+'을 선택하셔서 이 위스키를 골랐습니다.'}</p><p>${w.description}</p><span class="muted">${state.flavor==='all'?'분위기를 참고한 서비스 자체 큐레이션입니다.':'선택한 향을 우선하고, 분위기를 참고한 추천입니다.'}</span></div><button class="button primary" data-detail="${w.id}">추천 위스키 자세히 보기</button></div>${ranked.length>1?`<div class="alternatives"><span class="muted">함께 비교해보세요</span>${ranked.slice(1,4).map(({w})=>`<button class="chip" data-detail="${w.id}">${w.name}</button>`).join('')}</div>`:''}`;
}
function selectGroup(container, key, attribute){ $(container).addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;state[key]=button.dataset[attribute]; $(container).querySelectorAll('button').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});if(key==='filter')renderCards();}); }
selectGroup('#moods','mood','value');selectGroup('#flavors','flavor','value');selectGroup('.filters','filter','filter');
$('#recommend-form').addEventListener('submit',event=>{event.preventDefault();recommend();$('#recommendation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});});
$('#search').addEventListener('input',event=>{state.query=event.target.value;renderCards();});
document.addEventListener('click',event=>{const save=event.target.closest('[data-save]');if(save){toggleSave(save.dataset.save);return;}const detail=event.target.closest('[data-detail]');if(detail){updateDetail(WHISKIES.find(w=>w.id===detail.dataset.detail));$('#detail').showModal();}});
document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});});
$('#saved-nav').addEventListener('click',()=>{state.query='';$('#search').value='';document.querySelector('[data-filter="saved"]').click();$('#discover').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
$('#guide-open').addEventListener('click',()=>$('#guide').showModal());$('#year').textContent=new Date().getFullYear();renderCards();
