#!/usr/bin/env python3
"""Independent runtime QA; never edits or seeks production sources/timeline.
Run: cd /home/ubuntu/livingdiary && python3 scripts/qa_diary.py
Uses actual Home controls, Chromium software WebGL, and <=90 seconds per run.
Evidence is observations, not an automatic artistic PASS.
"""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, os, sys, time, traceback
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = Path('/home/ubuntu/livingdiary')
os.chdir(ROOT)
OUT = ROOT / 'docs/qa-evidence'
SUPPLEMENT = '--controls-only' in sys.argv
if SUPPLEMENT: OUT = OUT / 'supplement'
OUT.mkdir(parents=True, exist_ok=True)
REPORT = {'started_utc': datetime.now(timezone.utc).isoformat(), 'url': 'http://localhost:3000',
          'browser': '/usr/bin/chromium', 'viewport': {'width': 1440, 'height': 900},
          'launch_flags': ['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader'],
          'assertions': [], 'samples': {}, 'console': [], 'page_errors': [], 'failed_requests': [], 'issues': [],
          'source_hashes': {str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in
              [ROOT/'client/src/diary/BookScene.tsx', ROOT/'client/src/diary/chapters.ts', ROOT/'client/src/pages/Home.tsx']}}
T0 = time.monotonic()

def check(name, ok, details=None):
    REPORT['assertions'].append({'name': name, 'pass': bool(ok), 'details': details})
    print(('PASS ' if ok else 'FAIL ') + name, flush=True)

def bounded():
    if time.monotonic()-T0 > 88: raise TimeoutError('Independent run stopped at reasonable 88-second limit')

def state(page):
    bounded()
    return page.evaluate('window.__diary || null')

def wait(page, expr, timeout=12000):
    bounded()
    page.wait_for_function('() => window.__diary && (' + expr + ')', timeout=timeout, polling=60)

def capture(page, name):
    bounded()
    REPORT['samples'][name] = {'state':state(page), 'seconds':time.monotonic()-T0}
    page.screenshot(path=str(OUT/(name+'.png')), animations='allow')
    REPORT['samples'][name]['after_screenshot_state'] = state(page)
    return REPORT['samples'][name]['state']

def audio_state(page):
    return page.evaluate('''() => (window.__qaAudio || []).filter(a=>a.src).map(a=>({src:a.src,
      paused:a.paused,muted:a.muted,time:a.currentTime,volume:a.volume,ready:a.readyState,
      error:a.error ? a.error.message : null}))''')

INIT = '''(() => {
  window.__qaAudio=[];
  const create=document.createElement;
  document.createElement=function(...args){const el=create.apply(this,args);if(String(args[0]).toLowerCase()==='audio')window.__qaAudio.push(el);return el;};
})()'''

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=REPORT['browser'], headless=True, args=REPORT['launch_flags'])
    context=browser.new_context(viewport=REPORT['viewport'], record_video_dir=str(OUT/'recordings'), record_video_size=REPORT['viewport'])
    context.add_init_script(INIT)
    page=context.new_page()
    three_urls=[]
    page.on('console',lambda m: REPORT['console'].append({'type':m.type,'text':m.text}))
    page.on('pageerror',lambda e: REPORT['page_errors'].append(str(e)))
    page.on('requestfailed',lambda r: REPORT['failed_requests'].append({'url':r.url,'failure':r.failure}))
    page.on('request',lambda r: three_urls.append(r.url) if '/deps/three.js' in r.url else None)
    video=page.video
    try:
        page.goto(REPORT['url'],wait_until='domcontentloaded',timeout=20000)
        wait(page,'window.__diary.ready',20000)
        closed=capture(page,'01_closed_cover')
        check('WebGL and all selected photographs ready',closed['ready'] and closed['decodedPhotos']>=22,closed['decodedPhotos'])
        REPORT['three_urls']=three_urls
        # Observe the ACTUAL deforming geometry by wrapping the shared dependency
        # BufferAttribute writer. No values/clock/scene behavior are changed.
        if three_urls:
            REPORT['geometry_probe']=page.evaluate('''async url => {
              const T=await import(url); const original=T.BufferGeometry.prototype.computeVertexNormals;
              T.BufferGeometry.prototype.computeVertexNormals=function(...args){
                const ret=original.apply(this,args);
                if(this.name==='Flexible diary leaf') window.__qaLeafGeometry=this;
                return ret;
              };return 'Actual named leaf BufferGeometry.computeVertexNormals observed';
            }''',three_urls[0])
        page.get_by_role('button',name='Open diary',exact=True).click()
        wait(page,"window.__diary.phase==='opening'")
        opening_start=capture(page,'02_opening_start')
        wait(page,"window.__diary.phase==='opening' && window.__diary.progress>=0.35")
        opening_mid=capture(page,'03_opening_mid')
        wait(page,"window.__diary.phase==='holding'")
        open_state=capture(page,'04_open_first_spread')
        check('Dimensional cover rotates from start to midpoint',opening_mid['coverRotation']!=opening_start['coverRotation'],[opening_start['coverRotation'],opening_mid['coverRotation']])
        REPORT['audio_after_start']=audio_state(page)
        check('Music starts after Open diary',any(not a['paused'] and a['time']>0 and a['volume']>0 for a in REPORT['audio_after_start']),REPORT['audio_after_start'])
        # Sample decoded audio waveform; this proves nonzero PCM, not subjective listening.
        REPORT['audio_signal']=page.evaluate('''async () => {
          try {const a=window.__qaAudio.find(a=>a.src);const ac=new AudioContext();await ac.resume();
            const source=ac.createMediaElementSource(a), analyser=ac.createAnalyser();
            source.connect(analyser);analyser.connect(ac.destination);window.__qaAudioContext=ac;
            await new Promise(r=>setTimeout(r,160));const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);
            return {context:ac.state,rms:Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)};
          }catch(e){return {error:String(e)}}
        }''')
        if not SUPPLEMENT:
            wait(page,"window.__diary.phase==='holding' && window.__diary.beat===1 && window.__diary.progress<0.12",16000)
            capture(page,'05_same_spread_dissolve')
            wait(page,"window.__diary.phase==='holding' && window.__diary.beat===1 && window.__diary.progress>=0.15")
            beat1=capture(page,'06_same_spread_beat_two')
            wait(page,"window.__diary.phase==='holding' && window.__diary.beat===2 && window.__diary.progress>=0.12",16000)
            beat2=capture(page,'07_same_spread_beat_three')
            check('Two successive photo beats preserve physical mesh IDs',open_state['meshIds']==beat1['meshIds']==beat2['meshIds'])
            check('Two successive photo beats do not turn pages',open_state['turns']==beat1['turns']==beat2['turns']==0)
            check('Camera/book held during photo beats',open_state['camera']==beat1['camera']==beat2['camera'] and open_state['book']==beat1['book']==beat2['book'])
        # Click the REAL production pause control promptly in the page's RAF.
        # This is control automation, not a production test seek or source fix.
        page.evaluate('''() => {const monitor=()=>{const s=window.__diary;
          if(s && s.phase==='turning' && s.progress>=0.35){document.querySelector('button[aria-label="Pause diary"]').click();return;}
          requestAnimationFrame(monitor);};requestAnimationFrame(monitor);}''')
        page.get_by_role('button',name='Next chapter',exact=True).click()
        wait(page,"window.__diary.phase==='turning'")
        turn_start=capture(page,'08_curl_start')
        wait(page,'!window.__diary.playing')
        mid=capture(page,'09_curl_mid_paused')
        vertices=page.evaluate('window.__qaLeafGeometry ? Array.from(window.__qaLeafGeometry.getAttribute("position").array) : null')
        if vertices:
            points=np.asarray(vertices).reshape(-1,3)
            centered=points-points.mean(axis=0)
            _,singular,vt=np.linalg.svd(centered,full_matrices=False)
            distances=centered @ vt[-1]
            REPORT['actual_leaf_geometry']={'vertices':len(points),'z_range':float(np.ptp(points[:,2])),
              'best_fit_plane_rms':float(np.sqrt(np.mean(distances**2))),
              'best_fit_plane_max_distance':float(np.max(np.abs(distances))), 'singular_values':singular.tolist(),
              'sample_progress':mid['progress']}
            check('Actual midturn geometry is nonplanar (not a rigid rectangle)',REPORT['actual_leaf_geometry']['best_fit_plane_rms']>0.02,REPORT['actual_leaf_geometry'])
        else: REPORT['issues'].append('Actual geometry probe unavailable; nonplanarity requires visual/production telemetry review.')
        audio_pause=audio_state(page)
        page.wait_for_timeout(800)
        frozen=capture(page,'10_curl_still_paused')
        keys=['phase','chapter','beat','elapsed','progress','leafProgress','coverRotation','turns']
        check('Pause freezes a partly curled leaf',mid['phase']=='turning' and all(mid[k]==frozen[k] for k in keys),{k:[mid[k],frozen[k]] for k in keys})
        REPORT['audio_paused']=[audio_pause,audio_state(page)]
        check('Pause freezes audio transport',bool(audio_pause) and all(a['paused'] for a in audio_pause) and abs(audio_pause[-1]['time']-REPORT['audio_paused'][1][-1]['time'])<0.03,REPORT['audio_paused'])
        page.get_by_role('button',name='Play diary',exact=True).click()
        wait(page,"window.__diary.phase==='turning' && window.__diary.progress>=0.70")
        capture(page,'11_curl_late_resume')
        wait(page,"window.__diary.phase==='holding' && window.__diary.chapter===1")
        arrival=capture(page,'12_next_chapter_photos')
        check('Resume completes one chapter-only forward turn',arrival['chapter']==1 and arrival['turns']==1)
        page.get_by_role('button',name='Mute soundtrack',exact=True).click()
        muted=audio_state(page)
        check('Mute changes sound, not playback',bool(muted) and muted[-1]['muted'] and not muted[-1]['paused'],muted)
        page.get_by_role('button',name='Unmute soundtrack',exact=True).click()
        page.get_by_role('button',name='Previous chapter',exact=True).click()
        wait(page,"window.__diary.phase==='turning' && window.__diary.direction===-1")
        capture(page,'13_reverse_curl')
        wait(page,"window.__diary.phase==='holding' && window.__diary.chapter===0")
        check('Previous uses reverse turn and returns first chapter',state(page)['turns']==2)
        page.get_by_role('combobox',name='Select chapter',exact=True).select_option('2')
        wait(page,"window.__diary.phase==='holding' && window.__diary.chapter===2",12000)
        capture(page,'14_bala_photos')
        page.get_by_role('combobox',name='Select chapter',exact=True).select_option('3')
        wait(page,"window.__diary.phase==='holding' && window.__diary.chapter===3",10000)
        capture(page,'15_toronto_photos')
        page.get_by_role('button',name='Enter fullscreen',exact=True).click()
        page.wait_for_timeout(250)
        check('Native fullscreen enters',page.evaluate('!!document.fullscreenElement'))
        capture(page,'16_fullscreen')
        page.get_by_role('button',name='Exit fullscreen',exact=True).click()
        page.get_by_role('button',name='Hide controls — cinema mode',exact=True).click()
        check('Cinema hides external header and controls',not page.locator('.diary-header').is_visible() and not page.locator('.diary-chrome').is_visible())
        capture(page,'17_cinema')
        page.keyboard.press('Escape')
        page.get_by_role('button',name='Pause diary',exact=True).click()
        # Live OS preference, not a fabricated scene flag or a clock seek.
        page.emulate_media(reduced_motion='reduce')
        wait(page,'window.__diary.reducedMotion')
        page.evaluate('''() => {const monitor=()=>{const s=window.__diary;
          if(s && s.phase==='turning'){document.querySelector('button[aria-label="Pause diary"]').click();return;}
          requestAnimationFrame(monitor);};requestAnimationFrame(monitor);}''')
        page.get_by_role('button',name='Previous chapter',exact=True).click()
        wait(page,"window.__diary.phase==='turning' && !window.__diary.playing")
        reduced=capture(page,'18_reduced_motion_flat_turn')
        check('Reduced motion keeps turn leaf hidden',reduced['reducedMotion'] and not reduced['leafVisible'])
        page.get_by_role('button',name='Play diary',exact=True).click()
        wait(page,"window.__diary.phase==='holding' && window.__diary.chapter===2")
        page.get_by_role('button',name='Pause diary',exact=True).click()
        page.set_viewport_size({'width':375,'height':812})
        page.wait_for_timeout(300)
        capture(page,'19_mobile_375x812')
        REPORT['mobile_layout']=page.evaluate('''() => ({viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
          stage:(()=>{const r=document.querySelector('[data-film-stage]').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})(),
          controls:[...document.querySelectorAll('.diary-controls button,.diary-controls select')].map(e=>{const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.id,x:r.x,y:r.y,w:r.width,h:r.height}})})''')
        check('Mobile does not overflow horizontally and controls remain onscreen',REPORT['mobile_layout']['scroll'][0]<=375 and all(x['x']>=0 and x['x']+x['w']<=376 and x['y']+x['h']<=812 for x in REPORT['mobile_layout']['controls']),REPORT['mobile_layout'])
        REPORT['final_state']=state(page)
    except Exception as exc:
        REPORT['issues'].append(str(exc))
        REPORT['exception']=traceback.format_exc()
        try: capture(page,'99_failure')
        except Exception: pass
    finally:
        check('No unhandled browser page errors',not REPORT['page_errors'],REPORT['page_errors'])
        REPORT['elapsed_seconds']=time.monotonic()-T0
        context.close()
        if video: REPORT['continuous_video']=str(video.path())
        browser.close()
        REPORT['finished_utc']=datetime.now(timezone.utc).isoformat()
        (OUT/'runtime.json').write_text(json.dumps(REPORT,indent=2)+'\n')
        print('Evidence: '+str(OUT/'runtime.json'),flush=True)
