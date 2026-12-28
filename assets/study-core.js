/* Chemistry Studio – personal learning data remains on this device. */
(()=>{'use strict';
 const key='chemistry-study-v2',B=()=>window.StudyBank||{topics:[]},Q=()=>B().topics.flatMap(t=>(t.questions||[]).map(q=>({topic:t.id,...q})));
 let storage=true,mem=null;const blank=()=>({version:2,records:{},cards:{},days:{},dailies:{},session:null,recent:null});
 function load(){if(mem)return mem;try{const d=JSON.parse(localStorage.getItem(key));if(d?.version===2&&d.records&&d.cards&&d.days&&d.dailies)return mem=d}catch{storage=false}return mem=blank()}
 function persist(d){mem=d;try{localStorage.setItem(key,JSON.stringify(d))}catch{storage=false}}
 function clear(){persist(blank())}
 const today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 function next(days){let d=new Date();d.setDate(d.getDate()+days);return today(d)}
 const topic=id=>B().topics.find(t=>t.id===id),question=id=>Q().find(q=>q.id===id);
 const cardRows=(ts=B().topics)=>ts.flatMap(t=>(t.flashcards||[]).map((c,i)=>({...c,id:t.id+':card:'+i,topic:t.id})));
 function shuffle(rows,rng=Math.random){const a=[...rows];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function seeded(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return ((h^h>>>16)>>>0)/4294967296}}
 function norm(x,fold=false){let s=String(x??'').normalize('NFKC').replace(/[−–—]/g,'-').replace(/\s+/g,'').replace(/ё/g,'е').replace(/[.,;]$/,'');return fold?s.toLocaleLowerCase('ru'):s}
 function label(x){return typeof x==='object'&&x!==null?String(x.label??x.text??x.value??x.id??''):String(x??'')}
 const options=q=>Array.isArray(q.options)?q.options.map(label):[];
 function matchAnswer(q){return Array.isArray(q.answer)?Object.fromEntries(q.answer.map(x=>Array.isArray(x)?[label(x[0]),label(x[1])]:[label(x.left),label(x.right)])):q.answer||{}}
 function matchPairs(q){if(q.options&&Array.isArray(q.options.left)&&Array.isArray(q.options.right))return{left:q.options.left.map(label),right:q.options.right.map(label)};if(Array.isArray(q.options)&&q.options.length&&typeof q.options[0]==='object')return{left:q.options.map(x=>label(x.left??x[0])),right:q.options.map(x=>label(x.right??x[1]))};const a=Object.entries(matchAnswer(q));return{left:a.map(x=>x[0]),right:a.map(x=>label(x[1]))}}
 function same(q,a){if(q.type==='number'){const str=String(a??'').trim().replace(',','.');if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(str))return false;const n=Number(str),ans=Number(q.answer),eps=q.tolerance??Math.max(.001,Math.abs(ans)*.0005);return Number.isFinite(n)&&Math.abs(n-ans)<=Math.abs(eps)}
 if(q.type==='single')return String(a)===label(q.answer);
 if(q.type==='multi')return Array.isArray(a)&&a.map(String).sort().join('\x1f')===(Array.isArray(q.answer)?q.answer:[]).map(label).sort().join('\x1f');
 if(q.type==='order')return Array.isArray(a)&&a.map(String).join('\x1f')===(Array.isArray(q.answer)?q.answer:[]).map(label).join('\x1f');
 if(q.type==='match'){const es=Object.entries(matchAnswer(q));return !!a&&es.length>0&&es.every(([k,v])=>String(a[k])===label(v))}
 if(q.type==='text'){const fold=q.caseSensitive===false||(!q.caseSensitive&&/[а-яё]/i.test(a));return [...(Array.isArray(q.answer)?q.answer:[q.answer]),...(q.aliases||[])].some(x=>norm(x,fold)===norm(a,fold))}return false}
 function correct(q){if(q.type==='match')return Object.entries(matchAnswer(q)).map(([a,b])=>a+' — '+label(b)).join('; ');if(Array.isArray(q.answer))return q.answer.map(label).join(q.type==='order'?' → ':q.type==='text'?' / ':', ');return label(q.answer)+(q.unit?' '+q.unit:'')}
 function credit(q,ok,hint,date=today()){const s=load(),r=s.records[q.id]||{attempts:0,correct:0,passed:false,box:0};r.attempts++;if(ok){r.correct++;if(!hint){r.passed=true;if(!r.due||r.due<=date||r.wrong)r.box=Math.min(5,r.box+1);r.wrong=false;s.days[date]=(s.days[date]||0)+1}else{r.box=0;r.wrong=true}}else{r.box=0;r.wrong=true}if(!r.due||r.due<=date||r.wrong||r.box===1&&r.lastOK===false)r.due=next([0,1,3,7,14,30][r.box]);r.last=date;r.lastOK=ok;r.lastAided=!!hint;s.records[q.id]=r;s.recent=q.topic;persist(s)}
 function cardCredit(c,known){const s=load(),r=s.cards[c.id]||{box:0,seen:0};if(!known){r.box=0;r.due=next(0)}else if(!r.due||r.due<=today()){r.box=Math.min(5,r.box+1);r.due=next([0,1,3,7,14,30][r.box])}r.seen++;s.cards[c.id]=r;persist(s)}
 function stats(ts=B().topics){const s=load(),qs=ts.flatMap(t=>t.questions||[]),cards=cardRows(ts),rs=qs.map(q=>s.records[q.id]||{});const passed=rs.filter(r=>r.passed).length,n=qs.length,attempts=rs.reduce((a,r)=>a+(r.attempts||0),0),correct=rs.reduce((a,r)=>a+(r.correct||0),0),errors=rs.filter(r=>r.wrong).length,due=rs.filter(r=>r.due&&r.due<=today()).length,cardDue=cards.filter(c=>!s.cards[c.id]||s.cards[c.id].due<=today()).length,points=qs.reduce((a,q)=>a+(s.records[q.id]?.passed?(q.difficulty==='advanced'?10:5):0),0);let streak=0,d=new Date();if(!s.days[today(d)])d.setDate(d.getDate()-1);while(s.days[today(d)]){streak++;d.setDate(d.getDate()-1)}return{passed,n,attempts,correct,errors,due,cardDue,cardTotal:cards.length,points,streak,percent:n?Math.round(100*passed/n):0}}
 const topicHref=t=>/^(?:materials[-\w]*\.html|plan\.html|periodic-table\.html)(?:#[\w-]+)?$/.test(String(t?.source?.href||''))?t.source.href:'materials.html';
 const findSource=s=>B().topics.find(t=>t.id===s)||B().topics.find(t=>t.source?.href===s)||B().topics.find(t=>t.source?.href?.split('#')[1]===s);
 function daily(){const s=load(),d=today();if(!s.dailies[d]){const pool=shuffle(Q(),seeded(d)).sort((a,b)=>Number(!!s.records[a.id]?.passed)-Number(!!s.records[b.id]?.passed));let batch=[],used=new Set();for(const q of pool){if(!used.has(q.topic)){batch.push(q);used.add(q.topic)}if(batch.length===5)break}for(const q of pool){if(batch.length===5)break;if(!batch.includes(q))batch.push(q)}s.dailies[d]={ids:batch.map(q=>q.id),complete:false};persist(s)}return s.dailies[d]}
 function recommend(){const s=load();return [...B().topics].filter(t=>t.questions?.length).sort((a,b)=>{const p=stats([a]),r=stats([b]);return r.errors-p.errors||p.percent-r.percent||Number(a.id!==s.recent)-Number(b.id!==s.recent)})[0]}
 window.ChemStudy={B,Q,load,persist,clear,today,next,topic,question,cardRows,shuffle,seeded,matchPairs,matchAnswer,label,options,same,correct,credit,cardCredit,stats,topicHref,findSource,daily,recommend,available:()=>storage};
})();
