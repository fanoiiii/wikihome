/* Shared deterministic filter and pool logic. No network or storage dependencies. */
(function(root){'use strict';
const FILTER_VERSION='v4.1';
const MIN_LENGTH=3000;
const BANNED_KEYWORDS=['porn','sexual','nudity','nsfw','fetish','hentai','genital','erotic','murder','rape','terrorist','cartel','assault','execution','abuse','torture','incest','slavery','necrophilia'];
const BANNED_CATEGORIES=['football','basketball','rugby','album','songs','mixtape','cricketer','television','soap opera','anime','manga','pornography','wrestler','wrestling'];
const BLOCKED_PATTERNS=[/\b\d{4}–\d{2,4}\b/,/\b(?:season|cup|league|tournament)\b/i,/\b(?:match|final|fixture|semifinal)\b/i,/\b(?:at|in)\s+\d{4}\b/i,/\bdisambiguation\b/i,/^list of\b/i,/\b(?:presidential|parliamentary|election)\b/i,/\b(?:games|heat|medal|pole vault)\b/i];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const WORDS=BANNED_KEYWORDS.map(k=>[k,new RegExp(`(?:^|[^\\p{L}\\p{N}])${esc(k)}(?:$|[^\\p{L}\\p{N}])`,'iu')]);
const BIO=/^category:(?:living people|(?:\d{1,4}s?|\d{1,4} bc) (?:births|deaths)|(?:year|date) of (?:birth|death) (?:missing|unknown|uncertain).*)$/i;
const titleKey=s=>String(s||'').replace(/_/g,' ').trim().normalize('NFKC').toLowerCase();
const validId=id=>Number.isInteger(id)&&id>0;
const key=r=>validId(r.pageid)?`id:${r.pageid}`:`title:${titleKey(r.title)}`;
function titleReasons(title){const a=[];for(const [word,re] of WORDS)if(re.test(title))a.push({code:'keyword',match:word,title});for(const p of BLOCKED_PATTERNS)if(p.test(title))a.push({code:'pattern',match:String(p),title});return a;}
function evaluate(r){const reasons=titleReasons(r.title||r.originalTitle||'');if(r.originalTitle&&titleKey(r.originalTitle)!==titleKey(r.title))reasons.push(...titleReasons(r.originalTitle));
  if(r.missing||r.status==='missing'||r.status==='invalid'||!r.title)reasons.push({code:'missing_or_invalid'});
  if((r.namespace!=null&&r.namespace!==0)||r.status==='non_article')reasons.push({code:'non_article'});
  if(!Number.isFinite(r.length)||r.length<MIN_LENGTH)reasons.push({code:'too_short',match:r.length??null});
  const cats=[...new Set((r.categories||[]).map(c=>c.toLowerCase()))];
  for(const c of cats){for(const banned of BANNED_CATEGORIES)if(c.includes(banned))reasons.push({code:'category',match:banned,category:c});
    if(BIO.test(c))reasons.push({code:'biography',category:c});
    if(c==='category:all stub articles'||c==='category:long stubs with short prose'||/\bstubs$/.test(c))reasons.push({code:'stub',category:c});
    if(/\bdisambiguation pages\b/.test(c))reasons.push({code:'disambiguation',category:c});}
  if(r.disambiguation)reasons.push({code:'disambiguation',match:'pageprops'});
  return reasons;}
const config={filterVersion:FILTER_VERSION,minLength:MIN_LENGTH,bannedKeywords:BANNED_KEYWORDS,bannedCategories:BANNED_CATEGORIES,blockedPatterns:BLOCKED_PATTERNS.map(String),biographyPattern:String(BIO),stubRule:'all stub articles, long stubs with short prose, or categories ending in stubs',disambiguationRule:'pageprops or disambiguation category',titleFilter:'original and resolved titles; word-aware banned keywords',sourceWeights:{curated:.2,targeted:.6,random:.2}};
function makePool(records=[]){const items=new Map(), titles=new Map();
  function index(r){items.set(key(r),r);for(const s of [r.title,...(r.aliases||[])])if(s)titles.set(titleKey(s),r);}
  records.forEach(index);
  function remove(r){items.delete(key(r));for(const [t,v] of titles)if(v===r)titles.delete(t);}
  function lookup(r){return (validId(r.pageid)&&items.get(`id:${r.pageid}`))||titles.get(titleKey(r.title))||null;}
  function add(r,audit,{prefilter=false}={}){const record={...r,filterVersion:FILTER_VERSION,auditId:`${audit.buildId}:${audit.candidates.length+1}`};
    const reasons=prefilter?titleReasons(r.originalTitle||r.title):evaluate(r);record.filterStage=prefilter?'title_prefilter':'metadata';record.metadataFetched=!prefilter;record.reasons=reasons;
    const existing=lookup(r); if(reasons.length){record.decision='rejected';}
    else if(existing){record.decision='duplicate';record.duplicateOf=key(existing);const aliases=new Set(existing.aliases||[]);for(const t of [r.title,r.originalTitle])if(t&&titleKey(t)!==titleKey(existing.title))aliases.add(t);existing.aliases=[...aliases];index(existing);}
    else {record.decision='accepted';const item={title:r.title,pageid:validId(r.pageid)?r.pageid:null,source:r.source,topicFamily:r.topicFamily||null,seedCategory:r.seedCategory||null,categoryDepth:r.categoryDepth??null,length:r.length,auditId:record.auditId,aliases:r.originalTitle&&titleKey(r.originalTitle)!==titleKey(r.title)?[r.originalTitle]:[],provisional:!validId(r.pageid)};index(item);}
    audit.candidates.push(record);return record;
  }return {items,lookup,add,remove,values:()=>[...items.values()]};}
function counts(items){const out={curated:0,targeted:0,random:0};for(const r of items)out[r.source]=(out[r.source]||0)+1;return out;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function weightedPick(entries,weights,rng=Math.random){let total=entries.reduce((s,k)=>s+(weights[k]||0),0);if(!total)return null;let x=rng()*total;for(const k of entries){x-=weights[k]||0;if(x<0)return k;}return entries.at(-1);}
function select(items,seen,now=Date.now(),rng=Math.random){const sources=['curated','targeted','random'];const weights=config.sourceWeights;const requestedSource=weightedPick(sources,weights,rng);const last=r=>Math.max(0,...[key(r),`title:${titleKey(r.title)}`,...(r.aliases||[]).map(a=>`title:${titleKey(a)}`)].map(k=>seen.get(k)||0));
  const available={curated:[],targeted:[],random:[]};for(const r of items)if(!last(r))available[r.source]?.push(r);
  const unseenCounts=counts(Object.values(available).flat());let eligible=sources.filter(s=>available[s].length);let repeat=false;let policy='unseen';if(!eligible.length){repeat=true;policy='oldest_quartile';for(const s of sources){const list=items.filter(r=>r.source===s).sort((a,b)=>last(a)-last(b));available[s]=list.slice(0,Math.ceil(list.length/4));}eligible=sources.filter(s=>available[s].length);}
  if(!eligible.length)return null;const source=eligible.includes(requestedSource)?requestedSource:weightedPick(eligible,weights,rng);let pool=available[source], family=null;
  if(source==='targeted'){const families=[...new Set(pool.map(r=>r.topicFamily||'Other'))];family=families[Math.floor(rng()*families.length)];pool=pool.filter(r=>(r.topicFamily||'Other')===family);}
  const article=pool[Math.floor(rng()*pool.length)];return {article,requestedSource,actualSource:source,fallback:source!==requestedSource,repeat,policy,topicFamily:family,unseenCounts,eligibleCount:pool.length,previousVisitAt:last(article)?new Date(last(article)).toISOString():null};}
const api={config,FILTER_VERSION,MIN_LENGTH,titleKey,validId,key,titleReasons,evaluate,makePool,counts,shuffle,weightedPick,select};if(typeof module!=='undefined')module.exports=api;else root.WikiCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
