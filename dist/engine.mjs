export const SUBJECTS=['解剖学','生理学','病理学概論','臨床医学総論','臨床医学各論'];
export const STORAGE_KEY='karada-history-v1';
export function available(questions){return questions.filter(q=>q.verification?.publish===true&&['ai_checked','teacher_checked'].includes(q.verification.status)&&q.sources?.length&&q.sources.every(s=>s.checkedAt&&s.url&&s.section)&&q.standard?.item);}
export function localDay(date=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
export function shuffled(items, random = Math.random) {
 const result = [...items];
 for (let i = result.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [result[i], result[j]] = [result[j], result[i]];
 }
 return result;
}

export function subjectQuestions(questions, subject) {
 return shuffled(available(questions).filter(q => q.subject === subject));
}

export function todayQuestions(questions, random = Math.random) {
 const pool = shuffled(available(questions), random);
 const application = pool.find(q => q.difficulty === '応用');
 const basics = pool.filter(q => q.difficulty === '基礎');
 const related = basics.filter(q => q.group === application?.group);
 const others = basics.filter(q => q.group !== application?.group);
 const selected = [...related, ...others].slice(0, 4);
 if (application) selected.push(application);
 return selected;
}
export function latest(history){const m=new Map();for(const h of history)m.set(h.id,h);return m;}
export function reviewQuestions(questions,history){const last=latest(history);return available(questions).filter(q=>last.get(q.id)?.correct===false).sort((a,b)=>history.filter(h=>h.id===b.id&&!h.correct).length-history.filter(h=>h.id===a.id&&!h.correct).length);}
export function validateHistory(value){if(!Array.isArray(value))return[];return value.filter(h=>h&&typeof h.id==='string'&&Number.isInteger(h.selected)&&h.selected>=0&&h.selected<4&&typeof h.correct==='boolean'&&typeof h.at==='string').slice(-5000);}
