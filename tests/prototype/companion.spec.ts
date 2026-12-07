import { test, expect } from '@playwright/test';

test('companion follows scroll in both directions without obscuring content',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/prototype/scroll-companion');
  const companion=page.getByTestId('scroll-companion');
  await expect(companion).toHaveCSS('opacity','1');
  const start=await companion.boundingBox();
  await page.locator('#question').scrollIntoViewIfNeeded();
  await expect.poll(async()=>await companion.evaluate(el=>el.getBoundingClientRect().width)).toBeLessThan(start!.width-30);
  const result=await companion.evaluate(element=>{
    const r=element.getBoundingClientRect();
    const overlaps=[...document.querySelectorAll('[data-companion-avoid]')].filter(el=>{
      const q=el.getBoundingClientRect();
      return r.left<q.right && r.right>q.left && r.top<q.bottom && r.bottom>q.top;
    }).length;
    return {overlaps,clickThrough:getComputedStyle(element).pointerEvents,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  expect(result).toEqual({overlaps:0,clickThrough:'none',overflow:false});
  await page.getByRole('link',{name:'Cath Notado, beginning'}).click();
  await expect.poll(async()=>await companion.evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(start!.width-3);
  expect(errors).toEqual([]);
});

test('reduced motion uses still illustrations and keyboard navigation',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/prototype/scroll-companion');
  await expect(page.getByTestId('scroll-companion')).toBeHidden();
  await expect(page.locator('#hello .still-companion')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to the study'})).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('navigation').getByRole('link',{name:'Principles'}).click();
  await expect(page).toHaveURL(/#notice$/);
  await expect(page.locator('#notice .still-companion')).toBeVisible();
});

test('all seven stops render, images load, and the contact action remains a draft',async({page},testInfo)=>{
  await page.goto('/prototype/scroll-companion');
  await expect(page.locator('main > section')).toHaveCount(7);
  await expect(page.getByRole('heading',{level:1})).toContainText('Curiosity');
  await expect(page.getByTestId('scroll-companion')).toHaveCSS('opacity','1');
  await page.screenshot({path:testInfo.outputPath('hero.png')});
  await page.locator('#goodbye').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link',{name:'Write me a note'})).toHaveAttribute('href','mailto:notadocath@gmail.com');
  await expect.poll(()=>page.locator('.study-photo img').evaluateAll(images=>images.every(image=>(image as HTMLImageElement).complete&&(image as HTMLImageElement).naturalWidth>0))).toBe(true);
});

test('each stop keeps the character visible and outside the copy',async({page},testInfo)=>{
  if(testInfo.project.name==='mobile') {
    const session=await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate',{rate:6});
  }
  await page.goto('/prototype/scroll-companion');
  for(const id of ['hello','introduction','notice','question','make','recent-projects','goodbye']) {
    await page.locator('#'+id).scrollIntoViewIfNeeded();
    await expect(page.getByTestId('scroll-companion')).toHaveCSS('opacity','1');
    await expect.poll(()=>page.getByTestId('scroll-companion').evaluate(element=>{
      const r=element.getBoundingClientRect();
      return [...document.querySelectorAll('[data-companion-avoid]')].every(el=>{
        const q=el.getBoundingClientRect();
        return r.right<=q.left || r.left>=q.right || r.bottom<=q.top || r.top>=q.bottom;
      });
    })).toBe(true);
  }
});
