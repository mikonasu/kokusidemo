export const PERIODS={
 '午前':['医療概論','衛生学・公衆衛生学','関係法規','解剖学','生理学','病理学概論','臨床医学総論','臨床医学各論','リハビリテーション医学'],
 '午後':['東洋医学概論','経絡経穴概論','東洋医学臨床論','はり理論','きゅう理論']
};
export const SUBJECTS=Object.values(PERIODS).flat();
export function nextBatch(pool, history, random = Math.random) {
 const lastAnswer = new Map();
 history.forEach((entry, index) => lastAnswer.set(entry.id, index));
 const candidates = shuffled(pool, random);
 candidates.sort((a, b) => (lastAnswer.get(a.id) ?? -1) - (lastAnswer.get(b.id) ?? -1));
 const batch = candidates.slice(0, 10);
 const newQuestions = batch.filter(q => !lastAnswer.has(q.id));
 const revisited = batch.filter(q => lastAnswer.has(q.id));
 return [...newQuestions, ...shuffled(revisited, random)];
}
export function periodQuestions(questions, period, history = []) {
 const pool = available(questions).filter(q => PERIODS[period]?.includes(q.subject));
 return nextBatch(pool, history);
}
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
 const selected = pool.filter(q => q.difficulty === '基礎').slice(0, 4);
 const application = pool.find(q => q.difficulty === '応用');
 if (application) selected.push(application);
 return selected;
}
export function latest(history){const m=new Map();for(const h of history)m.set(h.id,h);return m;}
export function reviewQuestions(questions,history){const last=latest(history);return available(questions).filter(q=>last.get(q.id)?.correct===false).sort((a,b)=>history.filter(h=>h.id===b.id&&!h.correct).length-history.filter(h=>h.id===a.id&&!h.correct).length);}
export function validateHistory(value){if(!Array.isArray(value))return[];return value.filter(h=>h&&typeof h.id==='string'&&Number.isInteger(h.selected)&&h.selected>=0&&h.selected<4&&typeof h.correct==='boolean'&&typeof h.at==='string').slice(-5000);}
