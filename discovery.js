'use strict';
// This is an editorial, entertainment-only flavor quiz. No personality or medical assessment.
const QUIZ_QUESTIONS = [
 {title:'오늘 머물고 싶은 풍경은?',hint:'상상 속 한 장면을 골라보세요.',options:[
  {icon:'☀',label:'햇살 드는 과수원',sub:'잘 익은 과일과 가벼운 바람',weights:{fruit:3}},
  {icon:'♨',label:'장작 타는 오두막',sub:'나무와 연기가 만드는 깊은 분위기',weights:{smoke:3,sweet:1}},
  {icon:'♧',label:'비 온 뒤의 숲',sub:'초록 잎과 상쾌한 공기',weights:{fruit:2,smoke:1}},
  {icon:'✧',label:'불빛 가득한 도시',sub:'익숙한 길에서 발견하는 새로움',weights:{spice:3}}
 ]},
 {title:'테이블에 놓고 싶은 것은?',hint:'실제 음식 궁합 대신, 끌리는 향의 단서로 사용해요.',options:[
  {icon:'◒',label:'싱그러운 과일',sub:'사과, 배, 오렌지의 산뜻함',weights:{fruit:3}},
  {icon:'◇',label:'바닐라 디저트',sub:'달콤하고 부드러운 여운',weights:{sweet:3}},
  {icon:'▦',label:'다크 초콜릿',sub:'짙은 향과 차분한 무게감',weights:{sweet:2,smoke:1}},
  {icon:'✺',label:'스파이스 견과류',sub:'고소함 뒤에 오는 알싸한 인상',weights:{spice:3}}
 ]},
 {title:'어떤 발견을 하고 싶으세요?',hint:'오늘의 호기심에 가까운 쪽을 골라주세요.',options:[
  {icon:'♡',label:'편안하고 친숙한 향',sub:'과일과 달콤함을 중심으로',weights:{fruit:1,sweet:2}},
  {icon:'☾',label:'천천히 살펴볼 향',sub:'싱글몰트의 차이를 비교하기',weights:{},type:'single'},
  {icon:'✦',label:'처음 보는 스타일',sub:'라이와 일본 위스키도 궁금해요',weights:{spice:1},type:'discovery'},
  {icon:'≋',label:'반전이 있는 향',sub:'스모크와 스파이스의 개성',weights:{smoke:2,spice:2}}
 ]}
];
const QUIZ_CHARACTERS={
 fruit:{name:'과수원의 산책가',symbol:'☀',color:'fruit',text:'산뜻한 과일과 초록의 인상에 끌리는 오늘. 밝은 과일 향을 가진 위스키부터 살펴보세요.'},
 sweet:{name:'호박빛 수집가',symbol:'◇',color:'sweet',text:'달콤하고 둥근 여운에 끌리는 오늘. 바닐라와 꿀, 토피 계열의 향을 비교해보세요.'},
 smoke:{name:'해안의 탐험가',symbol:'≋',color:'smoke',text:'짙은 연기와 나무의 개성에 끌리는 오늘. 스모키한 향의 다양한 표정을 찾아보세요.'},
 spice:{name:'도시의 모험가',symbol:'✧',color:'spice',text:'익숙함 속 새로운 자극이 궁금한 오늘. 알싸한 스파이스와 오크의 향을 탐색해보세요.'}
};
function quizOutcome(answers,catalog){
 const scores={fruit:0,sweet:0,smoke:0,spice:0};
 answers.forEach((answer,i)=>{const option=QUIZ_QUESTIONS[i].options[answer];Object.entries(option.weights).forEach(([key,value])=>scores[key]+=value);});
 const dominant=Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0];
 const preference=QUIZ_QUESTIONS[2].options[answers[2]].type;
 const ranked=catalog.map((w,index)=>({w,score:scores[w.flavor]+(preference==='single'&&w.types.includes('single')?2:0)+(preference==='discovery'&&(w.types.includes('japanese')||w.types.includes('rye'))?2:0),index})).sort((a,b)=>b.score-a.score||a.index-b.index);
 // Recommend from the highest matching tier; daily deterministic rotation makes ties varied.
 const best=ranked.filter(row=>row.score===ranked[0].score);
 const key=answers.reduce((n,a)=>n*5+a+1,0)+Number(new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}).replaceAll('-',''));
 const primary=best[key%best.length].w;
 return {dominant,primary,alternatives:ranked.filter(row=>row.w.id!==primary.id).slice(0,2).map(row=>row.w),scores};
}
if(typeof module!=='undefined')module.exports={QUIZ_QUESTIONS,QUIZ_CHARACTERS,quizOutcome};
if(typeof document!=='undefined'){
 const quiz={step:0,answers:[],result:null};
 const content=document.querySelector('#quiz-content');
 function renderQuiz(focus=false){
  document.querySelector('#quiz-step').textContent=quiz.step<3?`취향 여정 ${quiz.step+1} / 3`:'오늘의 취향 카드';
  document.querySelector('#quiz-progress-fill').style.width=`${Math.min(quiz.step+1,3)/3*100}%`;
  if(quiz.step<3){const q=QUIZ_QUESTIONS[quiz.step];content.innerHTML=`<h3 tabindex="-1">${q.title}</h3><p class="quiz-hint">${q.hint}</p><div class="quiz-options">${q.options.map((o,i)=>`<button class="quiz-option ${quiz.answers[quiz.step]===i?'selected':''}" type="button" data-answer="${i}"><span class="option-icon" aria-hidden="true">${o.icon}</span><span><strong>${o.label}</strong><small>${o.sub}</small></span></button>`).join('')}</div>${quiz.step>0?'<button type="button" class="text-button" id="quiz-back">이전 선택으로</button>':''}`;
  }else{
   quiz.result=quizOutcome(quiz.answers,WHISKIES);const r=quiz.result,c=QUIZ_CHARACTERS[r.dominant];
   content.innerHTML=`<div class="character-card ${c.color}"><span class="character-symbol" aria-hidden="true">${c.symbol}</span><div class="eyebrow">YOUR WHISKY CHARACTER</div><h3 tabindex="-1">${c.name}</h3><p>${c.text}</p><div class="answer-trail">${quiz.answers.map((a,i)=>QUIZ_QUESTIONS[i].options[a].label).join(' · ')}</div><div class="character-match"><span class="muted">이런 위스키는 어떠세요?</span><h4>${r.primary.name}</h4><p>${r.primary.tags.join(' · ')}</p><button class="button primary" type="button" data-detail="${r.primary.id}">위스키 자세히 보기</button></div><div class="character-actions"><button type="button" class="chip" id="quiz-copy">취향 카드 복사</button><button type="button" class="chip" id="quiz-again">다시 해보기</button></div><p class="quiz-footnote">선택한 이미지와 향을 연결한 취향 놀이입니다. 성격 검사나 실제 맛의 보장은 아닙니다.</p></div>`;
  }
  if(focus)content.querySelector('h3').focus({preventScroll:true});
 }
 function resetQuiz(){quiz.step=0;quiz.answers=[];quiz.result=null;renderQuiz(true);}
 document.querySelector('#quiz-reset').addEventListener('click',resetQuiz);
 content.addEventListener('click',async event=>{
  const answer=event.target.closest('[data-answer]');
  if(answer){quiz.answers[quiz.step]=Number(answer.dataset.answer);quiz.step++;renderQuiz(true);return;}
  if(event.target.closest('#quiz-back')){quiz.step--;renderQuiz(true);return;}
  if(event.target.closest('#quiz-again')){resetQuiz();return;}
  if(event.target.closest('#quiz-copy')){
   const r=quiz.result;const summary=`오늘의 나의 위스키 · ${QUIZ_CHARACTERS[r.dominant].name}\n나의 선택: ${quiz.answers.map((a,i)=>QUIZ_QUESTIONS[i].options[a].label).join(' / ')}\n추천 위스키: ${r.primary.name}\nhttps://suimsoft-lab.github.io/todays-whisky/#play`;
   try{await navigator.clipboard.writeText(summary);toast('취향 카드를 복사했습니다.');}catch{toast('복사를 사용할 수 없습니다. 결과 화면을 참고해주세요.');}
  }
 });
 let randomBag=[],lastRandomId=null;
 document.querySelector('#random-pick').addEventListener('click',()=>{
  if(!randomBag.length){randomBag=[...WHISKIES];for(let i=randomBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[randomBag[i],randomBag[j]]=[randomBag[j],randomBag[i]];}if(randomBag.length>1&&randomBag.at(-1).id===lastRandomId)[randomBag[0],randomBag[randomBag.length-1]]=[randomBag.at(-1),randomBag[0]];}
  const w=randomBag.pop();lastRandomId=w.id;
  document.querySelector('#random-result').innerHTML=`<div class="random-reveal"><span class="eyebrow">TODAY'S SURPRISE</span><h4>${w.name}</h4><p>${w.tags.join(' · ')}</p><button type="button" class="text-button" data-detail="${w.id}">어떤 위스키인가요? ＋</button></div>`;
  document.querySelector('#random-pick').textContent='다른 한 병 발견하기';
 });
 renderQuiz();
}
