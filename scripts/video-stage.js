/* JEOM UI 3.0 · Opening, localized overview and theater playback. */
(function (root) {
  'use strict';
  const { $, reducedMotion, onScroll } = Showcase;
  const { t, getLang, onLangChange } = I18N;
  const dir = 'assets/videos/';
  // The two narrations use different edits. Start each chapter just before its first cue.
  const chapters = [
    { ko:0, en:0, title:['시작','Opening'] },
    { ko:37, en:36.4, title:['탐색과 입력','Navigation & input'], sub:['하단 바, 다이얼, 휠','Bars, dials and wheels'] },
    { ko:81.5, en:81.1, title:['데이터와 모션','Data & motion'], sub:['그래프, 표정, 카운트다운','Graphs and countdowns'] },
    { ko:138.9, en:136.7, title:['사운드','Sound'], sub:['효과음과 벨소리','Effects and ringtones'] },
    { ko:186.6, en:187, title:['테마와 아이콘','Themes & icons'], sub:['화면 전환과 위젯','Transitions and widgets'] },
    { ko:235.1, en:234.1, title:['Web 실습','Build for Web'], sub:['HTML과 이벤트 연결','Markup and events'] },
    { ko:327.6, en:320.8, title:['Android 실습','Build for Android'], sub:['XML과 Kotlin 연결','XML and Kotlin'] }
  ];
  const principles = {ko:375.1, en:366.5};
  const duration = {ko:401.467, en:392.7};
  const milestones = [...chapters, principles, duration];
  const clock = v => [Math.floor(v / 60),Math.floor(v % 60)].map(n=>String(n).padStart(2,'0')).join(':');
  const play = video => {
    for(const other of document.querySelectorAll('video')) if (video!==other && !other.paused) other.pause();
    // Browsers may require a second gesture, especially for external chapter links.
    video.play().catch(() => {});
  };
  function mapTime(time, from, into) {
    if (time >= duration[from]) return duration[into];
    const i = milestones.findIndex(c=>c[from]>time);
    if (i<=0) return 0;
    const a=milestones[i-1], b=milestones[i];
    return a[into]+(time-a[from])/(b[from]-a[from])*(b[into]-a[into]);
  }

  function initOpeningFilm() {
    const video=$('openingVideo'), shell=$('heroFilmShell');
    const playBtn=$('openingPlayBtn'), muteBtn=$('openingMuteBtn');
    let paused=reducedMotion.matches, visible=false;
    video.muted=true;
    function sync() {
      const idle=video.paused;
      $('openingPlayIcon').setAttribute('name',idle?'play':'pause');
      playBtn.setAttribute('aria-label',idle?t('오프닝 영상 재생','Play opening film'):t('오프닝 영상 일시정지','Pause opening film'));
      $('openingMuteLabel').textContent=video.muted?t('소리 켜기','Unmute'):t('음소거','Mute');
      muteBtn.setAttribute('aria-pressed', String(!video.muted));
    }
    function autoPlay() {
      if (!visible || paused || document.hidden || $('filmModal').open || !$('keynoteVideo').paused) return;
      if (video.paused) video.play().catch(()=>{});
    }
    function loadFilm() {
      const src=dir+'opening-'+getLang()+'.mp4';
      if (video.getAttribute('src')===src) return;
      const position=video.currentTime;
      video.src=src;
      if (position>0) video.currentTime=position;
      sync();
      autoPlay();
    }
    onLangChange(loadFilm);
    loadFilm();
    for (const event of ['play','pause','volumechange']) video.addEventListener(event,sync);
    video.addEventListener('timeupdate',()=>{
      $('openingBarFill').style.width=(video.currentTime/(video.duration||28)*100)+'%';
    });
    playBtn.onclick=()=>{
      paused=!video.paused;
      if (paused) video.pause(); else play(video);
    };
    muteBtn.onclick=()=>{
      video.muted=!video.muted;
      if (!video.muted && video.paused) {paused=false;play(video);}
    };
    $('openingReplayBtn').onclick=()=>{paused=false;video.currentTime=0;play(video);};
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>=.2;
      if (visible) autoPlay(); else video.pause();
    },{threshold:[0,.2]}).observe(shell);
    document.addEventListener('visibilitychange',()=>document.hidden?video.pause():autoPlay());
    reducedMotion.addEventListener('change',e=>{if(e.matches){paused=true;video.pause();}});
    if (!reducedMotion.matches) onScroll(()=>{
      const p=Math.max(0,Math.min(1,(-shell.getBoundingClientRect().top+80)/(innerHeight*.75)));
      shell.style.transform='scale('+(1-p*.055).toFixed(4)+')';
      shell.style.borderRadius=(30+p*12)+'px';
    });
  }

  function initKeynoteStage() {
    const video=$('keynoteVideo'), screen=$('keynoteScreen'), range=$('keynoteScrubber');
    const modal=$('filmModal'), large=$('modalKeynoteVideo'), cc=$('overviewCC');
    let lang=getLang();
    function chapterList(el, theater) {
      const buttons=[];
      chapters.forEach((chapter,i)=>{
        if (!theater && !i) return;
        const b=document.createElement('button');
        b.type='button';
        b.className=theater?'sc-theater__chip':'sc-fch';
        b.dataset.start=chapter[lang];
        b.dataset.end=milestones[i+1]===principles?duration[lang]:milestones[i+1][lang];
        const span=(cls,text)=>{
          const s=document.createElement('span');s.className=cls;s.textContent=text;b.append(s);
        };
        span(theater?'':'sc-fch__time',clock(chapter[lang]));
        if (theater) b.append(t(...chapter.title));
        else {span('sc-fch__title',t(...chapter.title));span('sc-fch__sub',t(...chapter.sub));}
        b.onclick=()=>seek(theater?large:video,chapter[lang],true);
        buttons.push(b);
      });
      el.replaceChildren(...buttons);
    }
    function highlight(el,time) {
      for (const b of el.children) {
        const start=Number(b.dataset.start), end=Number(b.dataset.end);
        const active=time>=start && time<end;
        b.classList.toggle('is-active', active);
        if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
        b.style.setProperty('--ch-pct',(100*Math.max(0,Math.min(1,(time-start)/(end-start))))+'%');
      }
    }
    function sync() {
      const playing=!video.paused && !video.ended;
      screen.classList.toggle('is-playing',playing);
      $('keynotePlayIcon').setAttribute('name',playing?'pause':'play');
      $('keynoteMuteLabel').textContent=video.muted?t('소리 켜기','Unmute'):t('음소거','Mute');
      $('keynoteMuteBtn').setAttribute('aria-pressed',String(video.muted));
      $('keynoteBigPlay').tabIndex=playing?-1:0;
      const cur=video.currentTime, dur=video.duration||duration[lang];
      $('keynoteScrubFill').style.width=(100*cur/dur)+'%';
      $('keynoteTimecode').textContent=clock(cur)+' / '+clock(dur);
      range.setAttribute('aria-valuemin','0');
      range.setAttribute('aria-valuemax',String(Math.floor(dur)));
      range.setAttribute('aria-valuenow',String(Math.floor(cur)));
      range.setAttribute('aria-valuetext', $('keynoteTimecode').textContent);
      highlight($('keynoteChapters'),cur);
    }
    function seek(player,seconds,resume) {
      const max=player.duration||duration[lang];
      if (seconds>0 && !player.readyState) player.preload='metadata';
      player.currentTime=Math.min(max,Math.max(0,seconds));
      if (resume) play(player);
      if (player===video) sync();
    }
    // The picture already has captions. Additional selectable subtitles sit above them.
    function setCaptions(player,choice) {
      for(const track of player.querySelectorAll('track')) {
        track.track.mode=track.srclang===choice?'showing':'disabled';
      }
    }
    function source(player,sourceLang) {
      const url=dir+'overview-'+sourceLang;
      player.replaceChildren();
      player.preload='none';
      player.poster=url+'.jpg';
      player.src=url+'.mp4';
      for(const code of ['ko','en']) {
        const tr=document.createElement('track');
        tr.kind='subtitles';tr.srclang=code;tr.label=code==='ko'?'한국어':'English';
        tr.src=url+'.'+code+'.vtt';
        tr.onload=()=>{for(const cue of tr.track.cues||[]) {cue.snapToLines=false;cue.line=8;}};
        player.append(tr);
      }
      setCaptions(player,cc.value);
    }
    function render() {
      const next=getLang(), old=lang;
      if (next===old && video.hasAttribute('src')) return;
      lang=next;
      const value=cc.value || 'off';
      cc.replaceChildren(new Option(t('자막 끔','CC off'),'off'),new Option('한국어','ko'),new Option('English','en'));
      cc.value=value;
      cc.setAttribute('aria-label',t('추가 자막','Additional subtitles'));
      $('overviewLength').textContent=clock(duration[lang]);
      chapterList($('keynoteChapters'),false);
      chapterList($('modalChapters'),true);
      const pos=mapTime(video.currentTime,old,lang), resume=!video.paused;
      source(video,lang);
      if(pos || resume) seek(video,pos,resume);
      sync();
    }
    cc.onchange=()=>setCaptions(video,cc.value);
    onLangChange(render);
    render();
    for(const e of ['loadedmetadata','play','pause','timeupdate','ended','volumechange']) video.addEventListener(e,sync);
    function toggle() { if(video.paused) play(video);else video.pause(); }
    $('keynotePlayBtn').onclick=toggle;
    $('keynoteBigPlay').onclick=toggle;
    video.onclick=toggle;
    $('keynoteMuteBtn').onclick=()=>{video.muted=!video.muted;};
    $('keynoteFsBtn').onclick=()=>{
      if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      else if(screen.requestFullscreen) screen.requestFullscreen().catch(()=>openAt(video.currentTime));
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else openAt(video.currentTime);
    };
    function scrub(e) {
      const rect=range.getBoundingClientRect();
      seek(video,(e.clientX-rect.left)/rect.width*(video.duration||duration[lang]),false);
    }
    range.onpointerdown=e=>{range.setPointerCapture(e.pointerId);scrub(e);};
    range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))scrub(e);};
    range.onkeydown=e=>{
      const now=video.currentTime;
      const targets={ArrowLeft:now-5,ArrowRight:now+5,ArrowUp:now+5,ArrowDown:now-5,Home:0,End:duration[lang]};
      if(Object.hasOwn(targets,e.key)){e.preventDefault();seek(video,targets[e.key],false);}
    };
    function openAt(sec) {
      if (!modal.open) modal.showModal();
      if (large.getAttribute('src')!==dir+'overview-'+lang+'.mp4') source(large,lang);
      large.muted=video.muted;
      setCaptions(large,cc.value);
      seek(large,sec,true);
    }
    document.querySelectorAll('[data-open-film]').forEach(btn=>{
      btn.onclick=()=>openAt(btn.hasAttribute('data-film-time')?Number(btn.dataset.filmTime):video.currentTime);
    });
    large.ontimeupdate=()=>highlight($('modalChapters'),large.currentTime);
    $('closeFilmModal').onclick=()=>modal.close();
    modal.onclick=e=>{if(e.target===modal)modal.close();};
    modal.onclose=()=>{
      large.pause();
      video.muted=large.muted;
      seek(video,large.currentTime,false);
    };
    const link=new URLSearchParams(location.search).get('film');
    if(link==='principles') openAt(principles[lang]);
    else if(link && Number.isFinite(Number(link))) openAt(Number(link));
  }
  root.ShowcaseVideo={initOpeningFilm,initKeynoteStage};
})(window);
