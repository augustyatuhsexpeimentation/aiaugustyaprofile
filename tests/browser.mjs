// Optional browser QA. See README.md for installation and QA.md for checks run.
import { chromium, firefox, webkit } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { projects } from '../src/content.mjs';
const server=spawn(process.execPath,['scripts/dev.mjs','--production'],{env:{...process.env,PORT:'4178'},stdio:['ignore','pipe','pipe']});
const base='http://localhost:4178';
const errors=[];
try{
  let ready=false;for(let i=0;i<100;i++){try{const response=await fetch(base);if(response.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready,'Preview server did not start');
  for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
    const browser=await engine.launch({headless:true});
    try{
      const page=await browser.newPage();page.on('pageerror',error=>errors.push(`${name}: ${error.message}`));
      for(const width of [320,375,390,768,1024,1440]){
        await page.setViewportSize({width,height:900});
        for(const route of ['/',...projects.map(p=>`/projects/${p.slug}/`),'/resume/']){
          await page.goto(base+route);await page.waitForLoadState('networkidle');
          assert(await page.locator('h1').isVisible(),`${name}, ${width}: ${route} missing heading`);
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${name}, ${width}: overflow on ${route}`);
        }
      }
      await page.setViewportSize({width:390,height:844});await page.goto(base);
      await page.getByRole('button',{name:'Open navigation'}).click();assert(await page.getByRole('navigation',{name:'Main navigation'}).isVisible());await page.keyboard.press('Escape');assert(await page.getByRole('button',{name:'Open navigation'}).isFocused());
      await page.getByRole('button',{name:'Predictive ML',exact:true}).click();assert.equal(await page.locator('.project-card:visible').count(),1);
      await page.goto(base+'/projects/clinical-evidence/');await page.locator('[data-record="2"]').click();assert.match(await page.locator('#assertion-title').textContent(),/Newly received/);
      await page.goto(base+'/projects/scientific-retrieval/');await page.getByRole('button',{name:'Evidence-aware ranking'}).click();assert.match(await page.locator('.retrieval-row h4').first().textContent(),/after prior/);await page.getByRole('button',{name:'Inspect source'}).first().click();assert(await page.locator('#source-panel').isVisible());
      await page.goto(base+'/projects/patient-support/');await page.locator('#capacity').focus();await page.keyboard.press('Home');for(let i=0;i<7;i++)await page.keyboard.press('ArrowRight');assert.equal(await page.locator('.patient-case.selected').count(),8);
      await page.goto(base+'/projects/medical-information/');for(let i=0;i<4;i++)await page.locator('#workflow-next').click();assert(await page.locator('#workflow-approve').isVisible());await page.locator('#workflow-approve').click();await page.locator('#workflow-fail').click();await page.locator('#workflow-next').click();assert.match(await page.locator('#workflow-log').textContent(),/No duplicate/);
      await page.goto(base+'/projects/evaluation-platform/');await page.getByRole('button',{name:'Candidate B'}).click();await page.getByRole('button',{name:'Run release checks'}).click();assert.match(await page.locator('#release-verdict').textContent(),/blocked/);
      await page.goto(base+'/projects/clinical-evidence/');await page.locator('.economics summary').click();await page.locator('#saved-minutes').focus();await page.keyboard.press('Home');assert.match(await page.locator('#net-value').textContent(),/-\$3,500,000/);
      await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base);assert(await page.locator('body').evaluate(el=>el.classList.contains('motion-off')));
      const response=await page.goto(base+'/not-a-page');assert.equal(response.status(),404);
      console.log(`${name}: routes, responsive widths, interactions, and reduced motion passed.`);
    }finally{await browser.close();}
  }
  assert.deepEqual(errors,[],'Browser runtime errors');
}finally{server.kill('SIGTERM');}
