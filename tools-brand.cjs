/* Optional offline artwork renderer; requires an already installed Playwright/Chrome. */
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=__dirname,browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--disable-background-networking','--disable-component-update','--no-first-run']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const external=[],errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{const url=r.request().url();if(url.startsWith('file:')||url.startsWith('data:')||url.startsWith('blob:'))return r.continue();external.push(url);return r.abort()});
  const goto=relative=>page.goto(pathToFileURL(path.join(root,relative)).href);
  for(const [name,w,h] of [['mark',256,256],['favicon',64,64],['banner',1200,400]]){
   await page.setViewportSize({width:w,height:h});await goto('assets/'+name+'.svg');
   await page.locator('svg').evaluate((el,[w,h])=>{el.setAttribute('width',w);el.setAttribute('height',h)},[w,h]);
   await page.locator('svg').screenshot({path:path.join(root,'assets',name+'.png'),omitBackground:true});
  }
  await page.setViewportSize({width:1440,height:920});await goto('dist/motionforge.html');
  await page.waitForFunction(()=>document.querySelectorAll('.preset').length===10);
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.locator('#timeline').evaluate(el=>{el.value='1.7';el.dispatchEvent(new Event('input'))});
  await page.screenshot({path:path.join(root,'docs','preview.png'),fullPage:true});
  await page.locator('[data-lang="ru"]').click();assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  await page.screenshot({path:path.join(root,'docs','preview-ru.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(root,'docs','mobile.png'),fullPage:true});
  await page.locator('[data-lang="en"]').click();assert.equal(await page.locator('#catalog-heading').innerText(),'Effects');
  await page.locator('[data-lang="ru"]').click();await page.reload();await page.waitForFunction(()=>document.querySelectorAll('.preset').length===10);assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(root,'docs','brand-report.json'),JSON.stringify({status:'PASS',assets:['mark.png 256x256','favicon.png 64x64','banner.png 1200x400'],standaloneLanguages:['en','ru'],languagePersistence:true,desktop:'1440x920',mobile:'390x844',externalRequests:external.length,pageErrors:errors.length},null,2));
  console.log('Brand assets and standalone app PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
