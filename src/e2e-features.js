// 第1弾の新機能の動作確認（e2e-test.js と同じ準備で動かす）
// ①講師がタップで字幕を直す ②名前を呼ばれたら知らせる ③スクリーン表示モード ④会場の様子ボタン
const {chromium,devices}=require('playwright');
const ok=(c,m)=>{ console.log((c?'OK  ':'NG  ')+m); if(!c) process.exitCode=1; };
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const sp=await (await b.newContext({viewport:{width:430,height:900}})).newPage(); sp.on('pageerror',e=>errs.push('sp:'+e.message));
  await sp.goto('http://localhost:8080/mieru-jimaku.html?ps=localhost:9000&role=speaker'); await sp.waitForTimeout(1500);
  const url=await sp.textContent('#shareUrl');
  const vc=await b.newContext({...devices['iPhone 13']});
  await vc.addInitScript(()=>{ localStorage.setItem('mj_name','佐藤 花子'); });
  const v=await vc.newPage(); v.on('pageerror',e=>errs.push('v:'+e.message));
  await v.goto(url); await v.waitForTimeout(2500);
  const scr=await (await b.newContext({viewport:{width:1280,height:720}})).newPage(); scr.on('pageerror',e=>errs.push('scr:'+e.message));
  await scr.goto(url+'&screen=1'); await scr.waitForTimeout(2500);

  // ① 直す
  await sp.evaluate(()=>{__mjTest.say('今日は感念の話をします');__mjTest.say('次はワークです');}); await v.waitForTimeout(600);
  ok((await sp.$$('#spPreview .edl')).length===2,'講師：字幕がタップできるボタンで並ぶ');
  await sp.click('#spPreview .edl >> nth=0'); await sp.fill('#editInput','今日は観念の話をします'); await sp.click('#editSave'); await v.waitForTimeout(600);
  let caps=await v.textContent('#caps');
  ok(caps.includes('今日は観念の話をします') && !caps.includes('感念'),'受講生：直した字幕に入れかわる');
  ok(caps.includes('直しました'),'受講生：「直しました」の印が付く');
  ok((await scr.textContent('#caps')).includes('観念の話'),'スクリーン：直した字幕に入れかわる');
  await sp.evaluate(()=>__mjTest.edit(0,'')); await v.waitForTimeout(600);
  ok(!(await v.textContent('#caps')).includes('次はワークです'),'受講生：空にすると字幕が消える');

  // ② 名前
  ok(await v.isHidden('#callme'),'受講生：名前の知らせは最初は出ていない');
  await sp.evaluate(()=>__mjTest.say('では佐藤さん、どうですか')); await v.waitForTimeout(600);
  ok(await v.isVisible('#callme'),'受講生：名前が呼ばれたら知らせが出る = '+await v.textContent('#callme'));
  ok(await v.$('#caps mark.me')!==null,'受講生：字幕の中の名前が青で目立つ');
  await v.screenshot({path:'f_viewer_name.png'});
  await v.click('#callme');
  ok(await scr.isHidden('#callme'),'スクリーン：名前の知らせは出ない');

  // ④ 会場の様子
  await sp.click('button[data-fx^="👏"]'); await v.waitForTimeout(600);
  ok(await v.$('#caps .fx')!==null && (await v.textContent('#caps .fx')).includes('拍手'),'受講生：拍手が字幕の中に出る');
  ok(await v.isHidden('#banner'),'受講生：会場の様子は全画面にならない（字幕を隠さない）');

  // ③ スクリーン
  ok(await scr.evaluate(()=>document.body.classList.contains('screenMode')),'スクリーン：スクリーン表示になる');
  ok(await scr.isHidden('#talkBtn'),'スクリーン：「伝える」などのボタンは出ない');
  const fs=await scr.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('caps')).fontSize));
  ok(fs>=70,'スクリーン：文字がとても大きい = '+fs+'px');
  await scr.screenshot({path:'f_screen.png'});
  await sp.screenshot({path:'f_speaker.png',fullPage:true});
  await sp.click('#openScreen'); await sp.waitForTimeout(300);
  ok((await sp.textContent('#screenUrl')).includes('screen=1'),'講師：スクリーン用リンクが出る');

  // 途中参加でも直した字幕・会場の様子が届く
  const v2=await (await b.newContext({...devices['Pixel 7']})).newPage(); await v2.goto(url); await v2.waitForTimeout(2500);
  const c2=await v2.textContent('#caps');
  ok(c2.includes('観念の話') && c2.includes('拍手'),'途中参加：直した字幕と会場の様子が届く');
  ok(errs.length===0,'JSエラーなし '+JSON.stringify(errs));
  await b.close();
})();
