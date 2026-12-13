// File Check Lab. Never send captions, file information, order data or URLs.
(() => {
  'use strict';
  if (location.origin !== 'https://necromanalbert.github.io' || !location.pathname.startsWith('/file-check-lab/')) return;
  const page = document.currentScript.dataset.tool;
  const dst = 'https://script.google.com/macros/s/AKfycbyX113oPbTw0NQp0nNe88d18OR1PM07YWLOBWpEWwKgbbpRdCzaMmJmWyRMdFOWbd1ShA/exec';
  const fields = ['visit','edited','start','success','download','retry','failure','kit','sample','interest','landing','engaged','postResultVote','offer','postResultOffer'];
  // The v4 wire format is fixed at 15 counters. The variants checker has
  // neither retries nor kits. report.py separates its two named counters
  // from other tools before producing any aggregate, JSON or CSV.
  if(page==='variants'){fields[5]='reviewClick';fields[7]='reviewAfterFile'}
  const videos = 'uxuEEzX7pug Pow9_wZ19MU gKotAiw2Aj4 pMrmeJUMtWw 2gOFmA5NpTw RWEchCI11EA a7tF3M7aXy4 pk0-e2OZaYM'.split(' ');
  const prefix = 'fcl-v1-';
  const read = k => { try { return sessionStorage.getItem(prefix+k); } catch { return null; } };
  const write = (k,v) => { try { sessionStorage.setItem(prefix+k,v); } catch {} };
  const query = new URLSearchParams(location.search);
  if(query.has('qa')) write('qa',query.get('qa'));
  const test = query.get('qa')||read('qa');
  const q = +(test === 'proof');
  const campaigns = 'variant_video yt_profile github google bing duckduckgo indexnow kipfound directory shopify reddit hn social referral newsletter'.split(' ');
  const tag = [...videos,...campaigns].includes(query.get('via')) ? query.get('via') : null;
  let source='direct';
  try {
    const ref=new URL(document.referrer);
    source=ref.origin===location.origin ? 'site' : /(^|\.)(youtube\.com|youtu\.be)$/i.test(ref.hostname) ? 'youtube' : 'other';
    if(source==='other'){
      const host=ref.hostname.toLowerCase();
      const providers={google:['google.com','google.co.uk','google.ca','google.com.au','google.co.in','google.de','google.co.jp'],bing:['bing.com'],github:['github.com'],duckduckgo:['duckduckgo.com'],reddit:['reddit.com'],shopify:['shopify.com','shopify.dev'],hn:['news.ycombinator.com'],social:['facebook.com','linkedin.com','t.co','x.com'],directory:['dev.to','alternativeto.net','producthunt.com'],kipfound:['kipfound.com']};
      source=Object.keys(providers).find(k=>providers[k].some(d=>host===d||host.endsWith('.'+d)))||'other';
    }
  } catch {}
  if (query.get('stats')==='off') write('off','1');
  const blocked = () => read('off')==='1'||query.get('stats')==='off'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||(test && !q)||(navigator.webdriver && !q);
  const button = document.querySelector('[data-fcl-stop]');
  const vote = document.querySelector('[data-fcl-vote]');
  let stopped=!!blocked(),timer=0, pending=null;
  function stop(){
    stopped=true; clearTimeout(timer); pending=null;
    if(button){button.disabled=true;button.textContent='Counts off for this tab';}
    if(vote)vote.parentNode.hidden=true;
  }
  if(button)button.onclick=()=>{write('off','1');stop()};
  if(stopped){stop();return;}
  function id(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')}
  let state;
  try {state=JSON.parse(read('session'));}catch{}
  const date=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
  function touch(){
    const now=Date.now();
    if(!state || state.day!==date() || now-state.at>=1800000 || state.q!==q || (tag && state.s!==tag)){
      state={day:date(),q,at:now,s:tag||source,entry:page,items:{}};
    }
    if(!state.items[page])state.items[page]={t:id(),a:[1,0,0,0,0,0,0,0,0,0,+(state.entry===page)]};
    while(state.items[page].a.length<15)state.items[page].a.push(0,0);
    state.at=now;return state.items[page];
  }
  function flush(){
    clearTimeout(timer);timer=0;
    if(!pending||stopped||blocked())return;
    const body=pending;pending=null;
    const send=()=>fetch(dst,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body});
    send().catch(()=>{if(!stopped&&!blocked())setTimeout(()=>{if(!stopped&&!blocked())send().catch(()=>{});},1200)});
  }
  function count(label){
    if(stopped||blocked())return;
    const i=fields.indexOf(label);
    if(i<0||i===10)return;
    const {t,a}=touch();
    if(i===9&&!a[9]&&a[11]&&a[3]&&page!=='excel')a[12]=1;
    if(i===13&&a[11]&&a[3])a[14]=1;
    if(label==='reviewClick'&&a[11]&&a[1])a[7]=1;
    if(i>0)a[i]=Math.min([1,9,11,12].includes(i)?1:99,a[i]+1);
    write('session',JSON.stringify(state));
    pending=JSON.stringify({p:page,s:state.s,q,t,a});
    if(!timer)timer=setTimeout(flush,120);
  }
  function voted(){vote.textContent='Thanks for the feedback';vote.disabled=true}
  if(vote)vote.onclick=e=>{if(e.isTrusted){count('interest');voted()}};
  const localActions=fields.slice(1,9).filter(f=>f!=='reviewClick'&&f!=='reviewAfterFile');
  addEventListener('fcl',e=>{if(localActions.includes(e.detail))count(e.detail)});
  for(const evt of ['click','auxclick'])document.addEventListener(evt,e=>{
    if(e.isTrusted&&e.button<2&&e.target.closest?.('[data-fcl-offer]')){count('offer');flush()}
    if(page==='variants'&&e.isTrusted&&e.button<2&&e.target.closest?.('a#askReview')){count('reviewClick');flush()}
  },true);
  const opened=performance.now();
  function engaged(e){
    if(!e.isTrusted||document.visibilityState!=='visible'||!document.hasFocus()||performance.now()-opened<1500)return;
    if(state?.items[page]?.a[11]&&Date.now()-state.at<1800000&&state.day===date())return;
    count('engaged');
  }
  for(const kind of ['pointerdown','keydown','wheel'])document.addEventListener(kind,engaged,{capture:true,passive:true});
  addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  function enter(){count('visit');if(vote&&state?.items[page]?.a[9])voted()}
  if(document.prerendering)document.addEventListener('prerenderingchange',enter,{once:true});else enter();
})();
