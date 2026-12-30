/* All user input stays in memory. Treat it as text even in the highlighted preview. */
(() => {
  'use strict';
  const { $, onThemeChange, isLightMode } = Showcase;
  const { t, getLang, onLangChange } = I18N;
  const { spec, prompt, copy } = JeomAI;
  const state = {mode:'quick',platform:'web',theme:'auto',project:'new',lang:getLang(),tool:'codex'};
  const samples = {
    music:['앨범 커버, 재생 상태와 도트 파형이 있는 음악 플레이어를 만들어 줘.', 'Build a music player with cover art, playback controls and a dot waveform.'],
    dashboard:['주간 운동 기록과 오늘의 걸음 수를 도트 그래프로 보여 주는 대시보드를 만들어 줘.', 'Build an activity dashboard with a weekly dot chart and today’s step count.'],
    timer:['25분 집중과 5분 휴식을 전환하는 타이머를 만들어 줘. 남은 시간은 도트 링으로 표시해 줘.', 'Build a focus timer with 25-minute sessions, 5-minute breaks and a dot ring showing time remaining.']
  };
  const modes = {
    quick:['핵심 디자인 규칙과 적용 예시로 시작합니다.', 'Start with the essential rules and a working example.'],
    full:['토큰, 컴포넌트별 명세와 아이콘 목록을 포함합니다.', 'Include design tokens, component details and all icons.'],
    agent:['프로젝트 지침과 스킬 설치 방법을 함께 제공합니다.', 'Include project instructions and skill setup.']
  };
  const resources = [
    ['llms.txt','AI 문서 색인','Document index'],
    ['llms-full.ko.txt','한국어 전체 명세','Full guide in Korean'],
    ['llms-full.txt','영어 전체 명세','Full guide in English'],
    ['design-tokens.json','테마와 디자인 토큰','Themes and tokens'],
    ['components.json','컴포넌트 API와 예시','Component API and examples'],
    ['SKILL.md','독립형 스킬 지침','Standalone skill'],
    ['AGENTS.md','Codex 프로젝트 지침','Codex project guide'],
    ['CLAUDE.md','Claude Code 프로젝트 지침','Claude Code project guide'],
    ['jeom-ui.mdc','Cursor 프로젝트 규칙','Cursor project rule']
  ];
  let current='', sample='', fileURL;
  const groups = {aiMode:'mode',aiTheme:'theme',aiPlatform:'platform',aiProject:'project',aiLang:'lang',aiTool:'tool'};
  const task=$('aiTask');
  const dialog=$('aiDialog');
  const tips=[...document.querySelectorAll('[data-en]')];
  tips.forEach(el=>el.dataset.ko=el.textContent);

  function renderSetup() {
    const cursor=state.tool==='cursor', claude=state.tool==='claude';
    const file=cursor?'jeom-ui.mdc':claude?'CLAUDE.md':'AGENTS.md';
    const dest=claude?'.claude/skills/':'.agents/skills/';
    const call=claude?'/jeom-ui':'$jeom-ui';
    const steps=cursor?[
      t('아래 규칙 파일을 다운로드하세요.', 'Download the rule file below.'),
      t('프로젝트의 .cursor/rules/jeom-ui.mdc 경로에 저장하세요.','Save it as .cursor/rules/jeom-ui.mdc in your project.'),
      t('Cursor 채팅에서 @jeom-ui 규칙을 선택하고 작업을 요청하세요.', 'Choose the @jeom-ui rule in Cursor chat and describe your task.')
    ]:[
      t('스킬 ZIP을 풀고 jeom-ui 폴더 전체를 복사하세요.', 'Extract the ZIP and copy the whole jeom-ui folder.'),
      t('프로젝트 루트 기준 ','Place it under ')+dest+t('에 넣으세요.', ' in your project.'),
      t('새 세션에서 ', 'In a new session, use ')+call+t('로 호출하세요. 프로젝트 지침만 쓰려면 아래 파일을 루트에 두세요.', '. For project instructions alone, save the file below at the root.')
    ];
    $('aiSteps').replaceChildren(...steps.map(line=>{
      const li=document.createElement('li'); li.textContent=line;return li;
    }));
    $('aiGuide').href=file;
    $('aiGuide').textContent=file+' ↓';
  }

  function renderFiles() {
    $('aiVersion').textContent='JEOM UI '+spec.version+'  /  '+spec.components.length+t('개 항목',' entries')+'  /  '+spec.icons.length+t('개 아이콘',' icons')+'  /  '+spec.sounds.length+t('개 사운드',' sounds');
    $('aiFiles').replaceChildren(...resources.map(([name,ko,en])=>{
      const row=document.createElement('div');
      const link=document.createElement('a');
      link.href=name; link.target='_blank';link.rel='noopener';
      const title=document.createElement('strong');title.textContent=name;
      const sub=document.createElement('span');sub.textContent=t(ko,en);
      link.append(title,sub);
      const action=(tag,label,icon)=>{
        const el=document.createElement(tag);el.className='ai-icon';
        el.title=label+' · '+name;el.setAttribute('aria-label',el.title);
        const dot=document.createElement('jm-icon');dot.setAttribute('name',icon);
        dot.setAttribute('pitch','1.8');dot.setAttribute('aria-hidden','true');el.append(dot);return el;
      };
      const url=action('button',t('주소 복사','Copy URL'),'link');
      url.type='button';url.onclick=()=>copy(spec.base+name,url);
      const save=action('a',t('다운로드','Download'),'download');
      save.href=name;save.download=name;
      row.append(link,url,save);return row;
    }));
  }

  function update() {
    for(const [id,key] of Object.entries(groups)) {
      $(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===state[key])));
    }
    $('modeInfo').textContent=state.platform==='design' && state.mode==='quick'
      ?t('코드 없이 레이아웃, 색상과 동작을 설계합니다.','Specify layout, color and interactions without code.')
      :t(...modes[state.mode]);
    if(state.mode==='agent'){
      const a=document.createElement('a');a.href='#setup';a.textContent=t(' 설치하기 ↓',' Install ↓');$('modeInfo').append(a);
    }
    current=prompt({...state,task:task.value});
    const preview=$('aiPreview');
    const fragment=document.createDocumentFragment();
    current.split(/(^#{1,3} .+$|#[0-9a-fA-F]{6}\b)/gm).forEach((part,i)=>{
      if(i%2===0){fragment.append(part);return;}
      const el=document.createElement(part.startsWith('# ')||part.startsWith('##')?'strong':'span');
      el.textContent=part;fragment.append(el);
    });
    preview.replaceChildren(fragment);preview.scrollTop=0;
    preview.lang=state.lang;
    $('aiLength').textContent=current.length.toLocaleString('en-US')+t('자',' characters');
    if(fileURL)URL.revokeObjectURL(fileURL);
    fileURL=URL.createObjectURL(new Blob([current],{type:'text/plain;charset=utf-8'}));
    $('aiSave').href=fileURL;
    $('aiSave').download='jeom-'+state.platform+'-'+state.mode+'-'+state.lang+'.txt';
  }

  function translate() {
    tips.forEach(el=>el.textContent=el.dataset[getLang()]);
    $('aiExpand').setAttribute('aria-label',t('전체 보기','Expand preview'));
    $('aiClose').setAttribute('aria-label',t('닫기','Close'));
    task.placeholder=t('예) 주간 운동 기록을 도트 그래프로 보여주는 대시보드','Example: a weekly activity dashboard with a dot chart');
    state.lang=getLang();
    if(sample) task.value=t(...samples[sample]);
    renderSetup();renderFiles();update();
  }
  for(const [id,key] of Object.entries(groups)) {
    $(id).addEventListener('click',e=>{
      const b=e.target.closest('button[data-value]'); if(!b)return;
      state[key]=b.dataset.value;
      if(key==='tool'){renderSetup();$('aiTool').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return;}
      if(key==='lang' && sample)task.value=samples[sample][state.lang==='en'?1:0];
      update();
    });
  }
  task.addEventListener('input',()=>{sample='';update();});
  document.querySelectorAll('[data-sample]').forEach(b=>b.addEventListener('click',()=>{
    sample=b.dataset.sample;
    task.value=samples[sample][state.lang==='en'?1:0];update();task.focus();
  }));
  $('aiCopy').onclick=()=>copy(current,$('aiCopy'));
  $('aiExpand').onclick=()=>{
    $('aiExpanded').lang=state.lang;$('aiExpanded').textContent=current;
    dialog.showModal();$('aiExpanded').scrollTop=0;
  };
  $('aiClose').onclick=()=>dialog.close();
  $('aiDialogCopy').onclick=async()=>{if(await copy(current,$('aiDialogCopy')))dialog.close();};
  onLangChange(translate);
  translate();

  // A folded ribbon made of fixed-pitch dot rows. Nothing runs while the page is idle.
  const canvas=$('aiWave');
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(2,window.devicePixelRatio||1);
    canvas.width=w*d;canvas.height=h*d;
    const ctx=canvas.getContext('2d');
    ctx.scale(d,d);ctx.fillStyle=Showcase.getVar('--jm-accent-text');
    for(let x=0;x<w;x+=8){
      const u=x/w;
      for(let row=0;row<=16;row++){
        const v=row/16;
        const y=h*(.5+.28*Math.sin(u*8.8-1.7+v*2.5)+(v-.5)*.29);
        const strength=Math.pow(Math.sin(u*Math.PI),.72);
        ctx.globalAlpha=(.24+.76*v)*strength*(isLightMode()?.85:1);
        ctx.beginPath();ctx.arc(x,y,1.05+1.8*v,0,Math.PI*2);ctx.fill();
      }
    }
  }
  new ResizeObserver(draw).observe(canvas);
  onThemeChange(draw);
  matchMedia('(prefers-color-scheme: light)').addEventListener('change',draw);
})();
