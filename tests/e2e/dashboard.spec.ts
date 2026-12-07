import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('demo, scenario, attendance, study, API and persistence',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.getByRole('button',{name:'Load demo'}).click();
 await expect(page.getByText('6 consecutive attended lectures needed to reach 75%.')).toBeVisible();
 await page.locator('#missed').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
 await expect(page.getByText('12 consecutive attended lectures needed to reach 75%.')).toBeVisible();
 await page.getByRole('button',{name:'Mark attended Software Engineering'}).click();
 await expect(page.getByText('37/51 · target 75%')).toBeVisible();
 const api=page.waitForResponse(r=>r.url().endsWith('/api/plan'));
 await page.getByRole('button',{name:'Generate coaching advice'}).click();expect((await api).status()).toBe(200);
 await expect(page.getByRole('button',{name:'Generate coaching advice'})).toBeEnabled();
 await page.reload();await expect(page.getByText('37/51 · target 75%')).toBeVisible();
 expect(errors).toEqual([]);
});
test('mobile layouts have no document overflow and axe checks',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Load demo'}).click();
 for(const width of [320,375,390,768,1024,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()}
 await page.setViewportSize({width:390,height:844});
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(results.violations.map(v=>v.id)).toEqual([]);
});
