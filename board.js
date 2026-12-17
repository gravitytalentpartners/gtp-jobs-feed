/* Gravity Talent Partners jobs board. Loaded by the code block on gravityexecutives.com/hospitality-jobs.
   Reads jobs.json from this repo, and the location lookup files in geo/ the first time the location box is used.
   A job's loc is the centre of its city; the board uses it for distance only and never prints the city. */
(function(){
var BASE='https://raw.githubusercontent.com/gravitytalentpartners/gtp-jobs-feed/main/';
var FORM='https://airtable.com/appLD7LkoIgyCC4Bp/pagK5TijMmeWmwEYu/form';
var RADIUS=50,NEAREST=10;
var STATES={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
var CSS='.gtp-board{--paper:#ffffff;--ink:#111111;--stone:#6b6b6b;--line:#e2e2e2;--wash:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;background:var(--paper);color:var(--ink);padding:48px 16px 80px;line-height:1.55;width:100%;max-width:100%;overflow-x:hidden;box-sizing:border-box}'
+'.gtp-board *{box-sizing:border-box}'
+'.gtp-wrap{width:100%;max-width:880px;margin:0 auto}'
+'.gtp-head h2{font-family:"Source Serif 4",Georgia,serif;font-weight:700;font-size:34px;margin:0 0 8px;color:var(--ink)}'
+'.gtp-head p{margin:0 0 6px;font-size:15px;color:var(--stone)}'
+'.gtp-count{font-size:13px;color:var(--stone);margin:14px 0 18px}'
+'.gtp-controls{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 26px}'
+'.gtp-controls input{font-family:inherit;font-size:14px;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:6px;padding:10px 12px;max-width:100%;width:100%}'
+'.gtp-controls>input{flex:1 1 240px;width:auto}'
+'.gtp-loc{position:relative;flex:1 1 240px}'
+'.gtp-loc input{padding-right:34px}'
+'.gtp-loc-clear{display:none;position:absolute;right:4px;top:50%;transform:translateY(-50%);width:28px;height:28px;border:none;background:none;color:var(--stone);font-size:18px;line-height:1;cursor:pointer;padding:0}'
+'.gtp-loc.has-value .gtp-loc-clear{display:block}'
+'.gtp-sug{display:none;position:absolute;z-index:20;left:0;right:0;top:calc(100% + 4px);margin:0;padding:4px;list-style:none;background:var(--paper);border:1px solid var(--line);border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.12);max-height:320px;overflow-y:auto}'
+'.gtp-sug.open{display:block}'
+'.gtp-sug li{display:flex;justify-content:space-between;gap:12px;padding:8px 10px;border-radius:4px;font-size:14px;cursor:pointer;color:var(--ink)}'
+'.gtp-sug li.on,.gtp-sug li:hover{background:var(--wash)}'
+'.gtp-sug li span{color:var(--stone);font-size:12.5px;white-space:nowrap}'
+'.gtp-sug li.gtp-sug-note{cursor:default;color:var(--stone);font-size:13px}.gtp-sug li.gtp-sug-note:hover{background:none}'
+'.gtp-job{border:1px solid var(--line);border-radius:8px;padding:18px 20px;margin:0 0 12px;background:var(--paper)}'
+'.gtp-job.gtp-feat{border:2px solid #b08d2f;background:#fdfaf1}'
+'.gtp-badge{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8a6d1d;background:#f4e9c9;border:1px solid #d9c37a;border-radius:99px;padding:3px 10px;margin:0 0 8px}'
+'.gtp-job-title{display:block;font-family:"Source Serif 4",Georgia,serif;font-weight:600;font-size:18px;line-height:1.3;color:var(--ink)}'
+'a.gtp-job-link{color:inherit;text-decoration:none;background-image:none}'
+'a.gtp-job-link:hover .gtp-job-title{text-decoration:underline}'
+'.gtp-page{font-size:13px;color:var(--stone);text-decoration:underline}'
+'.gtp-job-meta{display:block;font-size:13.5px;color:var(--stone);margin-top:4px}'
+'.gtp-tags{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px}'
+'.gtp-tag{font-size:11.5px;color:var(--stone);background:var(--wash);border:1px solid var(--line);border-radius:99px;padding:3px 10px;white-space:nowrap}'
+'.gtp-desc{display:none;font-size:14px;color:var(--ink);margin:12px 0 0;padding-top:12px;border-top:1px solid var(--line)}'
+'.gtp-job.open .gtp-desc{display:block}'
+'.gtp-desc p{margin:0 0 10px;line-height:1.6}.gtp-desc p:last-child{margin-bottom:0}.gtp-desc .gtp-dh{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.7;margin:16px 0 6px}.gtp-desc .gtp-dh:first-child{margin-top:0}.gtp-desc ul{margin:0 0 10px;padding-left:18px}.gtp-desc li{margin:0 0 5px;line-height:1.55}'
+'.gtp-actions{display:flex;align-items:center;gap:14px;margin-top:14px;flex-wrap:wrap}'
+'.gtp-comp{font-size:14px;font-weight:600;color:var(--ink)}'
+'.gtp-more{font-size:13px;color:var(--stone);background:none;border:none;padding:0;cursor:pointer;text-decoration:underline;font-family:inherit}'
+'.gtp-apply{margin-left:auto;font-size:13px;font-weight:600;letter-spacing:.02em;text-decoration:none;color:#ffffff;background:var(--ink);border-radius:6px;padding:9px 18px}'
+'.gtp-apply:hover{background:#333333;color:#ffffff}'
+'.gtp-job.gtp-gen{background:var(--wash);margin:0 0 4px}.gtp-gen-text{font-size:14px;color:var(--ink);margin:8px 0 0;line-height:1.55}'
+'.gtp-empty{display:none;font-size:14px;color:var(--stone);padding:26px 0}'
+'.gtp-team{margin-top:48px;border-top:2px solid var(--ink);padding-top:28px}'
+'.gtp-team h3{font-family:"Source Serif 4",Georgia,serif;font-weight:700;font-size:24px;margin:0 0 6px}'
+'.gtp-team p{font-size:14px;color:var(--stone);margin:0 0 16px}'
+'.gtp-foot{margin-top:36px;font-size:12px;color:var(--stone);border-top:1px solid var(--line);padding-top:14px}'
+'.gtp-board input,.gtp-board button{max-width:100%}'
+'@media (max-width:620px){.gtp-board{padding:28px 10px 56px}.gtp-apply{margin-left:0;width:100%;text-align:center}.gtp-controls input{font-size:16px}}';
var BODY='<div class="gtp-board"><div class="gtp-wrap">'
+'<div class="gtp-head"><h2>Apply Now</h2><p>Please review our confidential opportunities below. Apply for consideration and a member of our team will review your credentials.</p></div>'
+'<div class="gtp-controls">'
+'<input id="gtpSearch" type="text" placeholder="Search by role or keyword" aria-label="Search roles">'
+'<div class="gtp-loc" id="gtpLocBox"><input id="gtpLoc" type="text" autocomplete="off" placeholder="City, state or ZIP" aria-label="Search by location" role="combobox" aria-expanded="false" aria-controls="gtpSug" aria-autocomplete="list">'
+'<button class="gtp-loc-clear" id="gtpLocClear" type="button" aria-label="Clear location">&times;</button>'
+'<ul class="gtp-sug" id="gtpSug" role="listbox"></ul></div>'
+'</div>'
+'<div class="gtp-job gtp-gen"><span class="gtp-job-title">Don&rsquo;t see your market? Submit your profile.</span>'
+'<span class="gtp-job-meta">All markets, United States</span>'
+'<p class="gtp-gen-text">We place restaurant and hospitality leaders nationwide, and new searches open every week. Send us your background, the level you are targeting and where you want to work, and we will contact you when a search fits.</p>'
+'<div class="gtp-actions"><span class="gtp-comp">General application</span>'
+'<a class="gtp-apply" href="'+FORM+'?prefill_Position=General%20Application" target="_blank" rel="noopener">Submit Profile</a></div></div>'
+'<div class="gtp-count" id="gtpCount" aria-live="polite"></div>'
+'<div id="gtpList"></div>'
+'<div class="gtp-empty" id="gtpEmpty">No roles match that search. Clear the filters to see all open positions, or submit your profile above and we will contact you when a search fits.</div>'
+'<div class="gtp-team"><h3>Join Our Team</h3>'
+'<p>Gravity Talent Partners is growing. We partner with experienced professionals who want to own their own recruiting business, backed by our brand, our systems, and full desk support. If you want to be a business owner, we offer the architecture and the system for you to land and expand.</p>'
+'<div class="gtp-job"><span class="gtp-job-title">Independent Contract Recruiter, Business to Business, Full Desk Support</span>'
+'<span class="gtp-job-meta">Remote, United States</span>'
+'<div class="gtp-tags"><span class="gtp-tag">Independent Business Owner</span><span class="gtp-tag">No cap on earnings</span><span class="gtp-tag">Origination revenue share</span></div>'
+'<div class="gtp-desc">Build your own recruiting business backed by a boutique executive search firm with national reach and a complete launch system. You own your business and operate business to business with full desk support behind you: proven tools, resources, and technology, origination revenue share, no cap on commission based income, and the freedom to work from anywhere. The people who thrive here are self starters with recruiting or industry experience, business minded professionals who are passionate about connecting companies with great talent. You bring the drive and the relationships. We bring the platform that turns them into a business.</div>'
+'<div class="gtp-actions"><span class="gtp-comp">Commission based, no cap</span><button class="gtp-more" type="button">Details</button>'
+'<a class="gtp-apply" href="'+FORM+'?prefill_Position=Independent%20Contract%20Recruiter%20-%20GTP%20Internal" target="_blank" rel="noopener">Apply</a></div></div></div>'
+'<div class="gtp-foot">Gravity Talent Partners LLC &middot; Executive Search &middot; Leadership Advisory &middot; Management Consulting &middot; gravityexecutives.com</div>'
+'</div></div>';

var root=document.getElementById('gtp-board-root');
if(!root||root.getAttribute('data-ready'))return;
root.setAttribute('data-ready','1');
if(!document.getElementById('gtp-board-css')){
  var f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap';document.head.appendChild(f);
  var st=document.createElement('style');st.id='gtp-board-css';st.textContent=CSS;document.head.appendChild(st);
}
root.innerHTML=BODY;
function $(id){return document.getElementById(id);}
var list=$('gtpList'),q=$('gtpSearch'),loc=$('gtpLoc'),box=$('gtpLocBox'),sug=$('gtpSug'),count=$('gtpCount'),empty=$('gtpEmpty');
var JOBS=[],LINKS=null,SEL=null,ITEMS=[],ON=-1,CITIES=null,CITYREQ=null,ZIPS={},ZIPREQ={};
function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
function fmt(s){
  s=String(s||'').replace(/\r/g,'').trim();
  var out='',list=[];
  function flush(){if(list.length){out+='<ul>'+list.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>';list=[];}}
  if(s.indexOf('\n')<0){
    var sen=s.replace(/([.!?])\s+(?=[A-Z])/g,'$1\n').split('\n'),groups=[],cur=[];
    sen.forEach(function(t,i){
      var brk=/^(Requires|Required|The people we seek|We seek)\b/.test(t)||(i===1&&sen.length>4);
      if(brk&&cur.length){groups.push(cur);cur=[];}
      cur.push(t);
    });
    if(cur.length)groups.push(cur);
    return groups.map(function(g){return '<p>'+esc(g.join(' '))+'</p>';}).join('');
  }
  s.split('\n').forEach(function(line){
    line=line.trim();
    if(!line){flush();return;}
    if(/^[-•]\s+/.test(line)){list.push(line.replace(/^[-•]\s+/,''));return;}
    flush();
    if(line.length<=60&&!/[.!?:]$/.test(line))out+='<div class="gtp-dh">'+esc(line)+'</div>';
    else out+='<p>'+esc(line)+'</p>';
  });
  flush();
  return out;
}
function baseMetro(m){return m.replace(/\s*\(.*\)$/,'');}
function bucket(){return Math.floor(Date.now()/600000);}
function miles(a,b){var r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])*r/2),y=(b[0]-a[0])*r;return Math.sqrt(x*x+y*y)*3958.8;}
function away(d){return d<5?'under 5 miles away':'about '+Math.round(d)+' miles away';}
function plural(n){return n+(n===1?' opening':' openings');}
function wire(el){el.querySelectorAll('.gtp-more').forEach(function(b){b.addEventListener('click',function(){var card=b.closest('.gtp-job');card.classList.toggle('open');b.textContent=card.classList.contains('open')?'Hide details':'Details';});});}

function render(){
  var term=(q.value||'').toLowerCase(),rows=[],note='';
  JOBS.forEach(function(j,i){
    var hay=(j.role+' '+j.metro+' '+j.tags.join(' ')+' '+j.desc).toLowerCase();
    if(term&&hay.indexOf(term)===-1)return;
    if(SEL&&SEL.t==='metro'&&baseMetro(j.metro)!==SEL.v)return;
    if(SEL&&SEL.t==='state'&&j.st!==SEL.v)return;
    var d=null;
    if(SEL&&SEL.t==='pt'){if(!j.loc)return;d=miles(SEL.v,j.loc);}
    rows.push({j:j,i:i,d:d});
  });
  if(SEL&&SEL.t==='pt'){
    rows.sort(function(a,b){return a.d-b.d||a.i-b.i;});
    var near=rows.filter(function(r){return r.d<=RADIUS;});
    if(near.length){rows=near;note=' within '+RADIUS+' miles of '+SEL.label;}
    else if(rows.length){rows=rows.slice(0,NEAREST);note='. Nothing is open within '+RADIUS+' miles of '+SEL.label+', so these are the closest';}
  }else if(SEL){note=' in '+SEL.label;}
  var out='';
  rows.forEach(function(r){
    var j=r.j,url=LINKS?LINKS[j.rid]:j.url;
    var pos=encodeURIComponent(j.role+' - '+j.metro+' ['+j.rid+']');
    var tags=j.tags.map(function(t){return '<span class="gtp-tag">'+esc(t)+'</span>';}).join('');
    out+='<div class="gtp-job'+(j.badge?' gtp-feat':'')+'">'
      +(j.badge?'<span class="gtp-badge">'+esc(j.badge)+'</span>':'')
      +(url?'<a class="gtp-job-link" href="'+esc(url)+'">':'')+'<span class="gtp-job-title">'+esc(j.role)+'</span>'+(url?'</a>':'')
      +'<span class="gtp-job-meta">'+esc(j.metro)+(r.d===null?'':' &middot; '+away(r.d))+'</span>'
      +'<div class="gtp-tags">'+tags+'</div>'
      +'<div class="gtp-desc">'+fmt(j.desc)+'</div>'
      +'<div class="gtp-actions"><span class="gtp-comp">'+esc(j.comp)+'</span>'
      +'<button class="gtp-more" type="button">Details</button>'
      +(url?'<a class="gtp-page" href="'+esc(url)+'">Full job page</a>':'')
      +'<a class="gtp-apply" href="'+FORM+'?prefill_Position='+pos+'" target="_blank" rel="noopener">Apply</a></div>'
      +'</div>';
  });
  list.innerHTML=out;
  count.textContent=rows.length+(rows.length===1?' open position':' open positions')+note;
  empty.style.display=rows.length?'none':'block';
  wire(list);
}

/* location lookups, fetched on first use */
function loadCities(){
  if(CITIES||CITYREQ)return CITYREQ;
  CITYREQ=fetch(BASE+'geo/cities.txt').then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    CITIES=t.split('\n').filter(Boolean).map(function(l){var p=l.split('|');return {n:p[0],s:p[1],k:p[0].toLowerCase(),v:[+p[2],+p[3]]};});
    if(document.activeElement===loc)suggest();
  }).catch(function(){CITYREQ=null;});
  return CITYREQ;
}
function loadZip(z){
  var d=z.charAt(0);
  if(ZIPS[d])return Promise.resolve(ZIPS[d][z]||null);
  if(!ZIPREQ[d])ZIPREQ[d]=fetch(BASE+'geo/zip'+d+'.txt').then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var m={};t.split('\n').forEach(function(l){var p=l.split('|');if(p.length===5)m[p[0]]={v:[+p[1],+p[2]],label:p[3]+', '+p[4]+' '+p[0]};});ZIPS[d]=m;
  }).catch(function(){ZIPREQ[d]=null;});
  return ZIPREQ[d].then(function(){return ZIPS[d]?ZIPS[d][z]||null:null;});
}
function metroList(){var seen={},o=[];JOBS.forEach(function(j){var b=baseMetro(j.metro);if(!seen[b]){seen[b]={t:'metro',v:b,label:b,n:0};o.push(seen[b]);}seen[b].n++;});o.sort(function(a,b){return a.label<b.label?-1:1;});return o;}
function stateList(){var seen={},o=[];JOBS.forEach(function(j){if(!j.st||!STATES[j.st])return;if(!seen[j.st]){seen[j.st]={t:'state',v:j.st,label:STATES[j.st],n:0};o.push(seen[j.st]);}seen[j.st].n++;});return o;}
function nearCount(v){var n=0;JOBS.forEach(function(j){if(j.loc&&miles(v,j.loc)<=RADIUS)n++;});return n;}

function suggest(){
  var raw=loc.value.trim(),t=raw.toLowerCase(),items=[],note='';
  if(!t){items=metroList();}
  else if(/^\d{1,5}$/.test(t)){
    if(t.length<5)note='Keep typing the ZIP code';
    else{
      var d=t.charAt(0);
      if(ZIPS[d]){var z=ZIPS[d][t];if(z)items=[{t:'pt',v:z.v,label:z.label}];else note='We do not recognize that ZIP code';}
      else{note='Looking up that ZIP code';loadZip(t).then(function(){if(loc.value.trim()===raw){if(ZIPS[d])suggest();else{sug.innerHTML='<li class="gtp-sug-note">Location search is unavailable right now. Choose an area from the list instead.</li>';}}});}
    }
  }else{
    var parts=t.split(','),name=parts[0].trim(),stq=(parts[1]||'').trim();
    stateList().forEach(function(s){if(s.label.toLowerCase().indexOf(t)===0||s.v.toLowerCase()===t)items.push(s);});
    metroList().forEach(function(m){if(m.label.toLowerCase().indexOf(name)>-1)items.push(m);});
    if(CITIES&&name.length>1){
      var hits=[];
      for(var i=0;i<CITIES.length&&hits.length<7;i++){
        var c=CITIES[i];
        if(c.k.indexOf(name)!==0)continue;
        if(stq&&c.s.toLowerCase().indexOf(stq)!==0&&(STATES[c.s]||'').toLowerCase().indexOf(stq)!==0)continue;
        hits.push({t:'pt',v:c.v,label:c.n+', '+c.s,exact:c.k===name});
      }
      hits.sort(function(a,b){return (b.exact?1:0)-(a.exact?1:0);});
      items=items.concat(hits);
    }else if(!CITIES){loadCities();if(!items.length)note='Loading cities';}
    if(!items.length&&!note)note='No match. Try a nearby city or a ZIP code';
  }
  ITEMS=items;ON=-1;
  sug.innerHTML=items.map(function(it,i){
    var n=it.t==='pt'?nearCount(it.v):it.n;
    var side=it.t==='pt'?(n?plural(n)+' nearby':'show closest'):plural(n);
    return '<li role="option" id="gtpSug'+i+'" data-i="'+i+'">'+esc(it.label)+'<span>'+side+'</span></li>';
  }).join('')+(note?'<li class="gtp-sug-note">'+esc(note)+'</li>':'');
  openSug(true);
}
function openSug(on){sug.classList.toggle('open',on);loc.setAttribute('aria-expanded',on?'true':'false');if(!on)loc.removeAttribute('aria-activedescendant');}
function mark(i){ON=i;sug.querySelectorAll('li[data-i]').forEach(function(li){var on=+li.getAttribute('data-i')===i;li.classList.toggle('on',on);if(on){li.scrollIntoView({block:'nearest'});loc.setAttribute('aria-activedescendant',li.id);}});}
function pick(it){SEL=it;loc.value=it.label;box.classList.add('has-value');openSug(false);render();}
function clearLoc(){SEL=null;loc.value='';box.classList.remove('has-value');openSug(false);render();}

loc.addEventListener('focus',function(){loadCities();loc.select();suggest();});
loc.addEventListener('input',function(){box.classList.toggle('has-value',!!loc.value);if(!loc.value.trim()&&SEL){SEL=null;render();}suggest();});
loc.addEventListener('keydown',function(e){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!ITEMS.length)return;e.preventDefault();if(!sug.classList.contains('open'))openSug(true);mark((ON+(e.key==='ArrowDown'?1:-1)+ITEMS.length+(ON<0&&e.key==='ArrowUp'?1:0))%ITEMS.length);}
  else if(e.key==='Enter'){e.preventDefault();if(ITEMS.length)pick(ITEMS[ON<0?0:ON]);}
  else if(e.key==='Escape'){openSug(false);}
});
loc.addEventListener('blur',function(){
  setTimeout(function(){
    if(document.activeElement===loc||!sug.classList.contains('open'))return;
    var t=loc.value.trim();
    if(!t){if(SEL)clearLoc();else openSug(false);}
    else if(SEL&&t===SEL.label)openSug(false);
    else if(ITEMS.length)pick(ITEMS[ON<0?0:ON]);
    else{openSug(false);if(SEL)loc.value=SEL.label;}
  },120);
});
sug.addEventListener('mousedown',function(e){e.preventDefault();});
sug.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)pick(ITEMS[+li.getAttribute('data-i')]);});
$('gtpLocClear').addEventListener('click',function(){clearLoc();loc.focus();});
q.addEventListener('input',render);
wire(root.querySelector('.gtp-team'));

function links(){return fetch('/jobs',{cache:'no-store'}).then(function(r){return r.text();}).then(function(h){var i=h.indexOf('var jobs = {');if(i<0)return null;var s=h.slice(i+11),e=s.indexOf('\n  };');var m=JSON.parse(s.slice(0,e+4)),o={};Object.keys(m).forEach(function(p){o[m[p].ref]=p;});return o;}).catch(function(){return null;});}
fetch(BASE+'jobs.json?t='+bucket(),{cache:'no-store'}).then(function(r){return r.json();})
  .then(function(f){JOBS=f.jobs;render();links().then(function(m){if(m){LINKS=m;render();}});})
  .catch(function(){count.textContent='';empty.textContent='Open positions are loading slowly. Please refresh in a moment.';empty.style.display='block';});
})();
