import {subjectPool,subjectTopics,mixedSubjectBatch} from './subject-study.mjs?v=15';
import{PERIODS,nextBatch,periodQuestions,SUBJECTS,STORAGE_KEY,available,subjectQuestions,todayQuestions,latest,reviewQuestions,validateHistory,localDay}from'./engine.mjs?v=11';
const $=s=>document.querySelector(s), root=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={home:'⌂',subjects:'▦',review:'↻',trends:'▤'};
let paperNotes={},excludedPapers=[],papers=[],questions=[],analysis=[],frequency=[],changes={},history=[],storageOK=true,view='home',session=null,selected=null,confirmed=false,textLarge=false;
try{const raw=localStorage.getItem(STORAGE_KEY);history=validateHistory(raw?JSON.parse(raw):[]);}catch{storageOK=false;}
try{textLarge=localStorage.getItem('karada-text-large')==='true';}catch{}
document.documentElement.style.fontSize=textLarge?'32px':'16px';
const store=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(history));}catch{storageOK=false;}};
const count=()=>available(questions).length;
const badges=q=>`<div class="tags"><span class="tag subject">${esc(q.subject)}</span><span class="tag">${esc(q.disease||q.topic)}</span></div>`;
function header(){return`<header class="site-header"><button class="brand" data-view="home" aria-label="ホームへ"><img src="icon.svg" alt="" width="35" height="35"><span>からだでつなぐ<small>鍼灸国試4択</small></span></button><span class="edition">第35回対策<small>2026年版基準</small><button class="font-control" id="text-size" aria-pressed="${textLarge}">文字 ${textLarge?'200％':'標準'}</button></span></header>`;}
function nav(){return`<nav class="bottom-nav" aria-label="メインメニュー">${[['home','ホーム'],['subjects','科目'],['review','復習'],['trends','傾向と対策']].map(([v,t])=>`<button data-view="${v}" ${view===v?'aria-current="page"':''}><span aria-hidden="true">${icons[v]}</span>${t}</button>`).join('')}</nav>`;}
function shell(content){root.innerHTML=header()+`<main id="main" tabindex="-1">${!storageOK?'<div role="alert" class="notice">このブラウザでは履歴を保存できません。ブラウザの保存設定をご確認ください。学習は続けられます。</div>':''}${content}</main>`+(view==='quiz'?'':nav());bind();}
function go(next){view=next;session=null;render();window.scrollTo(0,0);$('#main')?.focus({preventScroll:true});}
function render(){if(view==='quiz')return renderQuiz();if(view==='papers')return renderPapers();if(view==='subjects')return renderSubjects();if(view==='review')return renderReview();if(view==='trends')return renderSubjectTrends();if(view==='past-analysis')return renderTrends();if(view==='teacher')return renderTeacher();renderHome();}
function renderHome(){
 const pool=available(questions),last=latest(history),studied=pool.filter(q=>last.has(q.id)).length,pending=pendingQuestions().length,day=localDay(),today=history.filter(h=>!Number.isNaN(Date.parse(h.at))&&localDay(new Date(h.at))===day).length;
 const daily=todayQuestions(questions);
 shell(`<section class="intro"><p class="eyebrow">LEARN THE CONNECTION</p><h1>知識がつながる。<br>身体が、分かる。</h1><p>解剖から症状まで、一つの流れに。<br>今日も5問、自分のペースで。</p><div class="four-flow" aria-label="解剖から生理、病理、臨床へ"><span>解剖</span><i>→</i><span>生理</span><i>→</i><span>病理</span><i>→</i><span>臨床</span></div></section>
 <section class="today-card"><div class="card-top"><span class="pill">DAILY PRACTICE</span><span class="date">${esc(day.replaceAll('-','.'))}</span></div><h2>今日の${daily.length}問</h2><p class="today-description">収録中の${SUBJECTS.length}科目・${pool.length}問からランダムに出題します。</p><button class="primary light" id="start-today" ${!daily.length?'disabled':''}>今日の${daily.length}問を始める <span aria-hidden="true">▷</span></button><p class="daily-ratio">目安 5〜10分</p>${today?'<p class="today-note">今日はすでに'+today+'回解答しています。もう一度取り組めます。</p>':''}</section>
 <section class="stats" aria-label="学習の記録"><div><span>学んだ問題</span><strong>${studied}<small> / ${count()}問</small></strong></div><div><span>復習待ち</span><strong>${pending}<small>問</small></strong></div><div><span>これまでの解答</span><strong>${history.length}<small>回</small></strong></div></section>
 <section class="menu-list" aria-label="学び方を選ぶ"><button class="menu-card" data-view="subjects"><span class="menu-icon teal" aria-hidden="true">▦</span><span><b>科目別に解く</b><small>いま学んでいる科目から</small></span><span class="chevron" aria-hidden="true">›</span></button><button class="menu-card" data-view="review"><span class="menu-icon amber" aria-hidden="true">↻</span><span><b>間違えた問題を復習</b><small>${pending?pending+'問のつまずきを、理解に変える':'解答すると、復習する問題がここに集まります'}</small></span><span class="chevron" aria-hidden="true">›</span></button><button class="menu-card" data-view="trends"><span class="menu-icon violet" aria-hidden="true">▤</span><span><b>過去6回の傾向と対策</b><small>第29〜34回の実績を、次の練習へ</small></span><span class="chevron" aria-hidden="true">›</span></button></section><button class="secondary" data-view="papers">公式過去問で演習（午前・午後）</button>
 <aside class="learning-note"><span aria-hidden="true">✧</span><div><b>正解した後が、理解の始まり。</b><p>「どこで、何が変わり、なぜ症状が出るか」を4科目で確認します。</p></div></aside><footer><p>オリジナル${count()}問 · ログイン不要 · 履歴はこの端末内</p><p>資料本文をAIで照合済み／教員未確認</p><button class="text-button" data-view="teacher">教材・出典・確認状況を見る</button></footer>`);
 $('#start-today').onclick=()=>start(daily,'今日の'+daily.length+'問');
}
function start(queue,title,again=null){if(!queue.length)return;session={queue,index:0,title,results:[],again};view='quiz';selected=null;confirmed=false;renderQuiz();window.scrollTo(0,0);$('#question-title')?.focus({preventScroll:true});}
function startBatch(label, draw){
 const queue=draw();
 start(queue,label+'の'+queue.length+'問',()=>startBatch(label,draw));
}
function renderSubjects(){
 shell('<div class="page-heading"><h1>科目別集中演習</h1><p>科目を選ぶと、第29〜34回で問われた内容と練習問題を確認できます。</p></div>'+Object.entries(PERIODS).map(([period,subjects])=>`<section><h2>${period}の科目</h2><button class="primary" data-period="${period}">${period}の科目から10問</button><div class="subject-list">${subjects.map(name=>`<button class="subject-card" data-subject="${name}"><b>${name}</b><span class="small-link">過去問${subjectPool(name,papers).length}問・傾向と対策</span></button>`).join('')}</div></section>`).join(''));
 document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>startBatch(b.dataset.period,()=>periodQuestions(questions,b.dataset.period,history)));
 document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>openSubject(b.dataset.subject));
}
function openSubject(subject){
 view='subjects';
 const all=[...papers,...excludedPapers];
 const topics=subjectTopics(subject,all).sort((a,b)=>b.items.length-a.items.length);
 const pool=subjectPool(subject,papers);
 const original=subjectQuestions(questions,subject);
 shell(`<button class="text-button" data-view="subjects">← 科目一覧</button><div class="page-heading"><h1>${esc(subject)}の傾向と対策</h1><p>第29〜34回の科目別過去問から、未解答を優先して出題します。</p></div>
 <button class="primary" id="mixed-subject">テーマを混ぜて10問解く</button><p>演習対象 ${pool.length}問</p>
 <h2>テーマ別に練習</h2><p>科目別の通常設問を教材独自のテーマで集計しました。回数は、そのテーマが出た試験の数です。</p>
 ${topics.map((t,i)=>{
  const rounds=[...new Set(t.items.map(q=>q.round))].sort();
  const graded=t.items.filter(q=>q.paper);
  return `<section class="trend-card"><h3>${esc(t.name)}</h3><p><b>6回中${rounds.length}回・計${t.items.length}問</b></p><p>${esc(t.advice)}</p><details><summary>出題回と問題番号</summary><div class="detail-body">${rounds.map(r=>`<p>第${r}回　${t.items.filter(q=>q.round===r).sort((a,b)=>a.number-b.number).map(q=>`<button class="text-button" data-exam="${q.round}-${q.number}">問${q.number}</button>`).join('、')}</p>`).join('')}</div></details><button class="secondary" data-topic="${i}">このテーマから${Math.min(10,graded.length)}問解く</button></section>`;
 }).join('')}
 ${subject==='解剖学'?'<button class="secondary" id="related-physiology">関連演習：生理学の内分泌・生殖</button>':''}
 <button class="secondary" id="subject-original">解説付きオリジナル問題（${original.length}問）</button>`);
 $('#mixed-subject').onclick=()=>startBatch(subject,()=>mixedSubjectBatch(subject,papers,history));
 document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{
  const t=topics[Number(b.dataset.topic)],items=t.items.filter(q=>q.paper);
  if(items.length<=10)start(nextBatch(items,history),t.name);
  else startBatch(t.name,()=>nextBatch(items,history));
 });
 if($('#related-physiology'))$('#related-physiology').onclick=()=>{
  const t=subjectTopics('生理学',papers).find(t=>t.name==='内分泌・生殖');
  if(t.items.length<=10)start(nextBatch(t.items,history),t.name);
  else startBatch(t.name,()=>nextBatch(t.items,history));
 };
 $('#subject-original').onclick=()=>start(original,subject+'・オリジナル問題');
 window.scrollTo(0,0);
}
function asPaper(row){
 const period=row.period==='am'?'午前':'午後';
 return {...row,paper:true,id:`official-${row.round}-${row.number}`,subject:'公式過去問',topic:`第${row.round}回 ${period} 問${row.number}`,prompt:row.stem};
}
function referenceBody(q){
 return `<p>${esc(q.caseText)}</p><h3>${esc(q.stem)}</h3><ol>${q.options.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><details><summary>公式正答を見る</summary><p>正答：${q.officialAnswers.map(n=>'第'+n+'肢').join('・')}</p><a href="${esc(q.keyUrl)}" target="_blank" rel="noopener">財団の正答肢表</a></details>`;
}
function openExam(key){
 const graded=papers.find(q=>q.id==='official-'+key);
 if(graded)return start([graded],'公式過去問');
 const q=excludedPapers.find(q=>q.round+'-'+q.number===key);
 if(!q)return;
 view='papers';shell(`<section class="panel"><h1>第${q.round}回 問${q.number}</h1><p>参考問題（複数正答）</p>${referenceBody(q)}</section><button class="secondary" data-view="papers">過去問一覧へ</button>`);
 window.scrollTo(0,0);
}
function referencePapers(round,period){
 return excludedPapers.filter(q=>q.period===period&&(!round||q.round===round)).map(q=>`<details><summary>参考問題：第${q.round}回 問${q.number}（複数正答）</summary><div class="detail-body">${referenceBody(q)}</div></details>`).join('');
}
function renderPapers(){
 shell(`<div class="page-heading"><h1>公式過去問で演習</h1><p>第29〜34回の問題文と選択肢をこの画面で読んで解答できます。採点には試験当時の公式正答を使います。</p></div><label>試験回 <select id="paper-round"><option value="">過去6回すべて</option>${[34,33,32,31,30,29].map(r=>`<option value="${r}">第${r}回</option>`).join('')}</select></label><div id="paper-periods"></div><p>全1,080問のうち1,076問を採点します。複数正答の4問は参考問題として閲覧できます。</p>`);
 function update(){
  const round=Number($('#paper-round').value);
  $('#paper-periods').innerHTML=['am','pm'].map(period=>{
   const name=period==='am'?'午前':'午後',pool=papers.filter(q=>q.period===period&&(!round||q.round===round));
   const noteCount=pool.filter(q=>paperNotes.items[q.round+'-'+q.number]).length;
   return `<section class="panel"><h2>${name}問題</h2><p>全${pool.length}問 · アプリ内の個別解説 ${noteCount}問</p><button class="primary" data-paper="${period}" data-notes-only>個別解説付きの${Math.min(10,noteCount)}問を解く</button><button class="secondary" data-paper="${period}">全範囲からランダムに10問解く</button><details><summary>問題番号から選ぶ</summary><div class="detail-body">${[34,33,32,31,30,29].filter(r=>!round||r===round).map(r=>`<details><summary>第${r}回</summary><div class="paper-numbers">${pool.filter(q=>q.round===r).map(q=>`<button class="secondary" data-id="${q.id}">問${q.number}</button>`).join('')}</div></details>`).join('')}</div></details>${referencePapers(round,period)}</section>`;
  }).join('');
  document.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{
   const period=b.dataset.paper, notesOnly=b.hasAttribute('data-notes-only');
   const pool=papers.filter(q=>q.period===period&&(!round||q.round===round)&&(!notesOnly||paperNotes.items[q.round+'-'+q.number]));
   const label=(round?'第'+round+'回 ':'公式過去問 ')+(period==='am'?'午前':'午後');
   startBatch(label,()=>nextBatch(pool,history));
  });
  document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start([papers.find(q=>q.id===b.dataset.id)],'公式過去問'));
 }
 $('#paper-round').onchange=update;update();
}
function pendingQuestions(){
 const last=latest(history);
 return [...reviewQuestions(questions,history),...papers.filter(q=>last.get(q.id)?.correct===false)].sort((a,b)=>history.filter(h=>h.id===b.id&&!h.correct).length-history.filter(h=>h.id===a.id&&!h.correct).length);
}
function renderReview(){const queue=pendingQuestions();shell(`<div class="page-heading"><p class="eyebrow">REVISIT & UNDERSTAND</p><h1>間違えた問題を復習</h1><p>直近の解答が不正解の問題を、間違えた回数が多い順に。</p></div>${queue.length?`<div class="review-summary"><strong>${queue.length}<small>問をもう一度</small></strong><button class="primary" id="start-review">復習を始める</button></div>${queue.map(q=>`<article class="list-item">${badges(q)}<h2>${esc(q.prompt)}</h2><p>誤答${history.filter(h=>h.id===q.id&&!h.correct).length}回</p></article>`).join('')}`:`<div class="empty"><span aria-hidden="true">✓</span><h2>${history.length?'復習待ちはありません':'ここから、理解を深めよう。'}</h2><p>${history.length?'直近で間違えた問題はすべて復習できています。':'問題を解くと、間違えた問題が自動で集まります。'}</p><button class="primary" id="review-today">今日の${todayQuestions(questions).length}問へ</button></div>`}`);if(queue.length)$('#start-review').onclick=()=>start(queue,'間違えた問題を復習');else $('#review-today').onclick=()=>start(todayQuestions(questions),'今日の5問');}
function renderQuiz(){
 const {queue,index,title}=session,q=queue[index],label=confirmed?(selected===q.answer?'○ 正解':'× 不正解'):'';
 shell(`<div class="quiz-top"><button class="text-button" id="quit">学習を終了</button><span>${esc(title)}</span></div><div class="progress-meta"><span>${index+1} / ${queue.length}問</span></div><div class="progress" role="progressbar" aria-label="学習の進捗" aria-valuenow="${index+1}" aria-valuemin="0" aria-valuemax="${queue.length}"><span style="width:${(index+1)/queue.length*100}%"></span></div><section class="question">${confirmed?badges(q):`<div class="tags"><span class="tag subject">${esc(q.subject)}</span><span class="tag">${esc(q.difficulty||q.topic)}</span></div>`}${q.caseText?`<p class="case-text">${esc(q.caseText)}</p>`:''}<h1 id="question-title" tabindex="-1">${esc(q.prompt)}</h1><div class="options" role="group" aria-label="答えを1つ選んでください">${q.options.map((o,i)=>`<button class="option ${selected===i?'selected':''} ${confirmed&&i===q.answer?'correct-option':''}" data-option="${i}" aria-pressed="${selected===i}" ${confirmed?'disabled':''}><span class="option-number">${i+1}</span><span>${esc(o)}</span>${confirmed&&i===q.answer?'<span class="option-mark" aria-label="正答">○</span>':''}</button>`).join('')}</div>${!confirmed?`<button class="primary submit" id="submit-answer" ${selected===null?'disabled':''}>解答する</button><p class="selection-hint">${selected===null?'選択肢を1つ選んでください':'確定するまでは選び直せます'}</p>`:''}</section>
 ${confirmed?`<section class="feedback" aria-label="解答と解説"><h2 id="feedback-title" tabindex="-1" class="result ${selected===q.answer?'good':'wrong'}">${label}</h2><div class="answer-pair"><div><span>あなたの答え</span><b>${selected+1}. ${esc(q.options[selected])}</b></div><div class="correct-answer"><span>○ 正答</span><b>${q.answer+1}. ${esc(q.options[q.answer])}</b></div></div>${q.paper?paperFeedback(q):originalFeedback(q)}<button class="primary next" id="next-question">${index+1===queue.length?'学習のまとめへ':'次の問題へ'}</button><p class="saved">${storageOK?'✓ 解答履歴をこの端末に保存しました':'履歴は保存できていません'}</p></section>`:''}`);
 $('#quit').onclick=()=>go('home');
 document.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{if(confirmed)return;selected=+b.dataset.option;document.querySelectorAll('[data-option]').forEach(x=>{x.classList.toggle('selected',+x.dataset.option===selected);x.setAttribute('aria-pressed',+x.dataset.option===selected?'true':'false');});$('#submit-answer').disabled=false;$('.selection-hint').textContent='確定するまでは選び直せます';});
 if(!confirmed)$('#submit-answer').onclick=()=>{if(selected===null||confirmed)return;confirmed=true;const result={id:q.id,selected,correct:selected===q.answer,at:new Date().toISOString()};history.push(result);store();session.results.push(result);renderQuiz();requestAnimationFrame(()=>{$('#feedback-title').scrollIntoView({block:'start',behavior:'instant'});$('#feedback-title').focus({preventScroll:true});});};
 if(confirmed && q.paper){
  const opener=$('#read-external');
  if(opener)opener.onclick=()=>{
   const frame=document.createElement('iframe');
   frame.title='第'+q.round+'回 問'+q.number+'の外部解説';
   frame.className='paper-source-frame';
   frame.setAttribute('sandbox','');
   frame.referrerPolicy='no-referrer';
   frame.src=opener.dataset.url;
   opener.replaceWith(frame);
   frame.focus();
  };
 }
 if(confirmed)$('#next-question').onclick=()=>{if(session.index+1===session.queue.length)return finish();session.index++;selected=null;confirmed=false;renderQuiz();window.scrollTo(0,0);$('#question-title').focus({preventScroll:true});};
}
function paperFeedback(q){
 const key=q.round+'-'+q.number;
 const note=paperNotes.items[key], direct=paperNotes.direct?.[key];
 const external=direct?.url||paperNotes.links[key];
 const source=note&&paperNotes.sources[note.source];
 const explanation=note
  ? `<div class="decisive"><h3>答えの決め手</h3><p>${esc(note.reason)}</p></div>`
   : '';
 const provider=direct?'玄康株式会社「理由で解く」':'国試オタク';
 const frameTitle='第'+q.round+'回 問'+q.number+'の外部解説';
 const reader=note?.clinicalSteps||!direct?.frame?'':note
  ? `<button class="secondary" id="read-external" data-url="${esc(external)}">この画面で外部解説を読む</button>`
  : `<iframe class="paper-source-frame" title="${esc(frameTitle)}" loading="lazy" sandbox="" referrerpolicy="no-referrer" src="${esc(external)}"></iframe>`;
 const remote=`<section class="paper-reading"><h3>${note?'詳しい解説':'この問題の解説'}</h3><p>${esc(provider)} · 第${q.round}回 問${q.number}</p>${reader}<a href="${esc(external)}" target="_blank" rel="noopener noreferrer">外部解説を別のタブで読む ↗</a></section>`;
 const clinical=note?.clinicalSteps;
 const steps=clinical?`<div class="mechanism"><h2>疾患と身体の仕組み</h2>${clinical.map((line,i)=>`<article class="mechanism-step"><h3>${['① 身体のどこ？（解剖学）','② 普段の働きは？（生理学）','③ 何が変わる？（病理・臨床）'][i]}</h3><p>${esc(line)}</p></article>`).join('')}</div>`:'';
 return `${clinical&&clinical[2]===note.reason?'':explanation}${steps}${clinical?'':remote}<details><summary>出典を見る</summary><div class="detail-body sources"><a href="${esc(q.keyUrl)}" target="_blank" rel="noopener">財団の公式正答肢表（第${q.round}回・問${q.number}）</a>${source?`<p>解説の参考資料</p><a href="${esc(source.url)}" target="_blank" rel="noopener">${/^\d+$/.test(note.source)?'Anatomy &amp; Physiology · ':''}${esc(source.title)}</a>${clinical ? `<a href="${esc(external)}" target="_blank" rel="noopener noreferrer">設問別の補足資料（理由で解く）</a>` : ''}<p class="verification">教員未確認</p>`:''}</div></details>`;
}
function originalFeedback(q){return `<div class="decisive"><h3>答えの決め手</h3><p>${esc(q.decisive)}</p></div>${q.studyNote&&!q.mechanism.anatomy?`<div class="mechanism"><h2>考え方</h2><p>${esc(q.studyNote)}</p></div>`:`<div class="mechanism"><h2>仕組みを理解する</h2>${[['anatomy','①','身体のどこ？','解剖'],['physiology','②','普段の働きは？','生理'],['pathology','③','病気で何が変わる？','病理・病態'],['clinical','④','なぜこの症状が出る？','臨床']].map(([k,n,t,sub])=>`<article class="mechanism-step"><h3><span>${n}</span>${t}<small>（${sub}）</small></h3><p>${esc(q.mechanism[k])}</p></article>`).join('')}</div>`}<div class="flow"><h3>まとめ</h3><p>${esc(q.flow)}</p></div><details><summary>他の選択肢の解説</summary><div class="detail-body">${q.options.map((o,i)=>i===q.answer?'':`<article class="other-choice"><h3>${i+1}. ${esc(o)}</h3><p>${esc(q.optionExplanations[i])}</p></article>`).join('')}</div></details><details><summary>出典を見る</summary><div class="detail-body sources">${sourceList(q)}<h3>出題基準</h3><p>${esc(q.standard.target)}／${esc(q.standard.edition)}</p><a href="${esc(q.standard.url)}" target="_blank" rel="noopener">${esc(q.standard.item)}<br>本文p.${q.standard.printedPage}／PDF p.${q.standard.pdfPage}</a><p>選定理由：${esc(q.selectionReason.pastQuestions.join('、')||q.standard.item)}</p><p class="verification">本文照合：AI・${q.verification.aiCheckedAt}<br>教員確認：${esc(q.verification.teacherStatus)}</p></div></details><p class="reflection">自分の言葉で説明する<br>選んだ答えが正しい理由を、一文で説明してみましょう。</p>`;}
function sourceList(q){return q.sources.map(s=>`<article class="source"><h3>${esc(s.publisher)}</h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><p>${esc(s.section)}</p><small>AI本文確認日：${esc(s.checkedAt)}</small></article>`).join('');}
function finish(){const {results,queue,title}=session;view='summary';shell(`<div class="completion"><span class="completion-symbol" aria-hidden="true">✓</span><p class="eyebrow">PRACTICE COMPLETE</p><h1>ひとつずつ、つながった。</h1><p>${esc(title)}を解き終えました。</p><div class="score">${results.filter(x=>x.correct).length}<small> / ${queue.length}問 正解</small></div><p>正解数だけでなく、理由を説明できるかも<br>確かめてみましょう。</p></div>${session.again?`<button class="primary" id="continue-batch">${queue.length<10?'このテーマをもう一度解く':'次の10問を解く'}</button>`:''}<div class="summary-list">${queue.map((q,i)=>`<button class="summary-question" data-revisit="${i}"><span class="${results[i].correct?'good':'wrong'}">${results[i].correct?'○ 正解':'× 不正解'}</span><span>${esc(q.subject)}<small>${esc(q.disease||q.topic)}</small></span><span class="chevron">›</span></button>`).join('')}</div><button class="primary" data-view="home">ホームに戻る</button><button class="secondary" data-view="review">間違えた問題を復習</button><p class="saved">${storageOK?'✓ この端末に履歴を保存しました':'履歴の保存ができていません'}</p>`);if(session.again)$('#continue-batch').onclick=session.again;document.querySelectorAll('[data-revisit]').forEach(b=>b.onclick=()=>{session.index=+b.dataset.revisit;selected=results[session.index].selected;confirmed=true;view='quiz';renderQuiz();$('#next-question').textContent='学習のまとめへ';$('#next-question').onclick=finish;requestAnimationFrame(()=>$('#feedback-title').scrollIntoView());});window.scrollTo(0,0);}
const priorities={
'解剖学':['心臓の部屋と血管のつながりを、血液が進む順番で整理する。','左心室と大動脈、肺静脈と左心房を図なしで説明する。'],
'生理学':['血液が運ぶもの、ホルモンの作用、気道を通る空気の流れを説明する。','Hbの酸素運搬とインスリンの作用を、1つずつ確かめる。'],
'病理学概論':['うっ血・浮腫・血栓・梗塞を、「何が滞る、詰まる、壊れる」で区別する。','左心室の働き低下から肺うっ血に至る流れをたどる。'],
'臨床医学各論':['病名と症状を覚えるとき、検査所見を病態へ結び付ける。','貧血のHb・フェリチンと、喘息の呼気延長を確認する。']};
function renderSubjectTrends(){
 shell(`<div class="page-heading"><h1>科目別の傾向と対策</h1><p>第29〜34回の出題テーマを選んで練習できます。</p></div>${Object.entries(PERIODS).map(([period,subjects])=>`<section><h2>${period}</h2><div class="subject-list">${subjects.map(s=>`<button class="subject-card" data-study="${s}"><b>${s}</b></button>`).join('')}</div></section>`).join('')}<button class="secondary" data-view="past-analysis">第30〜34回の詳しい集計・出題基準</button>`);
 document.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>openSubject(b.dataset.study));
}
function renderTrends(){shell(`<div class="page-heading"><p class="eyebrow">EVIDENCE TO PRACTICE</p><h1>過去5回の傾向と対策</h1><p>第30〜34回（2022〜2026年）<br>はり師・きゅう師の公式問題と正答表を照合。</p></div><div class="notice">過去の出題頻度は、第35回の出題確率ではありません。主科目とテーマは本アプリによる分類です。</div>${Object.keys(priorities).map((s,i)=>{const top=frequency.filter(a=>a.subject===s&&a.roundCount>=2).slice(0,3);return`<section class="trend-card"><span class="subject-no">${i+1} / 4科目</span><h2>${s}</h2><h3>過去5回の実績</h3>${top.length?top.map(a=>`<div class="trend-fact"><b>${esc(a.theme)}</b><p><strong>5回中${a.roundCount}回</strong>・合計${a.questionCount}問</p><small>${esc(a.references.join('／'))}</small></div>`).join(''):'<p>同じ内容に細かく分類すると、複数回の一致は多くありません。年度別の設問を確認してください。</p>'}<h3>第35回に向けて押さえること</h3><p>${priorities[s][0]}</p><h3>最初に何を練習する？</h3><p>${priorities[s][1]}</p><button class="primary" data-practice="${s}">${s}を練習する</button><details><summary>詳しい年度別データ</summary><div class="detail-body">${[30,31,32,33,34].map(r=>`<details class="year-detail"><summary>第${r}回（${r+1992}年）・${analysis.filter(a=>a.primarySubject===s&&a.round===r).length}問</summary>${analysis.filter(a=>a.primarySubject===s&&a.round===r).map(a=>`<article class="analysis-item"><button class="text-button" data-exam="${a.round}-${a.number}">問${a.number} · ${esc(a.theme)}</button><p>${esc(a.understanding)}</p><a href="${esc(a.answerSource)}" target="_blank" rel="noopener">公式正答：${esc(a.officialAnswer)}</a></article>`).join('')}</details>`).join('')}</div></details></section>`;}).join('')}
 <section class="new-standard"><p class="eyebrow">2026 STANDARD</p><h2>新しい基準で確認すること</h2><p>第35回から2026年版の確定版が適用されます。専門基礎分野は、あん摩マッサージ指圧師とはり師・きゅう師で共通化されました。</p><p class="notice">2020年版の本文を取得できていないため、4科目の追加・名称変更・移動の項目別比較は保留です。新規追加のランキングは表示していません。</p><p>2026年版で所在を確認した例：臨床医学各論「COVID-19」（本文p.27）、病理学概論「細胞老化の機序」（p.17）。旧版にもあるかを確認するまで新規項目とは呼びません。</p><a href="https://ahaki.or.jp/wordpress/wp-content/uploads/2026_shikenkijyun.pdf#page=2" target="_blank" rel="noopener">確定版・改正事項と適用（PDF p.2）</a></section><button class="secondary" data-view="teacher">調査範囲と教材の確認状況</button>`);document.querySelectorAll('[data-practice]').forEach(b=>b.onclick=()=>openSubject(b.dataset.practice));}
function renderTeacher(){shell(`<div class="page-heading"><p class="eyebrow">MATERIALS & REVIEW</p><h1>教材・出典・確認状況</h1><p>対象：第35回（2027年2月）<br>基準：2026年版・確定版</p></div><section class="panel"><h2>現在出題できる問題</h2><p>${count()}問</p><p>AIによる資料照合と教員による確認は別です。現在の${count()}問は資料本文をAIで照合したオリジナル問題で、教員の確認は受けていません。</p><p>「要確認」などの下書きは通常の学習には出題しません。</p><a href="data/questions.json" download>編集用の問題データ（JSON）</a></section><section class="panel"><h2>過去5回の調査範囲</h2><p>各回の午前90問・午後90問と正答肢表を確認。計900問の資料台帳を作成し、4科目の通常設問230問と、内容から該当すると分類した総合症例30問の計260問を分析しました。</p><p>通常設問の分類：解剖15〜23、生理24〜32、病理33〜38、臨床各論49〜70。総合症例は主な問いから1科目に分類し、リハビリや臨床総論を主題とするものは除外しています。公式の科目表示ではありません。</p><a href="data/analysis.json" download>設問別分析（JSON）</a><br><a href="data/frequency.json" download>テーマ集計（JSON）</a></section><section class="panel"><h2>新旧基準の比較</h2><p>2026年版確定PDFと2020年版の公式告知・正誤表の所在を確認。旧公式本文のページは404でした。2020年版全文が未取得のため、科目ごとの変更を確定できていません。</p><a href="data/criteria-comparison.json" download>変更点・比較保留の一覧</a></section><section class="panel"><h2>端末内の学習履歴</h2><p>ログインやAIへの解答送信はありません。このブラウザの保存領域に履歴を記録します。別の端末やブラウザとは共有されません。</p><button class="secondary" id="export-history">履歴をJSONで書き出す</button><details><summary>履歴を消去する</summary><p>この操作は取り消せません。</p><button class="danger" id="clear-history">この端末の解答履歴をすべて消去</button></details></section><section><h2>教員用・問題一覧</h2><p>正答を含む教材です。学生の解答画面では確定後に表示します。</p>${questions.map(q=>`<details><summary>${esc(q.id)} · ${esc(q.subject)} · ${esc(q.disease||q.topic)}${!available([q]).length?'【要確認・非出題】':''}</summary><div class="detail-body"><h3>${esc(q.prompt)}</h3>${q.options.map((o,i)=>`<p><b>${i===q.answer?'○ 正答':'不正答'} ${i+1}. ${esc(o)}</b><br>${esc(q.optionExplanations[i])}</p>`).join('')}<p>${esc(q.decisive)}</p>${q.studyNote?`<p>${esc(q.studyNote)}</p>`:''}${Object.values(q.mechanism).map(s=>`<p>${esc(s)}</p>`).join('')}${sourceList(q)}<p>確認状態：${esc(q.verification.status)}／教員 ${esc(q.verification.teacherStatus)}</p></div></details>`).join('')}</section>`);$('#export-history').onclick=()=>download('からだ4択-履歴.json',history);$('#clear-history').onclick=()=>{history=[];store();renderTeacher();window.scrollTo(0,0);};}
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function bind(){document.querySelectorAll('[data-exam]').forEach(b=>b.onclick=()=>openExam(b.dataset.exam));document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view));const textButton=$('#text-size');if(textButton)textButton.onclick=()=>{textLarge=!textLarge;document.documentElement.style.fontSize=textLarge?'32px':'16px';try{localStorage.setItem('karada-text-large',String(textLarge));}catch{}textButton.textContent='文字 '+(textLarge?'200％':'標準');textButton.setAttribute('aria-pressed',String(textLarge));};}
async function boot(){try{[questions,analysis,frequency,changes,papers,excludedPapers,paperNotes]=await Promise.all(['questions','analysis','frequency','criteria-comparison','papers','excluded-papers','paper-feedback'].map(async f=>{const r=await fetch('data/'+f+'.json?v=19');if(!r.ok)throw Error('教材の読み込みに失敗しました');return r.json();}));papers=papers.map(asPaper);render();}catch(e){root.innerHTML=`<main id="main"><h1>教材を読み込めませんでした</h1><p>通信と起動方法を確認し、もう一度お試しください。</p><button id="retry" class="primary">再読み込み</button></main>`;$('#retry').onclick=boot;}}
boot();
