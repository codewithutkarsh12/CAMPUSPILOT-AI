import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('corrupt saved data is preserved until explicit reset',async({page})=>{
 await page.addInitScript(()=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','yes');localStorage.setItem('campuspilot-v1','invalid-json')}});
 await page.goto('/workspace');
 await expect(page.getByRole('button',{name:'Reset',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>localStorage.getItem('campuspilot-v1'))).toBe('invalid-json');
 await expect(page.getByRole('button',{name:'Add subject'})).toBeDisabled();
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await page.getByRole('button',{name:'Confirm reset'}).click();
 await expect(page.getByRole('button',{name:'Add subject'})).toBeEnabled();
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('campuspilot-v1'))).not.toBe('invalid-json');
});
test('FAQ keyboard operation and accurate disclosures',async({page})=>{
 await page.goto('/');
 const faq=page.locator('#faq'),questions=faq.getByRole('button');
 await expect(questions).toHaveCount(11);
 await questions.first().focus();await page.keyboard.press('ArrowDown');await expect(questions.nth(1)).toBeFocused();
 await page.keyboard.press('Enter');await expect(questions.nth(1)).toHaveAttribute('aria-expanded','true');
 await expect(faq.getByText('Attended lectures divided by total lectures', {exact:false})).toBeVisible();
 await questions.nth(8).click();await expect(questions.nth(1)).toHaveAttribute('aria-expanded','false');await expect(faq.getByText('Gemini is disabled', {exact:false})).toBeVisible();
 await page.keyboard.press('Home');await expect(questions.first()).toBeFocused();
 await page.keyboard.press('End');await expect(questions.last()).toBeFocused();
 const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(axe.violations.map(v=>v.id)).toEqual([]);
});
