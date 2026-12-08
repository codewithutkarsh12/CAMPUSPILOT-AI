import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('campus entry fails closed and fictional demo is independently available',async({page})=>{
 await page.goto('/');await page.getByRole('link',{name:'Campus',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('Institutional access is not enabled in this environment.');
 await page.getByRole('link',{name:'Explore fictional dashboard'}).click();
 await expect(page.getByRole('heading',{name:'Administrator dashboard.'})).toBeVisible();
 await expect(page.getByText('Demo mode — fictional records only')).toBeVisible();
 await expect(page.locator('.campus-record')).toHaveCount(6);
 await page.getByLabel('Attendance status').selectOption('below_target');await expect(page.locator('.campus-record')).toHaveCount(2);
 await page.getByLabel('Search name, email or class').fill('nonexistent');await expect(page.getByRole('heading',{name:'No matching records'})).toBeVisible();
 await page.getByRole('button',{name:'Clear filters'}).click();await expect(page.locator('.campus-record')).toHaveCount(6);
 await page.getByLabel('Preview role').selectOption('faculty');await expect(page.getByRole('heading',{name:'Faculty dashboard.'})).toBeVisible();await expect(page.locator('.campus-record')).toHaveCount(3);
 await page.getByLabel('Preview role').selectOption('student');await expect(page.getByRole('heading',{name:'Student dashboard.'})).toBeVisible();await expect(page.locator('.campus-record')).toHaveCount(2);
 await expect(page.locator('.campus-email')).toHaveCount(0);await expect(page.getByText('Study Coach email alerts')).toHaveCount(0);
 await page.getByRole('link',{name:'Open personal planner'}).click();await expect(page).toHaveURL(/workspace/);
});
test('campus mobile, keyboard, dark appearance and reduced motion',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/campus/demo');
 await page.getByLabel('Preview role').focus();await page.keyboard.press('ArrowDown');
 await expect(page.getByRole('heading',{name:'Faculty dashboard.'})).toBeVisible();
 await page.getByLabel('Appearance').selectOption('dark');
 await expect(page.getByLabel('Appearance')).toHaveValue('dark');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
 expect(await page.locator('.campus-progress span').first().evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
 const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(a.violations.map(v=>v.id)).toEqual([]);
});
