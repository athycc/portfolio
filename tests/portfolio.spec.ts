import { test, expect } from '@playwright/test';

test.beforeEach(async({page})=>{await page.addInitScript(()=>sessionStorage.setItem('cath-wonder-visit','1'));});

test('Home uses original photos, three-page navigation and a dimensional project sequence',async({page},testInfo)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toContainText('Curiosity');
  await expect(page.locator('.wonder-header nav a')).toHaveCount(3);
  await expect(page.locator('.poster-photo img')).toHaveAttribute('src','/about/catherine-speaking-425.webp');
  await expect(page.locator('.poster-film video')).toHaveAttribute('poster','/projects/scd-mega-highlights.webp');
  await expect(page.locator('.intro-portrait img')).toHaveAttribute('src','/about/catherine-portrait-480.webp');
  await expect(page.locator('.question-composition img')).toHaveAttribute('src','/about/catherine-robotics-1080.webp');
  await expect(page.locator('.prism-face')).toHaveCount(6);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.getByTestId('scroll-companion')).toHaveCSS('opacity','1');
  await page.screenshot({path:testInfo.outputPath('home.png')});
  await page.getByRole('navigation').getByRole('link',{name:'Projects',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('14 of 14 projects');
  expect(errors).toEqual([]);
});

test('filters preserve all 14 projects and work through keyboard-operable buttons',async({page})=>{
  await page.goto('/projects');
  await expect(page.locator('.work-item')).toHaveCount(14);
  const data=page.getByRole('button',{name:'Data & Analytics',exact:true});await data.focus();await page.keyboard.press('Enter');
  await expect(data).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.work-item')).toHaveCount(2);
  await expect(page.locator('[data-project-id="backlog"]')).toBeVisible();
  await expect(page.locator('[data-project-id="looker"]')).toBeVisible();
  await expect(page.locator('[data-project-id="backlog"] img')).toHaveAttribute('src','/projects/archive/backlog.webp');
  await expect(page.locator('[data-project-id="looker"] img')).toHaveAttribute('src','/projects/archive/financial.webp');
  await page.getByRole('button',{name:'Automation & AI',exact:true}).click();await expect(page.locator('.work-item')).toHaveCount(2);
  await page.getByRole('button',{name:'Other',exact:true}).click();await expect(page.locator('.work-item')).toHaveCount(4);
  await page.getByRole('button',{name:'All',exact:true}).click();await expect(page.locator('.work-item')).toHaveCount(14);
  await expect(page.locator('[data-project-id="community"]')).toBeVisible();
  await expect(page.locator('[data-project-id="internhub"]')).toBeVisible();
});

test('full Home keeps the companion clear and rotates projects on desktop scroll',async({page},testInfo)=>{
  if(testInfo.project.name==='mobile'){
    test.setTimeout(60000);
    const session=await page.context().newCDPSession(page);await session.send('Emulation.setCPUThrottlingRate',{rate:6});
  }
  await page.goto('/');
  for(const id of ['hello','introduction','notice','question','make','recent-projects','goodbye']) {
    await page.locator('#'+id).scrollIntoViewIfNeeded();
    await expect(page.getByTestId('scroll-companion')).toHaveCSS('opacity','1');
  }
  if(testInfo.project.name==='desktop'){
    await page.locator('#recent-projects').evaluate(el=>window.scrollTo({top:(el as HTMLElement).offsetTop,behavior:'instant'}));
    await expect(page.locator('.featured-control')).toContainText('AWS Student Community Day South Summit');
    const before=await page.locator('.project-prism').evaluate(el=>getComputedStyle(el).transform);
    await page.locator('#recent-projects').evaluate(el=>window.scrollTo({top:(el as HTMLElement).offsetTop+((el as HTMLElement).offsetHeight-innerHeight)*.8,behavior:'instant'}));
    await expect(page.locator('.featured-control')).toContainText('Financial Dashboard');
    await expect.poll(()=>page.locator('.project-prism').evaluate(el=>getComputedStyle(el).transform)).not.toBe(before);
  }else{
    await expect(page.locator('.mobile-featured-card')).toHaveCount(6);
  }
});

test('every case study exists and QA contribution stays explicit',async({page,request})=>{
  for(const id of ['south','mega','sync','email','backlog','capycademy','robotics','looker','credivest','poro','gabay','skillgap','community','internhub']){
    const r=await request.get('/projects/'+id);expect(r.status()).toBe(200);expect(await r.text()).toContain('Problem &amp; goal');
  }
  await page.goto('/projects/sync');
  await expect(page.locator('.case-role')).toContainText('QA tester');
  await expect(page.getByRole('heading',{name:'Tools',exact:true})).toBeVisible();
  await expect(page.locator('.case-sections')).toContainText('Playwright');
  await expect(page.locator('.case-sections')).not.toContainText('Team & stakeholders');
  await expect(page.locator('.case-sections')).not.toContainText('What I’d do');
  const missing=await request.get('/a-page-that-does-not-exist');expect(missing.status()).toBe(404);expect(await missing.text()).toContain('A page still');
});

test('Contact preserves original photos, experience and privacy; form opens a draft',async({page,context},testInfo)=>{
  await page.goto('/contact');
  await expect(page.locator('.personal-photo-grid figure')).toHaveCount(3);
  await expect(page.locator('#experience')).toContainText('Exist Software Labs');
  await expect(page.locator('#experience')).toContainText('August 2026');
  await expect(page.locator('body')).not.toContainText('920 306 6498');
  await page.getByRole('button',{name:'Open email draft'}).click();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await page.getByLabel('Your name').fill('Portfolio Review');await page.getByLabel('Your email',{exact:true}).fill('review@example.com');await page.getByLabel('A little about your idea').fill('Testing the draft workflow.');
  let draft='';
  await page.route('mailto:**',route=>{draft=route.request().url();return route.abort();});
  await page.getByRole('button',{name:'Open email draft'}).click();
  await expect(page.getByRole('status').first()).toContainText('Your email draft is ready');
  // Mailto is a handoff, not a network send; no email is delivered by this test.
  if(draft) expect(draft).toContain('notadocath@gmail.com');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.screenshot({path:testInfo.outputPath('about.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('reduced motion has static projects; résumé and sharing artwork are real assets',async({page,request})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  await expect(page.getByTestId('scroll-companion')).toBeHidden();
  await expect(page.locator('.mobile-featured-card')).toHaveCount(6);
  await expect(page.locator('.prism-scene')).toBeHidden();
  await expect(page.locator('.visit-loader')).toHaveCount(0);
  const pdf=await request.get('/resume/catherine-notado.pdf');expect(pdf.status()).toBe(200);expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await request.get('/og/wonder-in-the-margins.png')).status()).toBe(200);
  expect((await request.get('/projects/archive/financial.webp')).status()).toBe(200);
  expect((await request.get('/GENAI.jpg')).status()).toBe(404);
});
