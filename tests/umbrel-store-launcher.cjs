// Local browser sample of the generated launcher, not the real Umbrel App Store.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createServer}=require('node:net');
const {setTimeout:pause}=require('node:timers/promises');
const {resolve,join}=require('node:path');
const {tmpdir}=require('node:os');
const {mkdtemp,writeFile,rm}=require('node:fs/promises');
const {mkdirSync}=require('node:fs');
const {chromium}=require('playwright-core');
const app=process.env.JARVIS_STORE_APP, screenshots=process.env.JARVIS_STORE_SCREENSHOTS;
if(!app)throw Error('Set JARVIS_STORE_APP to the generated app folder.');
async function boot(target){
 const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
 const port=probe.address().port;await new Promise(r=>probe.close(r));
 const url=`http://127.0.0.1:${port}`;
 const temp=await mkdtemp(join(tmpdir(),'jarvis-launch-card-'));
 const config=join(temp,'lan-url.txt');
 if(target)await writeFile(config,target+'\n');
 const child=spawn(process.execPath,['server.mjs'],{cwd:resolve(app,'launcher'),env:{PATH:process.env.PATH,PORT:String(port),JARVIS_LAN_URL_FILE:config},stdio:['ignore','ignore','inherit']});
 const stop=async()=>{if(child.exitCode===null&&child.signalCode===null){const exited=once(child,'exit');child.kill();await exited;}await rm(temp,{recursive:true,force:true});};
 for(let i=0;i<36;i++){
  if(await fetch(url,{signal:AbortSignal.timeout(250)}).then(r=>r.ok).catch(()=>false))return {url,stop};
  if(child.exitCode!==null)break;
  await pause(50);
 }
 await stop();throw Error('Launcher did not answer.');
}
(async()=>{
 if(screenshots)mkdirSync(screenshots,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
  for(const [target,state,id] of [['','Setup needed','setup'],['https://jarvis-fixture.invalid:8196','Private address configured','configured'],['https://sample:fake@jarvis-fixture.invalid:8196','Setup needed','invalid']]){
   const {url,stop}=await boot(target);
   const page=await browser.newPage({viewport:id==='configured'?{width:1240,height:770}:{width:390,height:844}});
   try{
    const response=await page.goto(url);
    assert.equal((await response.allHeaders())['permissions-policy'],'microphone=(), camera=(), geolocation=()');
    await page.getByRole('heading',{name:'OpenJarvis'}).waitFor();
    await page.getByText(state,{exact:true}).waitFor();
    const link=page.getByRole('link',{name:'Open Jarvis',exact:true});
    if(id==='configured'){
     assert.equal(await link.getAttribute('href'),target);
     assert.equal(await link.getAttribute('target'),'_blank');
     assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
    }else assert.equal(await link.count(),0);
    assert.equal((await fetch(`${url}/api/converse`,{method:'POST'})).status,404);
    await page.locator('img').evaluate(img=>img.decode());
    if(screenshots&&id!=='invalid')await page.screenshot({path:resolve(screenshots,`openjarvis-umbrel-${id}.png`),fullPage:true});
   }finally{await page.close();await stop();}
  }
  console.log('Generated launcher booted in Chromium for missing, configured and invalid origins. It exposed no mic or conversation endpoint.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
