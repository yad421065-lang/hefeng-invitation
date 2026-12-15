const app=document.querySelector('#app');
const STORE='lol-hero-archive-v1';
let answers=Array(QUESTIONS.length).fill(null),step=0,result=null,shared=false,cardURL=null;
let toastTimer;
function toast(s){const el=document.querySelector('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200);}
function save(){try{localStorage.setItem(STORE,JSON.stringify({answers,step}));}catch{}}
function clearSaved(){try{localStorage.removeItem(STORE);}catch{}}
function load(){try{const s=JSON.parse(localStorage.getItem(STORE));if(s&&Array.isArray(s.answers)&&s.answers.length===QUESTIONS.length&&s.answers.every(v=>v===null||(Number.isInteger(v)&&v>=0&&v<4))){answers=s.answers;step=Number.isInteger(s.step)?Math.max(0,Math.min(s.step,QUESTIONS.length-1)):0;}}catch{}}
function scrollTop(){window.scrollTo({top:0,behavior:'instant'});}
function focusHeading(){const h=app.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}}
function card(h){return `<article class="champ-card"><img loading="lazy" src="assets/${h.id}.jpg" alt="${h.name}英雄原画"><div class="champ-caption"><strong>${h.name}</strong><small>${h.tags[0]} · ${h.tags[1]}</small></div></article>`;}
function home(){
 shared=false;result=null;
 const done=answers.filter(x=>x!==null).length;
 app.innerHTML=`<section class="hero fade-in"><div class="hero-art" role="img" aria-label="亚索英雄原画"></div><div class="wrap"><div class="hero-copy"><p class="eyebrow">EVERY PERSONALITY HAS A HERO</p><h1>你是 LOL 的<br>哪个<em>英雄人物</em>？</h1><p class="intro">你以为你了解自己。<br>也许，你心里还住着另一个英雄。</p><div class="meta"><span>18 道情境题</span><span>约 3 分钟</span><span>12 种英雄气质</span></div><div class="action-row"><button class="primary" id="start">${done?'重新开始测试':'开启我的英雄档案'}</button></div>${done?`<p class="resume">已作答 ${done} / ${QUESTIONS.length} 题 · <button id="resume">继续上次答题</button></p>`:''}<p class="subnote">不考游戏知识 · 按第一直觉选择 · 无需填写个人信息</p></div></div></section><section class="wrap roster-section"><div class="section-heading"><div><span class="line"></span><h2>你的另一面，会是谁？</h2></div><p>从日常选择里，找到熟悉的英雄气质</p></div><div class="roster">${HEROES.slice(0,6).map(card).join('')}</div><div id="moreHeroes" class="roster hidden" style="margin-top:12px">${HEROES.slice(6).map(card).join('')}</div><div class="roster-expand"><button class="text-button" id="expand" aria-expanded="false" aria-controls="moreHeroes">看看全部 12 位英雄</button></div><div class="how"><div><h3>选你真正会做的</h3><p>没有标准答案，也不需要懂游戏。用日常里的自己来回答。</p></div><div><h3>解锁你的英雄档案</h3><p>查看性格气质、六维倾向，以及给你的相处建议。</p></div><div><h3>找到你的英雄搭子</h3><p>保存专属结果卡，邀请朋友来看看，你们有什么不同。</p></div></div></section>`;
 document.querySelector('#start').onclick=()=>{answers=Array(QUESTIONS.length).fill(null);step=0;history.replaceState(null,'',location.pathname+location.search);save();quiz();};
 if(done)document.querySelector('#resume').onclick=()=>{const missing=answers.indexOf(null);if(missing===-1)showResult();else{step=missing;quiz();}};
 document.querySelector('#expand').onclick=e=>{const el=document.querySelector('#moreHeroes');el.classList.toggle('hidden');const expanded=!el.classList.contains('hidden');e.target.setAttribute('aria-expanded',expanded);e.target.textContent=expanded?'收起英雄档案':'看看全部 12 位英雄';};
}
function quiz(){
 const q=QUESTIONS[step];
 app.innerHTML=`<section class="quiz-shell fade-in"><div class="quiz-top"><button id="exit">暂存并回首页</button><span>已完成 ${answers.filter(v=>v!==null).length} / ${QUESTIONS.length}</span></div><div class="progress" role="progressbar" aria-label="答题进度" aria-valuenow="${answers.filter(v=>v!==null).length}" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}"><span style="width:${answers.filter(v=>v!==null).length/QUESTIONS.length*100}%"></span></div><p class="q-label">QUESTION ${String(step+1).padStart(2,'0')} / ${QUESTIONS.length}</p><h1 class="question-title" id="questionTitle">${q[0]}</h1><div class="options" role="group" aria-labelledby="questionTitle">${q[1].map((o,i)=>`<button class="option" data-choice="${i}" aria-pressed="${answers[step]===i}"><span class="opt-letter" aria-hidden="true">${'ABCD'[i]}</span><span>${o[0]}</span></button>`).join('')}</div><div class="quiz-actions"><button class="secondary" id="prev" ${step===0?'disabled':''}>上一题</button><button class="primary" id="next" ${answers[step]===null?'disabled':''}>${step===QUESTIONS.length-1?'查看我的英雄':'下一题'}</button></div><p class="quiz-hint">没有“更好”的选项，选更像你的那一个就好。</p></section>`;
 app.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{answers[step]=Number(b.dataset.choice);save();app.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelector('#next').disabled=false;const n=answers.filter(v=>v!==null).length;const p=app.querySelector('[role=progressbar]');p.setAttribute('aria-valuenow',n);p.firstElementChild.style.width=n/QUESTIONS.length*100+'%';app.querySelector('.quiz-top span').textContent=`已完成 ${n} / ${QUESTIONS.length}`;});
 document.querySelector('#prev').onclick=()=>{if(step>0){step--;save();quiz();}};
 document.querySelector('#next').onclick=()=>{if(answers[step]===null)return;if(step===QUESTIONS.length-1){const missing=answers.indexOf(null);if(missing!==-1){step=missing;quiz();toast('还有一道题待完成');return;}showResult();}else{step++;save();quiz();}};
 document.querySelector('#exit').onclick=()=>{save();home();scrollTop();};scrollTop();focusHeading();
}
function showResult(isShared=false){
 result=calculate(answers);shared=isShared;const h=result.hero;const friend=HEROES.find(x=>x.id===h.friend);
 if(!isShared){save();history.replaceState(null,'',location.pathname+location.search+'#r='+answers.join(''));}
 app.innerHTML=`<section class="result-cover fade-in" style="--hero-color:${h.color}"><div class="result-bg" style="background-image:url('assets/${h.id}.jpg')" role="img" aria-label="${h.name}英雄原画"></div><div class="result-intro"><p class="eyebrow">${isShared?'一份分享给你的英雄档案':'你的英雄档案已解锁'}</p><h1>${h.name}</h1><p class="hero-title">${h.title} / ${h.region}</p><p class="kind">${h.kind}</p><div class="tags">${h.tags.map(t=>`<span>${t}</span>`).join('')}</div><p class="result-quote">${h.quote}</p></div></section><section class="result-main">${isShared?'<div class="shared-banner">这是通过链接打开的英雄结果。你也可以做一次测试，找到自己的英雄。</div>':''}<div class="result-actions"><button class="primary" id="saveCard">保存结果卡片</button><button class="secondary" id="share">分享测试链接</button><button class="text-button" id="restart">${isShared?'测测我是哪位英雄':'再测一次'}</button></div><div class="result-grid"><article class="panel"><h2>原来，你是这样的你</h2><p>${h.text}</p><h3>你的闪光点</h3><p>${h.strength}</p><h3>容易忽略的小盲区</h3><p>${h.blind}</p><h3>送给你的相处建议</h3><p>${h.tip}</p></article><article class="panel"><h2>你的六维性格倾向</h2>${AXES.map((a,i)=>`<div class="axis-row"><div class="axis-info"><span>${a}</span><span>${result.traits[i]} / 100</span></div><div class="axis-track" role="meter" aria-label="${a}" aria-valuenow="${result.traits[i]}" aria-valuemin="0" aria-valuemax="100"><div class="axis-fill" style="width:${result.traits[i]}%"></div></div></div>`).join('')}<p class="axis-note">分值是本次答题在各维度上的相对倾向，不是能力分数，也不代表人群排名。每种倾向都有自己的价值。</p></article><article class="panel wide"><h2>你的互补英雄搭子</h2><div class="friend-card"><img src="assets/${friend.id}.jpg" alt="${friend.name}英雄原画"><div><h3>${friend.name} · ${friend.tags[0]} / ${friend.tags[1]}</h3><p>你带来${h.tags[0]}与${h.tags[1]}，这位搭子带来${friend.tags[0]}与${friend.tags[1]}。试着欣赏彼此不一样的节奏，让差异成为协作的灵感。</p><p class="friend-note">趣味性格搭配，不代表游戏阵容、胜率或真实关系预测。</p></div></div></article><article class="panel wide"><h2>你身上也有他们的影子</h2><div class="nearby">${result.ranked.slice(1,3).map(x=>`<span>${x.hero.name} · ${x.hero.tags[0]}</span>`).join('')}</div><p class="friend-note">我们用 18 道题的六维倾向，比较 12 位英雄的创作气质画像。结果会随你的选择变化；你不需要被任何一个标签定义。</p></article></div><p class="report-note">本测试的英雄气质与建议为原创趣味解读，借鉴英雄形象，并非官方设定结论或科学人格诊断。分享结果链接会包含本次答案；如只想分享入口，可复制不含 # 的网址。</p></section>`;
 document.querySelector('#saveCard').onclick=makeCard;
 document.querySelector('#share').onclick=shareResult;
 document.querySelector('#restart').onclick=()=>{answers=Array(QUESTIONS.length).fill(null);step=0;shared=false;result=null;history.replaceState(null,'',location.pathname+location.search);save();quiz();};scrollTop();focusHeading();
}
async function copyText(text){if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(text);return true;}catch{}}const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;top:0;left:-9999px';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();return ok;}
async function shareResult(){
 const url=location.origin+location.pathname+'#r='+answers.join('');
 if(navigator.share){try{await navigator.share({title:`我在 LOL 里是${result.hero.name}，你呢？`,text:'18道日常情境题，找到你的英雄气质。',url});return;}catch(e){if(e.name==='AbortError')return;}}
 if(await copyText(url))toast('已复制结果链接，发给朋友一起测');else{window.prompt('请复制下面的结果链接',url);}
}
function wrapText(ctx,text,x,y,max,line){let row='';for(const ch of text){if(ctx.measureText(row+ch).width>max&&row){ctx.fillText(row,x,y);row=ch;y+=line;}else row+=ch;}if(row)ctx.fillText(row,x,y);return y+line;}
async function makeCard(){
 const btn=document.querySelector('#saveCard');btn.disabled=true;btn.textContent='正在生成卡片…';
 try{
 const h=result.hero;const img=new Image();img.src=`assets/${h.id}.jpg`;await img.decode();
 const c=document.createElement('canvas');c.width=900;c.height=1420;const ctx=c.getContext('2d');
 ctx.fillStyle='#0b121a';ctx.fillRect(0,0,900,1420);
 const sh=690,ratio=Math.max(900/img.width,sh/img.height),dw=img.width*ratio,dh=img.height*ratio;
 ctx.drawImage(img,(900-dw)*.65,0,dw,dh);
 const grad=ctx.createLinearGradient(0,280,0,730);grad.addColorStop(0,'#0b121a00');grad.addColorStop(1,'#0b121a');ctx.fillStyle=grad;ctx.fillRect(0,280,900,450);
 ctx.strokeStyle='#d7b87c77';ctx.lineWidth=2;ctx.strokeRect(28,28,844,1364);
 ctx.fillStyle='#d7b87c';ctx.font='24px sans-serif';ctx.fillText('英雄人格档案 / HERO ARCHIVE',64,80);
 ctx.fillStyle='#e8e9e5';ctx.font='26px sans-serif';ctx.fillText('在 LOL 的世界里，我是',65,680);
 ctx.font='bold 92px serif';ctx.fillStyle=h.color;ctx.fillText(h.name,60,796);
 ctx.font='28px sans-serif';ctx.fillStyle='#d7b87c';ctx.fillText(h.title+' · '+h.region,65,848);
 ctx.font='bold 34px sans-serif';ctx.fillStyle='#f2ede4';wrapText(ctx,h.kind,65,915,770,48);
 ctx.font='26px sans-serif';ctx.fillStyle='#b8c6d3';ctx.fillText(h.tags.map(t=>'#'+t).join('   '),65,978);
 ctx.fillStyle='#e6d6b8';ctx.font='30px serif';wrapText(ctx,h.quote,65,1052,765,50);
 ctx.strokeStyle='#3a4551';ctx.beginPath();ctx.moveTo(65,1162);ctx.lineTo(835,1162);ctx.stroke();
 ctx.fillStyle='#f1f0e9';ctx.font='bold 31px sans-serif';ctx.fillText('你是 LOL 的哪个英雄人物？',65,1222);
 ctx.fillStyle='#b8c6d3';ctx.font='23px sans-serif';ctx.fillText('18 道情境题 · 12 位英雄 · 找到你的另一面',65,1268);
 ctx.fillStyle='#95a3b2';ctx.font='19px sans-serif';ctx.fillText('非官方趣味测试 · 不代表心理测评或游戏实力',65,1323);
 ctx.font='16px sans-serif';ctx.fillText('英雄原画 © Riot Games · 本测试与 Riot Games 无关联或背书',65,1353);
 const blob=await new Promise((resolve,reject)=>c.toBlob(x=>x?resolve(x):reject(Error('图片生成失败')),'image/png'));
 if(cardURL)URL.revokeObjectURL(cardURL);cardURL=URL.createObjectURL(blob);
 document.querySelector('#cardImage').src=cardURL;document.querySelector('#cardDownload').href=cardURL;
 document.querySelector('#cardDownload').download=`LOL英雄人格-${h.name}.png`;
 document.querySelector('#cardDialog').showModal();
 }catch(e){toast('卡片暂未生成，请稍后重试，也可截图保存结果');}
 finally{btn.disabled=false;btn.textContent='保存结果卡片';}
}
document.querySelector('#closeCard').onclick=()=>document.querySelector('#cardDialog').close();
document.querySelector('#cardDialog').addEventListener('click',e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();}});
document.querySelector('.brand').onclick=e=>{e.preventDefault();history.replaceState(null,'',location.pathname+location.search);home();scrollTop();focusHeading();};
function route(){const m=location.hash.match(/^#r=([0-3]{18})$/);if(m){answers=m[1].split('').map(Number);showResult(true);}else{if(location.hash){history.replaceState(null,'',location.pathname+location.search);toast('结果链接不完整，可以重新开始测试');}load();home();}}
window.addEventListener('hashchange',route);route();
