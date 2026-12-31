/* Optional integration runner: PLAYWRIGHT_PATH points to an existing package. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.join(root,'artifacts');fs.mkdirSync(out,{recursive:true});
 const executablePath=process.env.CHROME_PATH||undefined;
 const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--disable-background-networking','--disable-component-update','--no-first-run']});
 const unexpected=[],errors=[];
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'});
 await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith('file:')||url.startsWith('data:')||url.startsWith('blob:')) return route.continue();unexpected.push(url);return route.abort()});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.waitForFunction(()=>document.querySelectorAll('.preset').length===10);
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('#catalog-heading').innerText(),'Effects');
  await page.locator('[data-lang="ru"]').click();assert.equal(await page.locator('html').getAttribute('lang'),'ru');assert.equal(await page.locator('#catalog-heading').innerText(),'Эффекты');
  assert.equal(await page.locator('#search').getAttribute('placeholder'),'Поиск эффектов…');
  await page.locator('[data-lang="en"]').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('[data-wing]').count(),2);
  assert.ok(await page.locator('[data-wing="next"]').isVisible(),'next preview visible on desktop');
  await page.locator('[data-wing="next"]').click();assert.equal(await page.locator('#preset-name').textContent(),'Paper assembly');
  await page.locator('[data-wing="prev"]').click();assert.equal(await page.locator('#preset-name').textContent(),'Signal loop');
  assert.ok(await page.locator('#presets').evaluate(el=>el.scrollWidth>el.clientWidth),'filmstrip horizontally scrolls');
  await page.locator('#rail-next').click();
  assert.ok(await page.locator('#presets').evaluate(el=>el.scrollLeft>0),'filmstrip button scrolls');
  const sample=page.locator('[data-preset="neon"] canvas');
  await page.locator('[data-preset="neon"]').hover();const reducedA=await sample.evaluate(c=>c.toDataURL());await page.waitForTimeout(260);const reducedB=await sample.evaluate(c=>c.toDataURL());assert.equal(reducedA,reducedB,'reduced motion thumbnail static');
  await page.locator('#preset-name').hover();await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('[data-preset="neon"]').hover();await page.waitForTimeout(130);const hoverA=await sample.evaluate(c=>c.toDataURL());await page.waitForTimeout(230);const hoverB=await sample.evaluate(c=>c.toDataURL());assert.notEqual(hoverA,hoverB,'real animated hover thumbnail');
  await page.locator('#preset-name').hover();await page.waitForTimeout(120);const stillA=await sample.evaluate(c=>c.toDataURL());await page.waitForTimeout(140);assert.equal(await sample.evaluate(c=>c.toDataURL()),stillA,'leaving hover stops sample render');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('#play').getAttribute('data-playing'),'false');
  const results=await page.evaluate(()=>{
   const M=window.MotionForge,cv=document.createElement('canvas');cv.width=270;cv.height=480;
   return M.PRESETS.map(p=>{
    const conf=M.config({id:p.id});M.render(cv,conf,1);let a=cv.toDataURL();M.render(cv,conf,1);let equal=a===cv.toDataURL();M.render(cv,conf,2.4);let moving=a!==cv.toDataURL();
    M.render(cv,{...conf,color:'#ff468a'},1);let colored=a!==cv.toDataURL();return {id:p.id,equal,moving,colored}
   })
  });
  assert.equal(results.length,10); for(const r of results){assert.ok(r.equal,r.id+' deterministic');assert.ok(r.moving,r.id+' animated');assert.ok(r.colored,r.id+' tint works');}
  await page.locator('[data-preset="neon"]').click();assert.equal(await page.locator('#preset-name').textContent(),'Signal loop');
  await page.locator('#timeline').evaluate(el=>{el.value='1.7';el.dispatchEvent(new Event('input'))});
  await page.screenshot({path:path.join(out,'desktop.png'),fullPage:true});
  await page.locator('[data-format="16:9"]').click();
  assert.deepEqual(await page.locator('#preview').evaluate(c=>[c.width,c.height]),[960,540]);
  await page.locator('#speed').evaluate(el=>{el.value='1.5';el.dispatchEvent(new Event('input'))});
  assert.equal(await page.locator('#speed-value').textContent(),'1.50×');
  await page.locator('#intensity').evaluate(el=>{el.value='.4';el.dispatchEvent(new Event('input'))});assert.equal(await page.locator('#intensity-value').textContent(),'40%');
  const getDownload=async (selector,filename)=>{const [d]=await Promise.all([page.waitForEvent('download'),page.locator(selector).click()]);let file=path.join(out,filename);await d.saveAs(file);assert.ok(fs.statSync(file).size>0);return file};
  await page.locator('#labels').uncheck();
  let js=JSON.parse(fs.readFileSync(await getDownload('#json','test.json'),'utf8'));assert.equal(js.id,'neon');assert.equal(js.speed,1.5);assert.equal(js.intensity,.4);assert.equal(js.format,'16:9');assert.equal(js.labels,false);
  let png=fs.readFileSync(await getDownload('#png','test.png'));assert.equal(png.subarray(1,4).toString(),'PNG');assert.equal(png.readUInt32BE(16),960);assert.equal(png.readUInt32BE(20),540);
  await page.locator('#import').setInputFiles({name:'import.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...js,id:'paper',format:'9:16'}))});await page.waitForFunction(()=>document.querySelector('#preset-name').textContent==='Paper assembly');
  await page.locator('[data-lang="ru"]').click();await page.locator('#search').fill('дым');assert.equal(await page.locator('.preset:visible').count(),1);await page.locator('#search').fill('');assert.equal(await page.locator('.preset:visible').count(),10);
  const webmSupported=await page.evaluate(()=>!!window.MediaRecorder&&MediaRecorder.isTypeSupported('video/webm'));
  if(webmSupported){let webm=fs.readFileSync(await getDownload('#webm','test.webm'));assert.ok(webm.length>1000);assert.equal(webm.subarray(0,4).toString('hex'),'1a45dfa3');await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');}
  await page.evaluate(()=>{window.MediaRecorder=undefined});
  const fallback=fs.readFileSync(await getDownload('#webm','fallback.png'));assert.equal(fallback.subarray(1,4).toString(),'PNG');
  await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('[data-wing="next"]').isVisible(),false);await page.locator('[data-preset="sparks"]').click();await page.locator('#timeline').evaluate(el=>{el.value='1.6';el.dispatchEvent(new Event('input'))});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile no horizontal overflow');
  await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
  await page.locator('[data-lang="en"]').click();assert.equal(await page.locator('#catalog-heading').innerText(),'Effects');
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  const report={render:results,webmSupported,externalRequests:unexpected.length,pageErrors:errors.length,viewport:'desktop 1440x900 / mobile 390x844',language:'EN default, RU switch, EN switch, RU search',gallery:'neighbor preview navigation, horizontal filmstrip, responsive wings, actual hover changes/exit stops, reduced motion static',downloads:'JSON, PNG, WebM (if supported), PNG fallback',status:'PASS'};
  fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
