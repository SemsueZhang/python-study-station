import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowRight, Search, Code2, Check, Menu, X, Share2, ChevronLeft, ChevronRight} from 'lucide-react';
import course from './data/course.json';
import bankData from './data/question-bank.json';
import {Exam} from './components/Exam';
import type {ExamSession} from './examState';
import type {Chapter, Example, Progress, Question} from './types';
import {estimateChapter, estimateSection, formatStudyTime} from './studyTime';
import {Markdown} from './components/Markdown';
import {Runner} from './components/Runner';
import {Experiments} from './components/Experiments';
import 'katex/dist/katex.min.css';
import './style.css';
const chapters=course.chapters as Chapter[], examples=course.examples as Example[];
const chapterTimes=Object.fromEntries(chapters.map(chapter=>[chapter.id,estimateChapter(chapter,examples)]));
const courseTime=Object.values(chapterTimes).reduce((time,part)=>({min:time.min+part.min,max:time.max+part.max}),{min:0,max:0});
const originalQuestions=chapters.flatMap(c=>c.questions);
const bankQuestions=bankData.questions as Question[];
const questions=[...originalQuestions,...bankQuestions];
const storageKey='python-study-progress-v1';
const empty:Progress={version:1,completed:[],lastRead:null,answers:{}};
function readProgress():Progress {try{const p=JSON.parse(localStorage.getItem(storageKey)||'null');if(p?.version===1&&Array.isArray(p.completed)&&p.answers&&typeof p.answers==='object')return p}catch{}return empty}
const route=()=>location.hash.slice(1)||'/';
const link=(chapter:number,section='intro')=>`#/chapter/${chapter}/${section}`;
const sectionKey=(chapter:number,section:string)=>`ch${chapter}-${section}`;
function sample<T>(items:T[],n:number){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
function searchSnippet(text:string,term:string){
 const plain=text.replace(/<\/?(?:details|summary)>/g,' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[#*`]/g,'');
 const start=Math.max(0,plain.toLowerCase().indexOf(term)-28);
 return plain.slice(start,start+110);
}
function App(){
 const [path,setPath]=useState(route),[progress,setProgress]=useState(readProgress),[menu,setMenu]=useState(false),[query,setQuery]=useState(''),[storageError,setStorageError]=useState(false);
 useEffect(()=>{const f=()=>{setPath(route());setMenu(false);setQuery('');window.scrollTo(0,0)};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(progress));setStorageError(false)}catch{setStorageError(true)}},[progress]);
 const parts=path.split('/'),chapter=chapters.find(c=>c.id===Number(parts[2])), section=chapter?.sections.find(s=>s.id===parts[3])||chapter?.sections[0];
 const reading = path.startsWith('/chapter/') && !!chapter && !!section;
 const total=chapters.reduce((n,c)=>n+c.sections.length,0), completed=progress.completed.filter(k=>chapters.some(c=>c.sections.some(s=>sectionKey(c.id,s.id)===k))).length;
 const records=Object.values(progress.answers),attempts=records.reduce((n,r)=>n+r.attempts,0),correct=records.reduce((n,r)=>n+r.correctAttempts,0),accuracy=attempts?Math.round(correct/attempts*100):0;
 const wrong=questions.filter(q=>progress.answers[q.id]&&!progress.answers[q.id].correct);
 useEffect(()=>{if(path.startsWith('/chapter/')&&chapter&&section)setProgress(p=>({...p,lastRead:{chapter:chapter.id,section:section.id}}))},[path]);
 function answer(q:Question,selected:string){setProgress(p=>{const prev=p.answers[q.id];return {...p,answers:{...p.answers,[q.id]:{selected,correct:selected===q.answer,attempts:(prev?.attempts||0)+1,correctAttempts:(prev?.correctAttempts||0)+(selected===q.answer?1:0)}}}})}
 function recordExam(session:ExamSession){setProgress(p=>{if(p.examIds?.includes(session.id))return p;const answers={...p.answers};for(const id of session.questionIds){const q=bankQuestions.find(q=>q.id===id)!;const selected=session.answers[id]||'';const prev=answers[id];answers[id]={selected,correct:selected===q.answer,attempts:(prev?.attempts||0)+1,correctAttempts:(prev?.correctAttempts||0)+(selected===q.answer?1:0)}}return {...p,answers,examIds:[...(p.examIds||[]),session.id]}})}
 const searchTerm=query.trim().toLocaleLowerCase();
 const results=searchTerm?[...chapters.flatMap(c=>c.sections.filter(s=>(s.title+'\n'+s.markdown).toLowerCase().includes(searchTerm)).map(s=>({title:`第 ${c.id} 章 · ${s.title}`,url:link(c.id,s.id),text:s.markdown}))),...questions.filter(q=>(q.prompt+q.options.map(o=>o.markdown).join(' ')+q.explanation).toLowerCase().includes(searchTerm)).map(q=>({title:`第 ${q.chapter} 章 · ${q.pool?'新增':'原'}第 ${q.number} 题`,url:`#/practice/question/${q.id}`,text:q.prompt}))]:[];
 const destinations = [
   {label:'课程', href:'#/', active:path==='/' || reading},
   {label:'练习', href:'#/practice', active:path.startsWith('/practice')},
   {label:'考试', href:'#/exam', active:path==='/exam'},
   {label:'实验室', href:'#/lab', active:path==='/lab'},
 ];
 return <>
   <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>跳到正文</a>
   <header className="topbar"><div className="topbar-inner">
     <a className="brand" href="#/"><span className="brand-icon"><Code2 size={20}/></span>Python 学习站</a>
     <nav className="primary-nav" aria-label="主导航">{destinations.map(item=>
       <a key={item.href} href={item.href} aria-current={item.active?'location':undefined}>{item.label}</a>
     )}</nav>
     <div className="search-wrap"><Search size={18}/><input aria-label="搜索全部笔记与习题" placeholder="搜索笔记与习题" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQuery('')}}/>{query&&<button aria-label="清空搜索" onClick={()=>setQuery('')}><X size={16}/></button>}{searchTerm&&<div className="search-results"><div className="search-caption">找到 {results.length} 项内容</div>{results.map(r=><a key={r.url} href={r.url} onClick={()=>setQuery('')}><strong>{r.title}</strong><span>{searchSnippet(r.text,searchTerm)}</span></a>)}{!results.length&&<p>换一个关键词试试，例如「切片」「递归」。</p>}</div>}</div>
     {reading&&<button className="menu-button" aria-controls="chapter-directory" aria-expanded={menu}
       onClick={()=>setMenu(!menu)}>{menu?<X size={16}/>:<Menu size={16}/>}目录</button>}
   </div></header>
   <div className={reading?'app-layout with-directory':'app-layout'}>
     {reading&&<>
       {menu&&<button className="directory-backdrop" tabIndex={-1} aria-label="关闭目录" onClick={()=>setMenu(false)}/>}
       <aside id="chapter-directory" className={menu?'sidebar is-open':'sidebar'} onKeyDown={e=>{if(e.key==='Escape'){setMenu(false);document.querySelector<HTMLButtonElement>('.menu-button')?.focus()}}}>
         <h2>课程目录</h2><nav aria-label="课程目录" onClick={()=>setMenu(false)}>{chapters.map(c=><div key={c.id}><a className={`chapter-nav ${path.startsWith('/chapter/')&&chapter?.id===c.id?'selected':''}`} href={link(c.id)}><span className="chapter-number">{String(c.id).padStart(2,'0')}</span><span>{c.title}</span>{c.sections.every(s=>progress.completed.includes(sectionKey(c.id,s.id)))&&<Check size={14}/>}</a>{path.startsWith('/chapter/')&&chapter?.id===c.id&&<div className="section-nav">{c.sections.map(s=><a href={link(c.id,s.id)} className={s.id===section?.id?'current':''} key={s.id}>{progress.completed.includes(sectionKey(c.id,s.id))?<Check size={12}/>:<i/>}{s.title}</a>)}</div>}</div>)}</nav>
       </aside>
     </>}
     <main id="main-content" tabIndex={-1}>
 {storageError&&<p className="notice" role="alert">浏览器暂时无法保存进度。当前页面仍可学习，请检查存储空间或隐私设置。</p>}
 {path==='/'?<>
   <header className="course-intro">
     <div><h1>Python 课程</h1><p>{chapters.length} 章 · {originalQuestions.length} 道章节习题 · 预计 {formatStudyTime(courseTime)}</p></div>
     <a className="button primary" href={progress.lastRead?link(progress.lastRead.chapter,progress.lastRead.section):link(1)}>
       {progress.lastRead?'继续上次学习':'开始第一章'}<ArrowRight size={16}/>
     </a>
   </header>
   <dl className="stats-row" aria-label="我的学习进度">
     <div><dt>已读小节</dt><dd>{completed} / {total}</dd></div>
     <div><dt>已练题目</dt><dd>{records.length} / {questions.length}</dd></div>
     <div><dt>正确率</dt><dd>{attempts?`${accuracy}%`:'—'}{attempts>0&&<small>（{attempts} 次作答）</small>}</dd></div>
   </dl>
   <section aria-labelledby="directory-title" className="course-list">
     <div className="list-heading"><h2 id="directory-title">课程目录</h2><span>预计用时</span><span>已读小节</span></div>
     {chapters.map(c=>{
       const count=c.sections.filter(s=>progress.completed.includes(sectionKey(c.id,s.id))).length;
       return <a className="course-row" key={c.id} href={link(c.id)}>
         <span className="course-name"><span className="row-number">{String(c.id).padStart(2,'0')}</span><strong>{c.title}</strong></span>
         <span className="row-time">{formatStudyTime(chapterTimes[c.id])}</span>
         <span className="row-progress">{count===c.sections.length&&<Check size={14}/>} {count} / {c.sections.length}<ChevronRight size={16}/></span>
       </a>
     })}
   </section>
 </>:path.startsWith('/chapter/')&&chapter&&section?<Reader key={`${chapter.id}-${section.id}`} chapter={chapter} sectionId={section.id} progress={progress} savePosition={position=>setProgress(p=>({...p,positions:{...p.positions,[sectionKey(chapter.id,section.id)]:position}}))} toggle={()=>setProgress(p=>{const key=sectionKey(chapter.id,section.id);return {...p,completed:p.completed.includes(key)?p.completed.filter(k=>k!==key):[...p.completed,key]}})}/>:path==='/exam'?<Exam bank={bankQuestions} record={recordExam}/>:path.startsWith('/practice')?<Practice key={path} path={path} wrong={wrong} answer={answer}/>:path==='/lab'?<><Experiments/><h2 className="lab-section-title">Python 运行区</h2><p className="page-lead">每次运行使用独立环境，首次加载需要网络。</p><Runner initiallyOpen example={{id:'playground',chapter:0,section:'',title:'自由练习',original:'',code:'name = input("你的名字：")\nprint(f"你好，{name}！一起学习 Python 吧。")',input:'小林',files:{},packages:[],note:'每次运行均使用新的变量环境。输入请提前逐行填写。',expectedError:''}}/>{examples.filter(e=>e.id.endsWith('-demo')).map(e=><section className="demo-section" key={e.id}><h2>{e.title}</h2><Runner example={e}/></section>)}</>:<div className="empty-state"><h1>没有找到这个页面</h1><a className="button" href="#/">回到学习概览</a></div>}
 <footer>学习记录仅保存在当前浏览器</footer></main></div></>;
}
function Reader({chapter,sectionId,progress,toggle,savePosition}:{chapter:Chapter;sectionId:string;progress:Progress;toggle:()=>void;savePosition:(position:number)=>void}){
 const section=chapter.sections.find(s=>s.id===sectionId)!,index=chapter.sections.indexOf(section),done=progress.completed.includes(sectionKey(chapter.id,section.id));const [shared,setShared]=useState('');
 const currentExamples=examples.filter(e=>e.chapter===chapter.id&&e.section===sectionId);
 const demos=currentExamples.filter(e=>!e.original);
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>|undefined;const frame=requestAnimationFrame(()=>window.scrollTo(0,progress.positions?.[sectionKey(chapter.id,sectionId)]||0));const onScroll=()=>{clearTimeout(timer);timer=setTimeout(()=>savePosition(window.scrollY),250)};window.addEventListener('scroll',onScroll);return()=>{cancelAnimationFrame(frame);clearTimeout(timer);window.removeEventListener('scroll',onScroll)}},[chapter.id,sectionId]);
 const subheadings=[...section.markdown.matchAll(/^### (.+)$/gm)].map(m=>m[1]);
 return <article className="reader">
 <div className="breadcrumb"><a href="#/">课程</a><ChevronRight size={13}/><a href={link(chapter.id)}>第 {chapter.id} 章 · {chapter.title}</a></div>
 <div className="reader-heading"><h1>{sectionId==='intro'?chapter.title:section.title}</h1><button className="button small" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setShared('链接已复制')}catch{setShared('请复制地址栏中的章节链接')}}}><Share2 size={15}/>分享</button></div>{shared&&<p role="status">{shared}</p>}<div className="reader-progress"><span>小节 {index+1} / {chapter.sections.length}</span><span>约 {formatStudyTime(estimateSection(section,currentExamples),'minutes')}</span>{done&&<span>已完成阅读</span>}</div>
 {subheadings.length>0&&<details className="reading-outline"><summary>本节目录（{subheadings.length}）</summary><nav aria-label="本节知识点">{subheadings.map((title,i)=><button key={title} onClick={()=>document.querySelectorAll('.reader > .markdown h3')[i]?.scrollIntoView({block:'start'})}>{title}</button>)}</nav></details>}<Markdown text={section.markdown} examples={currentExamples}/>{chapter.id===7&&['s7','s8'].includes(sectionId)&&<p className="notice">以上保留原笔记的接口与多文件代码。浏览器练习使用下方明确标注的模拟响应或内置数据，无需 API 密钥。</p>}{demos.map(e=><div className="demo-section" key={e.id}><h2>{e.title}</h2><Runner example={e} initiallyOpen/></div>)}{((chapter.id===4&&sectionId==='s2')||(chapter.id===5&&sectionId==='s5')||(chapter.id===6&&sectionId==='s3')||(chapter.id===7&&sectionId==='s2'))&&<Experiments initial={chapter.id-4} embedded/>}<div className="reading-end"><button className={`button ${done?'completed':'primary'}`} onClick={toggle}><Check size={17}/>{done?'已完成本小节 · 撤销':'标记本小节已完成'}</button><a href={`#/practice/chapter/${chapter.id}`}>练习本章习题 <ArrowRight size={16}/></a></div><div className="page-turn">{index>0?<a href={link(chapter.id,chapter.sections[index-1].id)}><ChevronLeft size={17}/>上一小节</a>:<span/>}{index<chapter.sections.length-1?<a href={link(chapter.id,chapter.sections[index+1].id)}>下一小节<ChevronRight size={17}/></a>:<a href={`#/practice/chapter/${chapter.id}`}>进入章节练习<ArrowRight size={17}/></a>}</div></article>
}
function Practice({path,wrong,answer}:{path:string;wrong:Question[];answer:(q:Question,s:string)=>void}){
 const parts=path.split('/'),mode=parts[2],bankMode=mode==='bank',overview=!mode||(bankMode&&!parts[3]);
 const [items,setItems]=useState(()=>mode==='random'?sample(questions,20):mode==='bank-random'?sample(bankQuestions,20):mode==='wrong'?[...wrong]:mode==='chapter'?originalQuestions.filter(q=>q.chapter===Number(parts[3])):bankMode?bankQuestions.filter(q=>parts[3]==='all'||q.chapter===Number(parts[3])):mode==='question'?questions.filter(q=>q.id===parts[3]):[]);
 const [index,setIndex]=useState(0),[selected,setSelected]=useState<Record<string,string>>({}),[submitted,setSubmitted]=useState<Record<string,string>>({});
 const q=items[index],answered=Object.keys(submitted).length,score=items.filter(q=>submitted[q.id]===q.answer).length,randomMode=mode==='random'||mode==='bank-random';
 const groupStart=Math.floor(index/50)*50;
 function restart(){setItems(randomMode?sample(mode==='bank-random'?bankQuestions:questions,20):[...items]);setIndex(0);setSelected({});setSubmitted({})}
 return <section className="practice"><h1>{mode==='wrong'?'错题本':randomMode?'随机练习':bankMode?'综合题库':mode==='chapter'&&q?`第 ${q.chapter} 章练习`:'章节练习'}</h1>
 {overview&&<p className="page-lead">{bankMode?`前七章共 ${bankQuestions.length} 道综合题，可按章、随机或顺序练习。`:`${chapters.length} 章，共 ${originalQuestions.length} 道章节习题。`}</p>}<div className="practice-modes"><a className={`button ${!mode||mode==='chapter'?'primary':''}`} href="#/practice">章节习题</a><a className={`button ${bankMode?'primary':''}`} href="#/practice/bank">综合题库</a><a className={`button ${randomMode?'primary':''}`} href="#/practice/random">随机 20 题</a><a className={`button ${mode==='wrong'?'primary':''}`} href="#/practice/wrong">错题本{wrong.length>0&&`（${wrong.length}）`}</a></div>
 {overview?<>{bankMode&&<div className="quiz-summary"><span>仅使用新增题库</span><a className="button small" href="#/practice/bank-random">随机练习 20 题</a><a className="button small" href="#/practice/bank/all">顺序练习全部 500 题</a></div>}<div className="chapter-grid">{chapters.filter(c=>!bankMode||bankQuestions.some(q=>q.chapter===c.id)).map(c=><a href={bankMode?`#/practice/bank/${c.id}`:`#/practice/chapter/${c.id}`} className="practice-chapter" key={c.id}><span className="row-number">{String(c.id).padStart(2,'0')}</span><h3>{c.title}</h3><p>{bankMode?bankQuestions.filter(q=>q.chapter===c.id).length:c.questions.length} 道选择题 <ArrowRight size={16}/></p></a>)}</div></>:!q?<div className="empty-state"><Check size={40}/><h2>{mode==='wrong'?'暂时没有待复习的错题':'没有找到题目'}</h2><p>答错的题会自动进入错题本，重练答对后移出。</p><a className="button primary" href="#/practice/bank-random">开始新题练习</a></div>:<>
 <div className="quiz-summary"><span>已提交 {answered} / {items.length} 题</span><strong>本轮答对 {score} 题{answered?` · ${Math.round(score/answered*100)}%`:''}</strong><button className="button small" onClick={restart}>{randomMode?'重新抽题':'重练本组'}</button></div>
 <details className="question-picker"><summary>题号导航 · {index+1} / {items.length}</summary>
 {items.length>50&&<div className="question-groups"><span>题号 {groupStart+1}–{Math.min(groupStart+50,items.length)}</span><button className="button small" disabled={groupStart===0} onClick={()=>setIndex(groupStart-50)}>上一组题号</button><button className="button small" disabled={groupStart+50>=items.length} onClick={()=>setIndex(groupStart+50)}>下一组题号</button></div>}
 <div className="question-dots" aria-label="题目导航">{items.slice(groupStart,groupStart+50).map((item,j)=>{const i=groupStart+j;return <button aria-label={`第 ${i+1} 题，第 ${item.chapter} 章${item.pool?'新增':'原'}第 ${item.number} 题`} aria-current={index===i?'step':undefined} className={`${index===i?'current':''} ${submitted[item.id]?(submitted[item.id]===item.answer?'correct':'incorrect'):''}`} key={item.id} onClick={()=>setIndex(i)}>{i+1}</button>})}</div>
 </details>
 <div className="question-card"><div className="question-caption"><span className="pill purple">第 {q.chapter} 章 · {q.pool?'新增':'原'}第 {q.number} 题</span><span>{index+1} / {items.length}</span></div><Markdown text={q.prompt}/>{q.context&&<details className="question-context" open><summary>本题引用 · 原第 {q.context.number} 题的代码与题干</summary><Markdown text={q.context.prompt}/></details>}<fieldset className="options" disabled={!!submitted[q.id]}><legend className="sr-only">选择答案</legend>{q.options.map(o=><label className={`option ${selected[q.id]===o.label?'chosen':''} ${submitted[q.id]&&o.label===q.answer?'right':''} ${submitted[q.id]===o.label&&o.label!==q.answer?'wrong':''}`} key={o.label}><input type="radio" name={q.id} value={o.label} checked={selected[q.id]===o.label} onChange={()=>setSelected(s=>({...s,[q.id]:o.label}))}/><b>{o.label}</b><Markdown text={o.markdown}/></label>)}</fieldset>{!submitted[q.id]?<button className="button primary" disabled={!selected[q.id]} onClick={()=>{answer(q,selected[q.id]);setSubmitted(s=>({...s,[q.id]:selected[q.id]}))}}>提交答案<ArrowRight size={16}/></button>:<div className={`answer-explanation ${submitted[q.id]===q.answer?'success':'retry'}`}><div className="answer-feedback" role="status"><h2>{submitted[q.id]===q.answer?'答对了':'本题答错'}</h2><p>你的答案 {submitted[q.id]} · 正确答案 {q.answer}</p></div><details className="answer-details" key={q.id}><summary>答案解析</summary><Markdown text={q.explanation}/>{q.sourceSection&&<a href={link(q.chapter,q.sourceSection)}>回顾对应知识点 →</a>}</details></div>}</div><div className="page-turn"><button className="button" disabled={index===0} onClick={()=>setIndex(index-1)}><ChevronLeft size={16}/>上一题</button>{index<items.length-1?<button className="button" onClick={()=>setIndex(index+1)}>下一题<ChevronRight size={16}/></button>:<span>{answered===items.length?'本轮练习完成！':'可以点击上方题号，完成剩余题目。'}</span>}</div></>}</section>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
