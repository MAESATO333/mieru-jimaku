// 「止まらない」対策の動作確認（e2e-test.js と同じ準備で動かす）
// 講師画面の状態表示、受講生側の「字幕が出ます／止まっています」表示、
// だまって切れたときの自動つなぎ直し、合図の点滅 をたしかめる。
const {chromium,devices}=require('playwright');
const ok=(c,m)=>{ console.log((c?'OK  ':'NG  ')+m); if(!c) process.exitCode=1; };
(async()=>{
  const b=await chromium.launch();
  const errs=[];
  const sp=await (await b.newContext({viewport:{width:430,height:900}})).newPage(); sp.on('pageerror',e=>errs.push('sp:'+e.message));
  await sp.goto('http://localhost:8080/mieru-jimaku.html?ps=localhost:9000&role=speaker'); await sp.waitForTimeout(1500);
  ok((await sp.textContent('#hNet')).includes('つながっています'),'講師：ネット表示 = '+await sp.textContent('#hNet'));
  ok((await sp.textContent('#hMic')).includes('止まっています'),'講師：マイク表示（開始前）');
  const url=await sp.textContent('#shareUrl');
  const v=await (await b.newContext({...devices['iPhone 13']})).newPage(); v.on('pageerror',e=>errs.push('v:'+e.message));
  await v.goto(url); await v.waitForTimeout(2500);
  ok((await v.textContent('#vStatus')).includes('止まっています'),'受講生：講師が止まっているとわかる = '+await v.textContent('#vStatus'));

  await sp.evaluate(()=>__mjTest.state('on')); await v.waitForTimeout(800);
  ok((await v.textContent('#vStatus')).includes('字幕が出ます'),'受講生：スタートが伝わる = '+await v.textContent('#vStatus'));
  ok((await sp.textContent('#hMic')).includes('聞いています'),'講師：マイク表示（開始後）');
  await sp.evaluate(()=>__mjTest.say('テストです')); await sp.waitForTimeout(200);
  ok((await sp.textContent('#hMic')).includes('いま'),'講師：いま文字になった表示');
  await sp.evaluate(()=>__mjTest.heardAgo(130));
  ok((await sp.textContent('#hMic')).includes('2分間'),'講師：長く文字にならないと警告 = '+await sp.textContent('#hMic'));
  ok(await sp.evaluate(()=>document.getElementById('health').classList.contains('bad')),'講師：警告で枠が赤くなる');
  await sp.evaluate(()=>__mjTest.state('nomic'));
  ok((await sp.textContent('#hMic')).includes('見つかりません'),'講師：マイクが見つからない表示');
  await sp.evaluate(()=>__mjTest.state('on'));

  await sp.click('button[data-sig^="☕"]'); await v.waitForTimeout(400);
  ok(await v.evaluate(()=>document.getElementById('banner').classList.contains('flash')),'受講生：合図で画面が点滅');
  await v.click('#banner');

  // だまって通信が止まった状態をつくる：受講生側の最終受信時刻を古くする
  await v.evaluate(()=>{ window.__oldNow=Date.now; const d=window.__oldNow(); Date.now=()=>window.__oldNow()+20000; });
  await v.waitForTimeout(6000);
  await v.evaluate(()=>{ Date.now=window.__oldNow; });
  await v.waitForTimeout(3000);
  ok((await v.textContent('#vStatus')).includes('つながっています'),'受講生：つなぎ直して復帰 = '+await v.textContent('#vStatus'));
  await sp.evaluate(()=>__mjTest.say('復帰後の字幕')); await v.waitForTimeout(800);
  ok((await v.textContent('#caps')).includes('復帰後の字幕'),'受講生：つなぎ直したあとも字幕が届く');

  await sp.evaluate(()=>__mjTest.state('off')); await v.waitForTimeout(800);
  ok((await v.textContent('#vStatus')).includes('止まっています'),'受講生：ストップが伝わる');
  await sp.screenshot({path:'h_speaker.png',fullPage:true}); await v.screenshot({path:'h_viewer.png'});
  ok(errs.length===0,'JSエラーなし '+JSON.stringify(errs));
  await b.close();
})();
