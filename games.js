'use strict';
function shuffled(items){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
class WhiskyBracket{
 constructor(items){if(items.length<2||(items.length&(items.length-1)))throw new Error('Bracket size must be a power of two.');this.round=[...items];this.next=[];this.index=0;this.history=[];this.picks=0;}
 get pair(){return this.round.length===1?[]:this.round.slice(this.index,this.index+2);}
 get winner(){return this.round.length===1?this.round[0]:null;}
 choose(side){if(this.winner||![0,1].includes(side))return;this.history.push({round:[...this.round],next:[...this.next],index:this.index,picks:this.picks});this.next.push(this.pair[side]);this.index+=2;this.picks++;if(this.index===this.round.length){this.round=this.next;this.next=[];this.index=0;}}
 undo(){const prior=this.history.pop();if(prior)Object.assign(this,prior);}
}
const WHISKY_TRIVIA=[
 {question:'글렌피딕 12년의 대표적인 과일 향은 무엇일까요?',options:['서양배','코코넛','바나나','블랙베리'],answer:0,note:'브랜드가 소개하는 글렌피딕 12년의 특징적인 향은 신선한 서양배와 은은한 오크입니다.',source:'https://shop.us.glenfiddich.com/products/glenfiddich-12-year-old'},
 {question:'메이커스 마크는 어떤 종류의 위스키일까요?',options:['아이리시','버번','라이','싱글몰트 스카치'],answer:1,note:'메이커스 마크는 미국 켄터키의 버번 위스키입니다. 달콤한 바닐라와 오크 풍미를 비교해보세요.',source:'https://www.makersmark.com/bourbons/makers-mark'},
 {question:'라프로익 10년을 설명하는 향에 가장 가까운 것은?',options:['커피와 우유','장미와 리치','피트 스모크와 바다','멜론과 복숭아'],answer:2,note:'라프로익은 강한 피트 스모크와 짭조름한 해조류의 인상, 뒤따르는 달콤함을 소개합니다.',source:'https://www.laphroaig.com/whiskies/10-year-old'},
 {question:'와일드 터키 101의 숫자 101은 무엇을 뜻할까요?',options:['숙성 101년','101개 오크통','병의 용량','미국식 도수 표기인 프루프'],answer:3,note:'101은 숙성연수가 아니라 프루프입니다. 이 제품의 미국식 101 proof는 알코올 도수 50.5%에 해당합니다.',source:'https://www.wildturkeybourbon.com/products/wild-turkey-101/'},
 {question:'싱글몰트 스카치의 ‘싱글’이 가리키는 것은?',options:['하나의 증류소','하나의 오크통','한 종류의 향','한 해에 만든 원액'],answer:0,note:'싱글몰트 스카치는 한 증류소에서 만든 몰트 위스키입니다. 싱글 캐스크(하나의 통)와는 다른 의미입니다.',source:'https://www.scotch-whisky.org.uk/discover-scotch/faqs/'},
 {question:'스카치 병의 ‘12년’은 어떤 기준일까요?',options:['원액의 평균 나이','가장 어린 원액의 숙성연수','가장 오래된 원액의 숙성연수','병에 담은 뒤 보관 기간'],answer:1,note:'스카치의 숙성연수 표기는 병에 들어간 원액 중 가장 어린 원액을 기준으로 합니다. 평균 나이를 뜻하지 않습니다.',source:'https://www.scotch-whisky.org.uk/discover-scotch/faqs/'},
 {question:'불렛 95 라이를 찾을 때 사용할 필터는?',options:['아이리시','일본 위스키','라이','싱글몰트'],answer:2,note:'불렛 95 라이는 미국의 스트레이트 라이 위스키입니다. 메이플과 오크의 달콤함에 스파이시한 여운이 이어집니다.',source:'https://www.bulleit.com/whiskeys/bulleit-rye-whiskey'}
];
if(typeof module!=='undefined')module.exports={WhiskyBracket,WHISKY_TRIVIA,shuffled};
if(typeof document!=='undefined'){
 const arena=document.querySelector('#tournament-content');let bracket=null,blind=false,participants=8;
 function focusTitle(root){root.querySelector('h3')?.focus({preventScroll:true});}
 function startBracket(){bracket=new WhiskyBracket(shuffled(WHISKIES).slice(0,participants));renderBracket();focusTitle(arena);}
 function renderBracket(){
  if(!bracket){arena.innerHTML='<div class="game-intro"><span class="game-emblem" aria-hidden="true">♜</span><h3 tabindex="-1">마지막까지 남을 나의 한 병은?</h3><p>향과 설명을 비교하고, 더 끌리는 쪽을 골라주세요.<br>실제 시음 없이 즐기는 취향 선택 게임입니다.</p><label class="bracket-size">참가 후보 <select id="bracket-size"><option value="8">8강 · 7번 선택</option><option value="16">16강 · 15번 선택</option></select></label><label class="blind-choice"><input type="checkbox" id="blind-mode"> 이름을 가리고 향으로만 선택하기</label><button class="button primary" id="tournament-start" type="button">취향 월드컵 시작</button></div>';return;}
  if(bracket.winner){const w=bracket.winner;arena.innerHTML=`<div class="champion"><span class="game-emblem" aria-hidden="true">♜</span><div class="eyebrow">YOUR WHISKY CHAMPION</div><h3 tabindex="-1">${w.name}</h3><p>${w.tags.join(' · ')}</p><p class="muted">${participants}개의 후보, ${bracket.picks}번의 선택으로 찾은 오늘의 우승 위스키.</p><button class="button primary" data-detail="${w.id}" type="button">우승 위스키 자세히 보기</button><div class="game-actions"><button class="chip" id="tournament-undo" type="button">결승 다시 고르기</button><button class="chip" id="tournament-reset" type="button">새 월드컵</button></div></div>`;return;}
  const stage=bracket.round.length===2?'결승':`${bracket.round.length}강`;
  arena.innerHTML=`<div class="match-heading"><h3 tabindex="-1">${stage} · ${bracket.index/2+1}번째 대결</h3><span>${bracket.picks} / ${participants-1} 선택</span></div><p class="game-hint">${blind?'이름을 가렸습니다. 향과 분위기만 보고 골라보세요.':'더 궁금한 위스키를 골라주세요. 정답은 없습니다.'}</p><div class="match-cards">${bracket.pair.map((w,i)=>`<button class="contender" data-contender="${i}" type="button"><span class="contender-letter">${i===0?'A':'B'}</span><span class="contender-category">${blind?'어떤 향에 끌리세요?':w.category}</span><strong>${blind?(i===0?'첫 번째 후보':'두 번째 후보'):w.name}</strong><span class="contender-tags">${w.tags.join(' · ')}</span><span class="contender-description">${blind?`${w.tags[0]}와 ${w.tags[1]}의 인상을 가진 후보입니다.`:w.description}</span><span class="contender-cta">이 위스키 선택</span></button>`).join('')}</div><div class="game-actions"><button class="chip" id="tournament-undo" type="button" ${bracket.history.length?'':'disabled'}>이전 대결로</button><button class="text-button" id="tournament-reset" type="button">설정으로 돌아가기</button></div>`;
 }
 arena.addEventListener('click',event=>{
  const candidate=event.target.closest('[data-contender]');if(candidate&&bracket){bracket.choose(Number(candidate.dataset.contender));renderBracket();focusTitle(arena);return;}
  if(event.target.closest('#tournament-start')){participants=Number(document.querySelector('#bracket-size').value);blind=document.querySelector('#blind-mode').checked;startBracket();}
  if(event.target.closest('#tournament-undo')){bracket.undo();renderBracket();focusTitle(arena);}
  if(event.target.closest('#tournament-reset')){bracket=null;renderBracket();focusTitle(arena);}
 });
 const triviaRoot=document.querySelector('#trivia-content');let trivia=null;
 function renderTrivia(){
  if(!trivia){triviaRoot.innerHTML='<div class="game-intro"><span class="game-emblem" aria-hidden="true">?</span><h3 tabindex="-1">위스키 탐정이 되어보세요</h3><p>제품 이름부터 라벨 속 숫자까지.<br>5문제를 풀고 해설로 새로운 사실을 알아보세요.</p><span class="quiz-preview-note">매번 7문제 중 5문제를 섞어서 출제합니다.</span><button class="button primary" id="trivia-start" type="button">상식 퀴즈 시작</button></div>';return;}
  if(trivia.index===trivia.questions.length){const title=trivia.score===5?'위스키 명탐정':trivia.score>=3?'향미 탐정':'호기심 탐험가';triviaRoot.innerHTML=`<div class="trivia-finish"><span class="game-emblem" aria-hidden="true">✦</span><div class="eyebrow">WHISKY KNOWLEDGE CARD</div><h3 tabindex="-1">${title}</h3><div class="trivia-score">${trivia.score}<small> / 5</small></div><p>알게 된 만큼 다음 발견이 더 재미있어집니다.</p><details><summary>이번 문제 해설 다시 보기</summary>${trivia.questions.map((q,i)=>`<div class="trivia-review"><strong>${i+1}. ${q.question}</strong><p>${trivia.answers[i]===q.answer?'정답':'다음에 기억해보세요'} · ${q.options[q.answer]}</p><p>${q.note}</p><a href="${q.source}" target="_blank" rel="noopener noreferrer">출처 확인</a></div>`).join('')}</details><button class="button primary" id="trivia-start" type="button">다른 문제로 다시 도전</button></div>`;return;}
  const q=trivia.questions[trivia.index],answered=trivia.answers[trivia.index]!==undefined,correct=trivia.answers[trivia.index]===q.answer;
  triviaRoot.innerHTML=`<div class="match-heading"><span>위스키 상식 ${trivia.index+1} / 5</span><span>${trivia.score}개 정답</span></div><h3 class="trivia-question" tabindex="-1">${q.question}</h3><div class="trivia-options">${q.options.map((o,i)=>`<button type="button" class="trivia-option ${answered?(i===q.answer?'correct':i===trivia.answers[trivia.index]?'incorrect':''):''}" data-trivia="${i}" ${answered?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${o}${answered&&i===q.answer?' · 정답':''}</button>`).join('')}</div>${answered?`<div class="trivia-explanation" role="status"><strong>${correct?'정답입니다!':'새로운 사실을 발견했어요.'}</strong><p>${q.note}</p><a href="${q.source}" target="_blank" rel="noopener noreferrer">출처 확인</a></div><button type="button" class="button primary" id="trivia-next">${trivia.index===4?'결과 보기':'다음 문제'}</button>`:'<p class="game-hint">답을 고르면 정답과 해설이 나타납니다.</p>'}`;
 }
 triviaRoot.addEventListener('click',event=>{
  if(event.target.closest('#trivia-start')){trivia={questions:shuffled(WHISKY_TRIVIA).slice(0,5),index:0,score:0,answers:[]};renderTrivia();focusTitle(triviaRoot);return;}
  const answer=event.target.closest('[data-trivia]');if(answer&&trivia&&trivia.answers[trivia.index]===undefined){const selected=Number(answer.dataset.trivia);trivia.answers[trivia.index]=selected;if(selected===trivia.questions[trivia.index].answer)trivia.score++;renderTrivia();return;}
  if(event.target.closest('#trivia-next')&&trivia.answers[trivia.index]!==undefined){trivia.index++;renderTrivia();focusTitle(triviaRoot);}
 });
 renderBracket();renderTrivia();
}
