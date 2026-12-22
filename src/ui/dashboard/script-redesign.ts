export const DASHBOARD_SCRIPT_REDESIGN = `/* === ab-design-motion === */
(()=>{
 const control=document.querySelector('.ab-pause'),motion=matchMedia('(prefers-reduced-motion:reduce)');
 function sync(stop){
  document.documentElement.classList.toggle('ab-paused',stop);
  control.setAttribute('aria-pressed',String(stop));
  const zh=document.documentElement.lang.startsWith('zh');
  control.title=stop?(zh?'播放动效':'Play motion'):(zh?'暂停动效':'Pause motion');
  control.setAttribute('aria-label',control.title);
 }
 control.onclick=()=>sync(!document.documentElement.classList.contains('ab-paused'));
 motion.addEventListener('change',e=>sync(e.matches));
 new MutationObserver(()=>sync(document.documentElement.classList.contains('ab-paused'))).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 sync(motion.matches);
})();
(()=>{
 for(const body of document.querySelectorAll('.table-wrap tbody')){
  const table=body.closest('table');
  const label=()=>{
   const headings=Array.from(table.querySelectorAll('thead th'),e=>e.textContent.trim());
   for(const row of body.rows)for(const cell of row.cells)if(cell.colSpan===1)cell.dataset.abLabel=headings[cell.cellIndex]||'';
  };
  new MutationObserver(label).observe(table,{childList:true,subtree:true});
  label();
 }
})();


/* === ab-cockpit === */
(()=>{
 const $=id=>document.getElementById(id), root=$('view-settings'), nav=$('settings-anchor-control'), rail=nav.parentElement;
 const all=(s,n=root)=>Array.from(n.querySelectorAll(s)), tr=(cn,en)=>lang==='zh-CN'?cn:en;
 const add=(parent,cls,html='',tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e};
 const paths=[
 'M15 7a5 5 0 1 1-2.5 9.33L10 19H7v3H2v-5l8.65-8.65A5 5 0 0 1 15 7Zm2 4h.01',
 'M3 4h18v15H3zM3 9h18M6 6.5h.5M9 6.5h.5',
 'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 'M4 10a8 8 0 1 1 2 8M4 4v6h6','M2 12h5l3-8 4 16 3-8h5','M4 12l5 5L20 6','M2 6h20M2 12h20M2 18h20',
 'M12 2v20M2 12h20M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z',
 'M5 4l10 8-10 8zM19 4v16','M12 6v6l4 2M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Z'];
 const icon=i=>'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
 const art=[
 '<g transform="translate(4 -1)"><path d="M6 38 43 20 80 38 43 56Z" opacity=".45"/><path d="M6 30 43 12 80 30 43 48Z" fill="var(--navy2)"/><path d="M6 22 43 4 80 22 43 40Z" fill="var(--navy2)"/><path d="M25 22 43 13 61 22 43 31Z" fill="currentColor" fill-opacity=".22"/><path d="M6 22v16m37 2v16m37-34v16" stroke-dasharray="2 2"/><path d="M43 15v14m-14-7h28" opacity=".65"/></g>',
 '<g transform="translate(11 0)"><rect x="20" y="5" width="50" height="34" rx="4" opacity=".36"/><rect x="12" y="12" width="50" height="34" rx="4" fill="var(--navy2)"/><rect x="4" y="19" width="50" height="34" rx="4" fill="var(--navy2)"/><path d="M4 27h50M10 23h2m3 0h2m3 0h2M14 33l5 5-5 5m9 0h11"/></g>',
 '<g transform="translate(8 6)"><path d="M4 12h70M4 24h70M4 36h70" opacity=".42"/><path d="M4 12h42M4 24h24M4 36h52" stroke-width="2"/><circle cx="46" cy="12" r="4.2" fill="var(--navy2)"/><circle cx="28" cy="24" r="4.2" fill="var(--navy2)"/><circle cx="56" cy="36" r="4.2" fill="var(--navy2)"/><path d="M46 4v2m0 12v24" stroke-dasharray="2 2" opacity=".48"/></g>'
 ];
 const flight=add(root,'cp-flight');
 const cells=art.map(a=>add(flight,'cp-signal','<div><small></small><strong></strong><span></span></div><svg viewBox="0 0 94 60" aria-hidden="true" stroke="currentColor" stroke-width="1.25" fill="none" stroke-linejoin="round">'+a+'</svg>'));
 const meta=root.querySelector('.settings-meta'),note=$('settings-notice');
 const moduleLabel=add(rail,'cp-label');rail.prepend(moduleLabel);rail.append(meta);
 const overview=add(root,'cp-overview');root.prepend(overview);overview.append(note);
 const sentinel=add(root,'cp-flight-sentinel');sentinel.setAttribute('aria-hidden','true');
 overview.after(sentinel,flight);
 const version=add(rail,'cp-version');rail.insertBefore(version,meta);
 const tabs=all('.seg-btn',nav),cards=SETTINGS_ANCHOR_IDS.map($);
 cells.forEach((cell,i)=>{
  cell.setAttribute('role','button');cell.tabIndex=0;cell.setAttribute('aria-controls',cards[i].id);
  cell.onclick=()=>window.abCompare.go(i);
  cell.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.abCompare.go(i)}});
 });
 const panel=add(root,'cp-panel');panel.append(...cards);
 const sticky=$('cfg-sticky-bar'),review=add(sticky.firstElementChild,'cp-review');sticky.firstElementChild.prepend(review);
 const sub=add(root.querySelector('.test-bar'),'cp-scope','<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>');
 $('btn-test-conn').after(sub);
 all('i',sub).forEach((el,i)=>el.style.animationDelay=35*i+'ms');
 const mode=all('.provider-card');mode.forEach(m=>{
  m.setAttribute('role','button');m.tabIndex=0;
  if(m.dataset.provider)m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();m.click()}});
 });
 const accordion=$('tuning-details'), body=accordion.querySelector('.accordion-body'),grid=body.querySelector('.form-grid');
 const instrument=add(body,'cp-inspector');
 const title=add(instrument,'cp-title'),display=add(instrument,'cp-display'),caption=add(instrument,'cp-caption'),desc=add(instrument,'cp-explain'),legend=add(instrument,'cp-legend');
 instrument.append($('btn-reset-tuning'));
 grid.classList.add('cp-rack');
 const groups=[['上下文处理','Context',0],['判断策略','Decision rules',2],['执行控制','Execution',4],['超时控制','Timeouts',5]].map(([cn,en,i],n)=>{
  const row=$('rng-'+TUNE_KEYS[i]).closest('.form-field'),head=add(grid,'cp-group',icon(n+6)+'<span></span>');
  grid.insertBefore(head,row);return {cn,en,head}
 });
 let section=0,focusKey='minConfidence',pending=false;
 const format=(k,v)=>['minConfidence','minMargin'].includes(k)?Number(v).toFixed(2):String(v);
 const tune=TUNE_KEYS.map(k=>{
  const rng=$('rng-'+k),num=$('inp-'+k),row=rng.closest('.form-field'),line=rng.parentElement,label=row.querySelector('.form-label');
  row.classList.add('cp-control');row.dataset.param=k;
  const hint=$('desc-tune-'+k);rng.setAttribute('aria-describedby',hint.id);num.setAttribute('aria-describedby',hint.id);
  const link='lbl-tune-'+k;num.setAttribute('aria-labelledby',link);rng.setAttribute('aria-labelledby',link);label.htmlFor=num.id;
  const delta=add(label,'cp-delta');
  const track=add(line,'cp-track');track.prepend(rng);line.prepend(track);
  const scale=add(track,'cp-scale');
  scale.setAttribute('aria-hidden','true');
  const marks=Math.floor((+rng.max-Number(rng.min))/Number(rng.step)+.00001);
  const spacing=marks<14?1:marks<=30?3:5;

  for(let ix=0;ix<=marks;ix++){
   const tick=add(scale,ix%spacing===0?'cp-major':'cp-minor','','i');
   tick.style.left=(100*ix*Number(rng.step)/(+rng.max-Number(rng.min)))+'%';
  }
  const pct=v=>100*(v-Number(rng.min))/(Number(rng.max)-Number(rng.min));
  const marker=add(track,'cp-default');marker.style.left=pct(AB_DEFAULTS[k])+'%';
  const reset=add(line,'cp-restore',icon(3),'button');reset.type='button';
  reset.onclick=()=>{num.value=AB_DEFAULTS[k];num.dispatchEvent(new Event('input',{bubbles:true}));};
  const focus=()=>{focusKey=k;paintInstrument();window.abCompare?.draw()};
  row.addEventListener('focusin',focus);row.addEventListener('pointerdown',focus);
  return {k,rng,num,row,marker,reset,delta,hint}
 });
 function enter(){sync();window.scrollTo({top:0,behavior:'instant'})}
 tabs.forEach((b,i)=>b.onclick=()=>window.abCompare.go(i));
 function translate(){
  window.abCompare?.localize();
  $('lbl-tune-maxDistillTokens').textContent=tr('单次最大蒸馏 tokens','Max distillation tokens');
  moduleLabel.textContent=tr('配置模块','Configuration');
  flight.setAttribute('role','group');flight.setAttribute('aria-label',tr('当前配置预览','Configuration preview'));
  tabs.forEach((b,i)=>{
   const txt=b.textContent;
   b.innerHTML=icon(i)+'<span></span><em>0'+(i+1)+'</em>';b.querySelector('span').textContent=txt;
  });
  groups.forEach(({cn,en,head})=>head.lastElementChild.textContent=tr(cn,en));
  for(const {k,marker,reset} of tune){
   const def=format(k,AB_DEFAULTS[k]);
   marker.title=tr('默认值 ','Default ')+def;
   reset.title=tr('恢复默认值 ','Reset to ')+def;reset.setAttribute('aria-label',$('lbl-tune-'+k).textContent+' · '+reset.title);
  }
  legend.innerHTML='<i></i>'+tr('默认值','Default')+'<b></b>'+tr('未保存的改动','Unsaved changes');
  for(const input of all('input:not([type=range]),select')){
   const label=input.closest('.form-field,.toggle-row,.decision-toggle-banner')?.querySelector('.toggle-title,.form-label');
   if(label&&!input.hasAttribute('aria-labelledby'))input.setAttribute('aria-label',(label.firstElementChild||label).textContent)
  }
 }
 function paintInstrument(){
  const k=focusKey, el=$('inp-'+k), val=Number(el.value),off=el.disabled;
  for(const t of tune)t.row.classList.toggle('cp-active',k===t.k);
  title.innerHTML=icon(4)+'<span>'+tr('参数示意','Parameter preview')+'</span><small>'+tr('示例数据','SAMPLE')+'</small>';
  caption.textContent=$('lbl-tune-'+k).textContent;
  desc.textContent=$('desc-tune-'+k).textContent;
  const empty=off||!el.value||el.validity.rangeOverflow||el.validity.rangeUnderflow;
  if(empty){display.textContent=off?tr('判断型 AI 已关闭','Decision AI is off'):tr('请填写范围内的数值','Enter a value in range');return}
  let bars=[],head='',foot='',threshold=0;
  if(k==='minConfidence'||k==='minMargin'){
   const conf=+$('inp-minConfidence').value,gap=+$('inp-minMargin').value,isC=k==='minConfidence';
   if(['minConfidence','minMargin'].some(key=>{let n=$('inp-'+key);return !n.value||n.validity.rangeOverflow||n.validity.rangeUnderflow})){display.textContent=tr('请检查两项判断参数','Check both thresholds');return}
   threshold=isC?conf*100:gap*200;
   head=tr(isC?'置信度 ≥ ':'分差 ≥ ',isC?'Confidence ≥ ':'Margin ≥ ')+format(k,val);
   bars=[[.91,.38],[.78,.21],[.65,.12]].map(([c,g])=>{
    const pass=c>=conf&&g>=gap,score=isC?c:g;
    return [score.toFixed(2),score*(isC?100:200),pass?tr('自动执行','Execute'):tr('存疑交回','Handoff'),pass]
   });
   foot=tr(isC?'对应分差为 0.38、0.21、0.12。':'对应置信度为 0.91、0.78、0.65。',isC?'Margins: 0.38, 0.21, 0.12. ':'Confidence: 0.91, 0.78, 0.65. ')+tr('示例仅演示两个阈值同时满足时的结果。','Only these two thresholds are illustrated.');
  }else{
   const timeout=k.endsWith('Ms'),steps=k==='defaultMaxSteps',tokens=k==='maxDistillTokens';
   const unit=timeout?' s':tokens?' tokens':steps?tr(' 步',' steps'):tr(' 个',' items');
   const fmt=v=>(timeout?+(v/1000).toFixed(3):v)+unit;
   head=tr(timeout?'等待上限 ':'上限 ',timeout?'Timeout ':'Limit ')+fmt(val);
   threshold=val*100/+el.max;
   bars=(timeout?[4000,9000,17000]:tokens?[1400,3400,5200]:steps?[4,8,16]:[48,96,196]).map(v=>[fmt(v),100*v/+el.max,v<=val?tr('范围内','Within'):tr('超出','Over'),v<=val]);
   foot=tr('比较三组示例与当前设置的上限。','Compares three samples with the selected limit.');
  }
  if(!display.querySelector('.cp-bars'))display.innerHTML='<strong></strong><div class="cp-bars">'+('<div class="cp-bar"><span></span><div><i></i><b></b></div><span></span></div>').repeat(3)+'</div><small></small>';
  display.style.setProperty('--sample-width',Math.max(...bars.map(b=>b[0].length))+'ch');
  display.querySelector('strong').textContent=head;
  display.querySelector('small').textContent=foot;
  all('.cp-bar',display).forEach((bar,i)=>{
   const [name,pct,status,ok]=bars[i];
   bar.classList.toggle('cp-over',!ok);bar.firstElementChild.textContent=name;
   bar.lastElementChild.textContent=status;
   bar.querySelector('i').style.width=pct+'%';bar.querySelector('b').style.left=threshold+'%';
  });
 }

 function sync(){
  const c=serverConfig;if(!c)return;
  const browser=c.browser||{},enabled=$('inp-decision-enabled').checked;
  const fields=[
   [0,'decision-enabled',c.decisionEnabled!==false],[0,'model',c.model||''],[0,'base-url',c.baseUrl||''],
   [1,'channel',browser.channel||'auto'],[1,'profile-dir',browser.profileDir||''],[1,'cdp-url',browser.cdpUrl||''],
   [1,'bridge-port',browser.extensionBridgePort||19384],[1,'headed',!browser.headless],[1,'keep-open',browser.keepOpenOnExit!==false]
  ];
  const count=[+(getSelectedProvider()!==c.provider),+(getSelectedBrowserMode()!==(browser.mode||'managed')),0];
  for(const [i,id,base] of fields){
   const el=$('inp-'+id),now=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value.trim();
   count[i]+=Number(now!==base);el.classList.toggle('cp-edited',now!==base);
  }
  for(const {k,row,num,rng,delta,reset} of tune){
   const prev=c.tuning[k],diff=num.value===''||prev!==Number(num.value);
   count[2]+=+diff;row.classList.toggle('cp-modified',diff);
   delta.textContent=diff?format(k,prev)+' → '+(num.value||'—'):'';
   reset.disabled=num.disabled||(+num.value===AB_DEFAULTS[k]&&num.value!=='');
   // Match the numeric readout even when a sample falls between native range stops.
   const pct=100*Math.min(1,Math.max(0,(Number(num.value)-Number(rng.min))/(Number(rng.max)-Number(rng.min))));
   rng.style.setProperty('--pct',pct+'%');rng.parentElement.style.setProperty('--current',pct+'%');
   rng.setAttribute('aria-valuetext',num.value);
  }
  const n=count.reduce((a,b)=>a+b,0),pendingKey=!!$('inp-api-key').value.trim();
  tabs.forEach((b,i)=>{
   const isDirty=!!count[i]||(i===0&&pendingKey);
   b.classList.toggle('cp-dirty',isDirty);
   cells[i].classList.toggle('cp-dirty',isDirty);
  });
  for(const m of mode){
   m.setAttribute('aria-pressed',String(m.classList.contains('selected')));
   if(m.dataset.provider){m.tabIndex=enabled?0:-1;m.setAttribute('aria-disabled',String(!enabled))}
  }
  if(!n&&dirty)setDirty(false);

  const msg=[n?tr(n+' 项待保存',n+(n===1?' change':' changes')):'',pendingKey?tr('密钥待确认','Key pending'):''].filter(Boolean).join(' · ');
  version.textContent=n?msg:pendingKey?tr('密钥待确认','Key pending'):tr('无待保存改动','No pending changes');
  version.classList.toggle('cp-changed',!!n||pendingKey);
  review.textContent=msg;
  const ext=getSelectedBrowserMode()==='extension';
  const name=$('inp-model').value.trim();
  const minConf=Number($('inp-minConfidence').value),maxSteps=$('inp-defaultMaxSteps').value||'5';
  const states=[
   [tr('判断型 AI','Decision AI'),({'gemini-decision-1':'Gemini Decision 1','jev-latest':'TypeSafe JEV'})[name]||name||tr('默认模型','Default model'),enabled?tr('已启用','Enabled'):tr('已关闭','Off'),enabled],
   [tr('浏览器引擎','Browser engine'),ext?tr('当前浏览器','Current browser'):$('inp-channel').selectedOptions[0]?.textContent||'Auto',ext?tr('插件模式','Extension'):tr('独立浏览器','Managed'),true],
   [tr('执行策略','Execution policy'),count[2]?tr('已自定义 '+count[2]+' 项',count[2]+' custom'):tr('默认校准','Calibrated'),enabled?tr('置信度 '+(Number.isFinite(minConf)?minConf.toFixed(2):'0.70')+' · '+maxSteps+' 步','Conf '+(Number.isFinite(minConf)?minConf.toFixed(2):'0.70')+' · '+maxSteps+' steps'):tr('双层直通 · '+maxSteps+' 步','2-layer · '+maxSteps+' steps'),true]
  ];
  cells.forEach((e,i)=>{const [title,v,detail,on]=states[i];e.querySelector('small').textContent=title;e.querySelector('strong').textContent=v;e.querySelector('strong').title=v;e.querySelector('span').textContent=detail;e.classList.toggle('cp-off',!on)});
  paintInstrument();window.abCompare?.draw();
 }
 function schedule(){if(!pending){pending=true;queueMicrotask(()=>{pending=false;sync()})}}
 window.abPanel={enter,schedule,sync};
 const clearTest=()=>{$('test-conn-result').classList.add('hidden');$('test-conn-hint').classList.add('hidden');sub.classList.remove('cp-sent')};
 root.addEventListener('input',e=>{
  if(e.target.closest('#sec-provider-card'))clearTest();
  const field=e.target.closest('[data-param]');if(field)focusKey=field.dataset.param;
  schedule()
 });
 root.addEventListener('click',e=>{
  if(e.target.closest('[data-provider],#btn-discard,#btn-save-config,#btn-cancel-key'))clearTest();
  if(e.target.closest('#btn-test-conn')){
   sub.classList.remove('cp-sent');void sub.offsetWidth;sub.classList.add('cp-sent');
  }
  schedule()
 });
 new MutationObserver(()=>{translate();clearTest();sync()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.abCompare=(()=>{
  const box=add(root,'ln-board','','aside'),header=add(box,'ln-head'),heading=add(header,'ln-heading'),run=add(header,'ln-run','','button');
  const presets=add(box,'ln-presets'),canvas=add(box,'ln-graph'),foot=add(box,'ln-foot'),message=add(foot,'ln-result'),why=add(foot,'ln-why');
  const steps=add(box,'ln-steps'),sampleLabel=add(box,'ln-label');
  const intro=add(cards[2],'ln-intro');accordion.querySelector('summary').after(intro);
  const jump=add(root,'ln-jump','','button');jump.onclick=()=>{box.scrollIntoView({block:'start',behavior:'instant'})};
  const replay=add(box,'ln-back','','button');replay.onclick=()=>panel.scrollIntoView({block:'start'});
  let active=false, timer=0, frame=-1, preset=0, last='', lastConfig='',previousSection=-1;
  const items=[0,1].map(i=>{
   const b=add(presets,'','','button');b.type='button';b.onclick=()=>{preset=i;stop();draw()};return b
  });
  const t=tr, num=k=>Number($('inp-'+k).value), checked=k=>$('inp-'+k).checked;
  function localize(){
   intro.innerHTML='<strong>'+t('仅建议专业用户调整','For advanced users')+'</strong><span>'+t('默认值已针对常见场景调至最优，非专业用户建议保持默认值。','Defaults are optimized for typical use. Keep them unchanged unless you need advanced tuning.')+'</span>';
   items[0].textContent=t('常规匹配','Standard');items[1].textContent=t('候选接近','Close scores');
   jump.textContent=t('查看联动 ↓','View flow ↓');replay.textContent=t('↑ 返回参数','↑ Parameters');
   stop();last='';draw();
  }
  function activate(on){
   active=on;stop();last='';root.classList.toggle('ln-on',on);
   if(on)section=0;
   ended=false;layout(on);
  }
  function stop(){clearTimeout(timer);timer=0;frame=-1}
  function sample(){
   const enabled=checked('decision-enabled'),limit=Math.min(5,Math.floor(num('defaultMaxSteps')));
   const score=preset?.62:.78,runner=preset?.50:.19,margin=Math.round((score-runner)*100)/100;
   const valid=tune.every(({num:n})=>n.disabled||(n.value!==''&&!n.validity.rangeOverflow&&!n.validity.rangeUnderflow));
   const timed=num('actionTimeoutMs')<5000,wait=num('decisionTimeoutMs')<6000;
   const enough=score>=num('minConfidence')&&margin>=num('minMargin');
   const issue=!valid?'invalid':timed?'action':limit<4?'limit':!enabled?'off':wait?'timeout':!enough?'low':limit===4?'limit':'done';
   const end=!valid?0:timed?2:Math.min(limit,['off','timeout','low'].includes(issue)?4:5);
   return {enabled,valid,score,runner,margin,limit,issue,end,ai:enabled&&end>=4,pass:end>=4&&!['off','timeout','low'].includes(issue)}
  }
  function path(d,tone='',key=''){
   return '<path class="line '+tone+'" data-link="'+key+'" d="'+d+'" marker-end="url(#ln-'+(tone.includes('muted')?'muted':tone.includes('amber')?'amber':'mint')+')"/>'
  }
  function node(x,y,w,txt,sub,kind='',key=''){
   return '<g class="ln-node '+kind+'" data-node="'+key+'" transform="translate('+x+' '+y+')"><rect width="'+w+'" height="47" rx="9"/><text x="'+w/2+'" y="19">'+txt+'</text><text class="sub" x="'+w/2+'" y="36">'+sub+'</text></g>'
  }
  function label(x,y,txt,cls=''){return '<text class="tag '+cls+'" x="'+x+'" y="'+y+'">'+txt+'</text>'}
  const svgStart='<svg role="img" viewBox="0 0 460 392" text-anchor="middle" xmlns="http://www.w3.org/2000/svg"><defs>'+['mint','amber','muted'].map(c=>'<marker id="ln-'+c+'" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" class="arr-'+c+'"/></marker>').join('')+'</defs>';
  function engine(s){
   const {enabled,score,runner,margin,issue,limit,end,ai,pass}=s;
   const off=issue==='off',idx=frame<0?end:frame+1,atMiss=frame<0?end>=4:idx===4,failed=atMiss&&!pass;
   const anim=frame>=0?' live':'',used=atMiss&&ai;
   const extra=section!==2?'':focusKey==='defaultMaxSteps'?'queue':focusKey==='actionTimeoutMs'?'check':focusKey.startsWith('max')?'dom':'ai';
   const hi=k=>extra===k?' selected':'';
   const j=String(Math.min(num('maxDistillTokens'),4200)),m=Math.min(num('maxCandidates'),150);
   const executed=frame<0||idx!==4;
   const term=frame>=0&&idx<end?t('继续下一步','Next step'):issue==='invalid'?t('待调整','Check input'):issue==='done'?t('完成回执','Completed'):issue==='limit'?t('本轮已达上限','Step limit'):issue==='action'?t('操作超时','Timeout'):issue==='timeout'?t('接口超时','Decision timeout'):t('存疑交回','Handoff');
   const amber=failed||issue==='action'&&idx===2||frame<0&&issue==='action';
   const flowToAI=used?'amber'+anim:'muted';
   let html=svgStart+
    path('M146 53V71',anim)+path('M146 119V139',anim)+
    path('M146 187V215',executed?anim:'muted','match')+
    path('M146 263V282',executed?anim:'muted')+
    path('M146 330V342',failed&&frame>=0?'muted':amber&&!failed?'amber'+anim:anim)+
    path('M46 306H26Q9 306 9 292V106Q9 95 26 95H45',idx<end||frame<0&&end>1?'loop'+anim:'muted','loop')+
    label(30,208,t('下步','Next'))+
    label(198,205,t('命中','Hit'))+
    node(46,6,200,t('主 AI · 一次下发','Main AI · One call'),'browser_run_steps','main','main')+
    node(46,72,200,t('本地多步任务队列','Local task queue'),t('本轮队列 ','Queued ')+(s.valid?limit:'—')+t(' / 5 步',' / 5 steps'),hi('queue'),'queue')+
    node(46,140,200,t('本地 DOM 蒸馏','Local DOM distillation'),m+t(' 个候选',' candidates')+' · '+j+' tokens',hi('dom'),'dom')+
    node(46,216,200,t('确定性直通','Deterministic path'),t('规则唯一命中 · 零 AI','Unique match · No AI'),executed?'':'muted','direct')+
    node(46,283,200,t('执行与状态校验','Execute and verify'),t('操作超时 ','Timeout ')+num('actionTimeoutMs')/1000+' s',(failed&&frame>=0?'muted':issue==='action'?'warn':'')+hi('check'),'check')+
    node(46,343,200,t('汇总并返回主 AI','Return to main AI'),term,amber?'warn':'main','receipt');
   if(enabled){
    html+=path('M246 163H358Q369 163 369 174V215',flowToAI,'fallback')+
      label(344,152,t('规则未命中','No rule match'),'gold')+
      path('M369 263V294Q369 306 357 306H247',used&&pass?anim:'muted','accept')+
      label(310,296,t('返回单选','Resolved'))+
      path('M416 263V354Q416 366 404 366H247',used&&!pass?'amber'+anim:'muted','reject')+
      label(351,356,issue==='timeout'?t('判断超时 · 报错','Timeout · Error'):t('不可判断 · 交回','Uncertain · Handoff'),'gold')+
      node(294,216,150,t('判断型 AI','Decision AI'),issue==='timeout'?t('判断超时','Timed out'):score.toFixed(2)+' / '+runner.toFixed(2),(used?'warn':'')+hi('ai'),'ai')+
      node(294,72,150,t('判断阈值','Thresholds'),num('minConfidence').toFixed(2)+' / Δ '+num('minMargin').toFixed(2),'neutral','limits');
   }else{
    html+=path('M246 163H268Q278 163 278 173V356Q278 366 268 366H247',off&&(frame<0||idx===4)?'amber'+anim:'muted','bypass')+
     '<g text-anchor="start" class="ln-bypass-label">'+
      label(289,259,t('规则未命中','No rule match'),'gold')+
      label(289,278,t('直接存疑交回','Direct handoff'),'gold')+'</g>';
   }
   return html+'</svg>'
  }
  const taskNames=()=>[t('打开网页','Open'),t('填写搜索','Type'),t('点击搜索','Search'),t('选择结果','Select'),t('提取信息','Read')];
  function explain(s){
   const {score,margin,issue,end}=s;
   const detail={
    invalid:t('请将参数调整到允许范围内','Check the allowed range'),
    off:t('第 4 步规则未命中，跳过判断型 AI，直接存疑交回。','Step 4 bypasses the disabled model and goes straight to handoff.'),
    timeout:t('第 4 步示例需等待 6 秒，超过判断接口超时上限，返回服务不可用错误。','Step 4 needs 6 s, exceeding the decision timeout and returning a provider error.'),
    low:t('判断未通过，停在第 4 步，存疑交回主 AI。','Step 4 failed a threshold. Handed back to the main AI.'),
    action:t('第 2 步示例需等待 5 秒，操作超时，汇总异常。','Step 2 needs 5 s. Report the operation timeout.'),
    limit:t('本轮达到步数上限，剩余 '+(5-end)+' 步待下发。','Step limit reached. '+(5-end)+' steps remain.'),
    done:t('第 4 步由判断型 AI 选定目标，5 步全部完成。','Decision AI resolved step 4. All five steps completed.')
   };
   const check=t('置信度 ','Confidence ')+score.toFixed(2)+(score>=num('minConfidence')?' ≥ ':' < ')+num('minConfidence').toFixed(2)+t('，分差 ','. Margin ')+margin.toFixed(2)+(margin>=num('minMargin')?' ≥ ':' < ')+num('minMargin').toFixed(2);
   const hint=section===2?({
    maxDistillTokens:t('示例输入 4200 tokens，保留 ','Sample of 4,200 tokens reduced to ')+fmtGroupedInt(Math.min(num('maxDistillTokens'),4200))+' tokens',
    maxCandidates:t('示例含 150 个候选，保留 ','From 150 candidates, keep ')+Math.min(num('maxCandidates'),150),
    defaultMaxSteps:t('主 AI 一次下发 5 步，当前上限为 ','Five requested steps. Current cap is ')+num('defaultMaxSteps'),
    decisionTimeoutMs:t('判断响应示例 6 秒，等待上限为 ','Sample response 6 s. Timeout ')+num('decisionTimeoutMs')/1000+' s',
    actionTimeoutMs:t('第 2 步耗时示例 5 秒，等待上限为 ','Sample step 2 takes 5 s. Timeout ')+num('actionTimeoutMs')/1000+' s'
   })[focusKey]:null;
   message.textContent=frame>=0?(frame+1)+' / 5 · '+taskNames()[frame]+' · '+(frame===3?(!s.enabled?t('直接交回','Direct handoff'):t('规则未命中','No rule match')):issue==='action'&&frame===1?t('操作超时','Operation timeout'):t('确定性直通','No AI needed')):detail[issue];
   why.textContent=!s.valid?'':!s.enabled?t('本地 DOM 蒸馏和多步轮次压缩仍然有效。','DOM distillation and step batching stay active.')+(hint&&!focusKey.startsWith('decision')?' '+hint:''):hint||(s.ai&&issue!=='timeout'?check:t('示例第 4 步遇到两个同名按钮。','Step 4 has two buttons with the same name.'));
  }

  function browser(){
   const ext=getSelectedBrowserMode()==='extension',visible=checked('headed'),keep=checked('keep-open'),cdp=!!$('inp-cdp-url').value.trim();
   const exit=frame===2;
   const name=ext?t('日常浏览器','Current browser'):$('inp-channel').selectedOptions[0]?.textContent||'Auto';
   const closed=exit&&!ext&&!keep&&!cdp;
   const mode=ext?t('伴侣扩展','Companion extension'):cdp?t('指定 CDP 地址','CDP endpoint'):t('独立 Profile','Dedicated profile');
   const status=closed?t('窗口已关闭','Closed'):ext?t('复用已登录的标签页','Existing signed-in tabs'):cdp?t('连接现有实例','Existing instance'):visible?t('显示窗口','Visible window'):t('后台运行','Headless');
   const kind=exit?'muted':frame>=0?'live':'';
   let h=svgStart+node(130,8,200,t('主 AI 客户端','Main AI client'),exit?t('模拟退出','Simulated exit'):'Codex / Claude',exit?'muted':'main')+
    path('M230 55V83',kind)+node(130,84,200,'AirBrowse',mode)+
    path('M230 131V173',closed?'muted':kind)+label(320,155,ext?'Port '+($('inp-bridge-port').valueAsNumber||'—'):cdp?'CDP':t('本机连接','Local connection'))+
    '<g class="ln-node '+(closed?'muted':'main')+'"><rect x="83" y="174" width="294" height="110" rx="11"/><path d="M83 198H377" class="line"/><g class="ln-dots"><circle cx="98" cy="186" r="3"/><circle cx="108" cy="186" r="3"/><circle cx="118" cy="186" r="3"/></g><text x="230" y="228">'+name+'</text><text class="sub" x="230" y="251">'+status+'</text></g>';
   h+=path('M230 284V335',closed?'muted':kind)+node(130,336,200,t('本机网络','Local network'),t('跟随系统','System default'));
   message.textContent=ext?t('通过本地伴侣扩展接管日常浏览器。','Connect via the local companion extension.'):cdp?t('通过 CDP 连接指定的浏览器实例。','Connect to the specified instance over CDP.'):visible?t('在独立窗口中执行浏览器操作。','Actions run in a dedicated browser window.'):t('后台执行，不显示浏览器窗口。','Headless mode hides the browser window.');
   why.textContent=ext?t('使用已有登录态，实际连接请查看扩展状态。','Uses existing sessions. See the extension status for connectivity.'):cdp?t('使用已有实例，窗口行为取决于该实例。','Window behavior depends on the existing instance.'):keep?t('退出 AI 客户端后保留浏览器。','Keep the browser after the AI client exits.'):t('退出 AI 客户端后关闭浏览器。','Close the browser when the AI client exits.');
   return h+'</svg>';
  }
  let ended=false;
  function draw(){
   if(!active)return;
   const view=section===1,s=sample();
   const key=JSON.stringify([lang,section,preset,checked('decision-enabled'),getSelectedProvider(),getSelectedBrowserMode(),checked('headed'),checked('keep-open'),$('inp-channel').value,!!$('inp-cdp-url').value.trim(),$('inp-bridge-port').valueAsNumber,tune.map(a=>a.num.value)]);
   if(key!==lastConfig){stop();ended=false;lastConfig=key}
   const signature=key+'|'+focusKey+'|'+frame+'|'+ended;
   if(last===signature)return;
   last=signature;
   if(previousSection!==section){previousSection=section;box.classList.toggle('ln-browser',view)}
   const names=view?[t('启动','Start'),t('连接','Connect'),t('退出','Exit')]:taskNames(),max=view?3:s.end;
   updateLinkedLabel();heading.textContent=view?t('浏览器连接','Browser connection'):section===2?t('调优效果 · 执行链路','Tuning · Execution flow'):t('任务执行链路','Execution flow');
   run.textContent=timer?t('停止','Stop'):ended?t('重新演示','Replay'):t('模拟执行','Run demo');
   run.disabled=!view&&!s.valid;run.classList.toggle('ln-stop',!!timer);
   items.forEach((b,i)=>{b.classList.toggle('ln-chosen',preset===i);b.setAttribute('aria-pressed',String(preset===i));b.disabled=!s.enabled||!s.ai});
   canvas.innerHTML=view?browser():engine(s);
   if(!view)explain(s);
   canvas.firstChild.setAttribute('aria-label',heading.textContent+' · '+message.textContent);
   steps.innerHTML=names.map((n,i)=>'<span class="'+(i>=max?'ln-future':i===frame?'ln-here':frame>i||ended?(i===max-1&&!view&&!['done','limit'].includes(s.issue)?'ln-past ln-fail':'ln-past'):'')+'"><b>0'+(i+1)+'</b>'+n+'</span>').join('');
   sampleLabel.textContent=t('本地示例 · 不调用模型或浏览器','Illustration only · No live calls');
  }
  function advance(){
   const max=section===1?3:sample().end;
   frame++;
   if(frame>=max){stop();ended=true;if(section===1)frame=2}
   else timer=setTimeout(advance,frame===3?1800:1100);
   draw()
  }
  run.onclick=()=>{if(timer){stop();ended=false;draw()}else{stop();ended=false;advance()}};
  // Scroll-linked navigation.
  const topbar=document.querySelector('.topbar');
  const compact=matchMedia('(max-width:759px)');
  const preview=add(root,'ln-preview-dialog','','dialog');
  const closeButton=add(preview,'ln-close','×','button');
  const closePreview=()=>{if(preview.open)preview.close();if(box.parentElement===preview)root.append(box)};
  closeButton.onclick=closePreview;
  preview.addEventListener('close',()=>{if(box.parentElement===preview)root.append(box)});
  preview.addEventListener('click',e=>{if(e.target===preview)closePreview()});
  jump.onclick=()=>{if(!active||!compact.matches)return;preview.append(box);preview.showModal();preview.scrollTop=0};
  replay.onclick=closePreview;
  cards.forEach((c,i)=>add(c,'ln-index','0'+(i+1)+' / 03','span'));
  let tick=0,editing=-1,isStuck=false;
  function barTop(){
   return ['sticky','fixed'].includes(getComputedStyle(topbar).position)?Math.ceil(topbar.getBoundingClientRect().height):0
  }
  function updateStuck(top){
   if(!active||compact.matches){
    if(isStuck){isStuck=false;flight.classList.remove('is-stuck')}
    return;
   }
   const sTop=sentinel.getBoundingClientRect().top;
   const next=isStuck?(sTop<top+6):(sTop<top-4);
   if(next!==isStuck){isStuck=next;flight.classList.toggle('is-stuck',isStuck)}
  }
  function measure(){
   const top=barTop();
   updateStuck(top);
   const navH=compact.matches?rail.offsetHeight:(flight.offsetHeight+14);
   const base=top+navH;
   root.style.setProperty('--ln-top',top+'px');
   root.style.setProperty('--ln-pin',base+'px');
   root.style.setProperty('--ln-save',sticky.offsetHeight+'px');
   return base
  }
  function mark(i){
   section=i;
   tabs.forEach((b,j)=>{
    b.classList.toggle('active',j===i);
    b.setAttribute('aria-pressed',String(j===i));
    b.setAttribute('aria-controls',cards[j].id);
    if(active&&j===i)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
   });
   cells.forEach((c,j)=>{
    c.classList.toggle('is-active',j===i);
    if(active&&j===i)c.setAttribute('aria-current','location');else c.removeAttribute('aria-current');
   });
   draw();
  }
  function syncPosition(){
   tick=0;
   if(!active||root.classList.contains('hidden')||preview.open)return;
   const y=measure();
   if(editing>=0){if(editing!==section)mark(editing);return}
   const room=innerHeight-y-sticky.offsetHeight;
   const line=y+Math.max(26,Math.min(room*.32,245));
   let idx=0;
   for(let i=1;i<cards.length;i++){
    if(cards[i].getBoundingClientRect().top<=line)idx=i;
   }
   if(scrollY>0&&Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-1&&cards[2].getBoundingClientRect().top<innerHeight-sticky.offsetHeight)idx=2;
   if(idx!==section)mark(idx);
  }
  function queuePosition(){
   if(active&&!tick)tick=requestAnimationFrame(syncPosition)
  }
  function go(i,instant=false){
   if(!active)return;
   editing=-1;
   if(i===2)accordion.open=true;
   const top=(!compact.matches&&i===0)?0:(window.scrollY+cards[i].getBoundingClientRect().top-measure());
   const behavior=instant||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';
   if(instant||Math.abs(top-scrollY)<1)mark(i);
   window.scrollTo({top:Math.max(0,top),behavior});
   queuePosition()
  }
  function layout(on){
   editing=-1;closePreview();
   if(on){
    cards.forEach(c=>c.hidden=false);

    rail.append(jump);
    mark(section);queuePosition()
   }else{
    isStuck=false;flight.classList.remove('is-stuck');
    root.append(jump);
    tabs.forEach(b=>b.removeAttribute('aria-current'));
    cells.forEach(c=>{c.classList.remove('is-active');c.removeAttribute('aria-current')});
   }
  }
  function updateLinkedLabel(){
   const text=section===1?t('浏览器连接','Browser connection'):section===2?t('调优效果','Tuning preview'):t('执行链路','Task flow');
   jump.textContent=text+' ↗';
   preview.setAttribute('aria-label',text);
   closeButton.setAttribute('aria-label',t('关闭预览','Close preview'));
  }
  // An input near the bottom of the screen can be used before its heading reaches the scroll threshold.
  function followControl(e){
   if(!active||!e.target.closest('input,select,button,label,[role=button],summary'))return;
   const i=cards.findIndex(c=>c.contains(e.target));
   editing=i;
   if(i>=0&&i!==section)mark(i)
  }
  for(const ev of ['focusin','pointerdown','input'])panel.addEventListener(ev,followControl);
  window.addEventListener('scroll',()=>{editing=-1;queuePosition()},{passive:true});
  window.addEventListener('resize',queuePosition,{passive:true});
  compact.addEventListener('change',()=>{closePreview();queuePosition()});
  const sizeObserver=new ResizeObserver(queuePosition);
  [topbar,rail,flight,sticky,...cards].forEach(item=>sizeObserver.observe(item));


  const api={localize,activate,draw,go};
  const fromLink=()=>{
   const hash=location.hash;
   if(!['#settings','#tuning','#linked','#linked-tuning'].includes(hash))return;
   switchTab('settings');
   if(hash==='#tuning'||hash==='#linked-tuning')go(2,true);
  };
  window.addEventListener('hashchange',fromLink);
  window.addEventListener('load',fromLink,{once:true});
  return api
 })();


 translate();sync();
})();


/* === ab-system === */
(()=>{
 const el=id=>document.getElementById(id), zh=()=>lang==='zh-CN';
 const icon=(d,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const paths={
  feedback:'M6 4H18Q21 4 21 7V15Q21 18 18 18H11L6 22V18Q3 18 3 15V7Q3 4 6 4Z M8 9H16M8 13H13',
  star:'M12 2.5L15 8.7L22 9.6L17 14.5L18.2 21.4L12 18.1L5.8 21.4L7 14.5L2 9.6L9 8.7Z',
  close:'M6 6L18 18M6 18L18 6',tune:'M3 7H6M12 7H21M3 17H12M18 17H21M6 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  monitor:'M4 4H20Q22 4 22 6V15Q22 17 20 17H4Q2 17 2 15V6Q2 4 4 4M8 21H16M12 17V21M3 8H21',
  engine:'M3 4H21V10H3ZM3 14H21V20H3ZM6 7h1m-1 10h1',
  node:'M12 2L21 7V17L12 22L3 17V7ZM8 15V10L12 8L16 10V15',
  license:'M6 3H18V14H6ZM8 7H16M8 10H12M9 14V22L12 20L15 22V14',
  qr:'M3 3H9V9H3ZM15 3H21V9H15ZM3 15H9V21H3ZM15 15H17V17H15ZM21 15V17M15 21H17M21 21H21.1',

  shield:'M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5ZM9 12L11 14L15 10'
 };
 const dock=document.createElement('aside'),dialog=document.createElement('dialog'),star=el('floating-star-wrap'),msg=el('fb-message'),feedback=el('sec-feedback-card');
 dock.id='sys-dock';
 dock.innerHTML='<button type="button" id="sys-feedback" aria-haspopup="dialog" aria-controls="sys-dialog"></button>';
 dock.append(star);
 dialog.id='sys-dialog';
 dialog.setAttribute('aria-labelledby','fb-title');dialog.setAttribute('aria-describedby','fb-desc');
 dialog.append(feedback);
 document.body.append(dock,dialog);
 el('sec-ui-title').insertAdjacentHTML('beforebegin','<span class="sys-tune">'+icon(paths.tune)+'</span>');
 el('fb-title').insertAdjacentHTML('beforebegin','<div class="sys-chat">'+icon(paths.feedback,22)+'</div><button type="button" id="sys-close">'+icon(paths.close,20)+'</button>');
 msg.insertAdjacentHTML('afterend','<div class="sys-notes"><span>'+icon(paths.shield,15)+'<span id="sys-hint"></span></span><span id="sys-count"></span></div>');
 el('btn-fb-submit').insertAdjacentHTML('beforebegin','<button type="button" class="btn" id="sys-cancel"></button>');
 el('fb-status').setAttribute('role','status');
 for (const [key,target] of [['msg','message'],['cat','category'],['contact','contact']]) el('fb-'+key+'-label').htmlFor='fb-'+target;
 function count(){el('sys-count').textContent=Array.from(msg.value).length+(zh()?' 字':' chars')}
 const saveBar=el('cfg-sticky-bar');
 const alignDock=()=>dock.style.setProperty('--save-height',saveBar.offsetHeight+'px');
 new ResizeObserver(alignDock).observe(saveBar);
 alignDock();
 function localize(){
  const cn=zh();
  const button=(id,svg,label,short)=>{
   const b=el(id);b.title=label;b.setAttribute('aria-label',label);
   b.innerHTML=icon(svg)+'<span>'+label+'</span><small>'+short+'</small>';
  };
  button('sys-feedback',paths.feedback,cn?'反馈与建议':'Feedback',cn?'反馈与建议':'Feedback');
  button('about-star-btn',paths.star,cn?'去 GitHub 点 Star':'Star on GitHub','GitHub Star');
  el('about-star-btn').querySelector('svg').insertAdjacentHTML('beforeend',
   [[-17,-5,1.15],[16,-9,.94],[14,9,.68]].map(([x,y,k])=>
    '<g transform="translate('+(12+x)+' '+(12+y)+') scale('+k+')"><path class="star-fleck" style="--sx:'+x+'px;--sy:'+y+'px" d="M0 -4Q.55 -.6 3.6 0Q.55 .55 0 4Q-.55 .6 -3.6 0Q-.55 -.55 0 -4Z"/></g>'
   ).join(''));
  el('sys-close').setAttribute('aria-label',cn?'关闭':'Close');
  el('sys-cancel').textContent=cn?'取消':'Cancel';
  el('sys-hint').textContent=cn?'请勿填写密钥、密码等敏感信息':'Keep keys and passwords private.';
  for(const [i,item] of [...el('about-info-list').children].slice(0,4).entries()){
   item.querySelector('.about-info-k')?.insertAdjacentHTML('afterbegin',icon(paths[['monitor','engine','node','license'][i]],16))
  }
  el('about-social-row').querySelectorAll('summary').forEach(item=>item.insertAdjacentHTML('beforeend',icon(paths.qr,15)));
  decorateProducts(cn);count();
 }
 const trigger=el('sys-feedback');
 const starLink=el('about-star-btn');
 starLink.addEventListener('click',()=>starLink.classList.add('star-visited'));
 trigger.onclick=()=>{
  const targetLocale=zh()?'zh-CN':'en-US';
  if(fbConfig && fbConfigLocale===targetLocale)el('fb-status').classList.add('hidden');
  dialog.showModal();dialog.scrollTop=0;msg.focus({preventScroll:true});count();
  if(!fbConfig || fbConfigLocale!==targetLocale)loadFeedbackConfig(false);
 };
 el('sys-close').onclick=el('sys-cancel').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{trigger.focus({preventScroll:true})});
 let outside=false;
 dialog.onpointerdown=e=>{outside=e.target===dialog};
 dialog.onclick=e=>{if(outside&&e.target===dialog)dialog.close()};
 msg.addEventListener('input',()=>{count();el('fb-status').classList.add('hidden')});
 el('fb-contact').addEventListener('input',()=>{el('fb-status').classList.add('hidden')});
 el('fb-category').addEventListener('change',()=>{el('fb-status').classList.add('hidden')});
 setTimeout(()=>{if(!fbConfig)loadFeedbackConfig(false)},800);
 new MutationObserver(count).observe(el('fb-status'),{childList:true});
 const qrs=el('about-social-row');
 function closeSocial(except){qrs.querySelectorAll('details[open]').forEach(d=>{if(d!==except)d.open=false})}
 document.addEventListener('click',e=>closeSocial(e.target.closest('details.social-qr')));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSocial()});

 const art={
  prompulse:'<g transform="rotate(-10 47 40)"><rect x="12" y="8" width="69" height="46" rx="9" opacity=".17"/><path d="M22 18H57M22 26H41" stroke="currentColor" stroke-width="3" opacity=".55"/></g><g transform="rotate(7 70 42)"><path d="M44 19H94Q103 19 103 28V50Q103 59 94 59H64L50 69V59H44Q35 59 35 50V28Q35 19 44 19"/><path d="M45 33L52 39L45 45M57 45H66" fill="none" stroke="var(--paper)" stroke-width="3"/><path d="M85 26Q86 36 96 37Q86 38 85 48Q84 38 74 37Q84 36 85 26" fill="var(--paper)"/></g>',
  noppima:'<g transform="rotate(-16 46 43)"><rect x="20" y="13" width="51" height="53" rx="6" opacity=".19"/><path d="M26 45L37 32L52 51H26" opacity=".45"/><circle cx="33" cy="24" r="4" opacity=".65"/></g><g transform="rotate(10 72 38)"><rect x="45" y="7" width="50" height="60" rx="7"/><path d="M55 23H71M55 33H83M55 42H80M55 51H73" stroke="var(--paper)" stroke-width="3"/><path d="M77 6V27L83 22L89 27V6" fill="var(--mint)"/></g>',
  kaluli:'<g transform="rotate(-16 54 38)"><rect x="13" y="13" width="76" height="45" rx="7" fill="var(--sys-gold)"/><rect x="21" y="20" width="14" height="10" rx="3" fill="var(--navy)" opacity=".45"/></g><g transform="rotate(10 72 44)"><path d="M38 21H100Q107 21 107 28V38A6 6 0 0 0 107 50V59Q107 66 100 66H38Q31 66 31 59V50A6 6 0 0 0 31 38V28Q31 21 38 21Z"/><path d="M84 23V64" stroke="var(--paper)" stroke-width="2" stroke-dasharray="4 4"/><path d="M49 32L58 42L67 32M49 43H67M49 50H67M58 42V57" stroke="var(--paper)" fill="none" stroke-width="3"/></g>'
 };
 const fallbackArt='<g transform="rotate(-12 48 40)"><rect x="14" y="14" width="60" height="44" rx="9" opacity=".17"/><path d="M24 25H58M24 34H46" stroke="currentColor" stroke-width="3" opacity=".5"/></g><g transform="rotate(8 72 42)"><rect x="44" y="14" width="54" height="50" rx="10"/><path d="M56 30H84M56 40H76M56 50H68" stroke="var(--paper)" stroke-width="3"/><circle cx="84" cy="49" r="5" fill="var(--mint)"/></g>';
 const scenarios={
  prompulse:['把好用的提示词存成模板，下次换一个 AI，也能直接调出来。','Save a prompt once and reuse it across AI tools without digging through old chats.','试用 PromPulse','Try PromPulse'],
  noppima:['随手存下今天读到的文章和路上想到的点子，等有空再整理。','Capture an idea or save an article in the moment. Sort it out when you have time.','探索 Noppima','Explore Noppima'],
  kaluli:['到店打开卡包，一眼看清咖啡券还剩几杯、哪张快到期。','','打开卡录里','']
 };
 function isRepoCard(card){
  if(card.hostname==='github.com')return true;
  return [...card.querySelectorAll('.more-product-tag')].some(t=>/^(开源|open[\s-]?source)$/i.test(t.textContent.trim()));
 }
 function assignRowSpans(list){
  const n=list.length;
  if(!n)return;
  if(n===1){list[0].classList.add('sys-span-6');return}
  if(n===2||n===4){list.forEach(c=>c.classList.add('sys-span-3'));return}
  const rem=n%3, tail=rem===0?0:rem===2?2:4;
  list.forEach((c,i)=>c.classList.add(i>=n-tail?'sys-span-3':'sys-span-2'));
 }
 function decorateProducts(cn){
  const grid=el('more-products-grid');
  const local=!remoteProductsByLang[lang]?.length;
  const items=[...grid.children];
  const apps=[], repos=[];
  for(const card of items){
   card.classList.remove('sys-app','sys-span-2','sys-span-3','sys-span-6','sys-tint-0','sys-tint-1','sys-tint-2');
   if(isRepoCard(card))repos.push(card);else apps.push(card);
  }
  grid.classList.toggle('two-apps',apps.length===2);
  assignRowSpans(apps);
  assignRowSpans(repos);
  apps.forEach((card,idx)=>{
   const code=card.dataset.product,link=card.querySelector('.more-product-link'),desc=card.querySelector('p');
   card.classList.add('sys-app');
   if(!Object.hasOwn(art,code))card.classList.add('sys-tint-'+(idx%3));
   if(!card.querySelector('.sys-art')){
    card.insertAdjacentHTML('beforeend','<svg class="sys-art" aria-hidden="true" viewBox="0 0 120 80" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">'+(art[code]||fallbackArt)+'</svg>');
   }
   if(local&&Object.hasOwn(scenarios,code)){
    if(desc)desc.textContent=scenarios[code][cn?0:1];
    if(link)link.textContent=scenarios[code][cn?2:3]+' ↗';
   }
  });
  for(const card of repos){
   const link=card.querySelector('.more-product-link');
   if(local&&card.hostname==='github.com'&&link){
    link.textContent=cn?'查看 GitHub 项目 ↗':'View on GitHub ↗';
   }
  }
 }
 new MutationObserver(localize).observe(el('more-products-grid'),{childList:true});
 localize();
 function fromLink(){
  if(location.hash!=='#system'&&location.hash!=='#feedback')return;
  switchTab('system');
  if(activeTab!=='system')return;
  window.scrollTo({top:0,behavior:'instant'});
  if(location.hash==='#feedback'&&!dialog.open)trigger.click();
  else if(location.hash==='#system'&&dialog.open)dialog.close();
 }
 window.addEventListener('hashchange',fromLink);
 if(document.readyState==='complete')fromLink();else window.addEventListener('load',fromLink,{once:true});
})();
`;
