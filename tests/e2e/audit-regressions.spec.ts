import {test,expect} from '@playwright/test';
test('a stale second tab cannot replace newer saved academic records',async({context,page})=>{
 await page.goto('/workspace');await expect(page.getByRole('button',{name:'Add subject'})).toBeEnabled();
 const other=await context.newPage();await other.goto('/workspace');await expect(other.getByRole('button',{name:'Add subject'})).toBeEnabled();
 await page.getByLabel('Subject name').fill('First-tab course');await page.getByRole('button',{name:'Add subject'}).click();
 await expect(page.getByRole('heading',{name:'First-tab course',level:3,exact:true})).toBeVisible();
 await expect(other.getByRole('button',{name:'Reload saved records'})).toBeVisible({timeout:2000});
 await expect(other.getByRole('button',{name:'Add subject'})).toBeDisabled();
 await expect(other.getByRole('button',{name:'Reset',exact:true})).toBeDisabled();
 await other.getByRole('button',{name:'Reload saved records'}).click();
 await expect(other.getByRole('heading',{name:'First-tab course',level:3,exact:true})).toBeVisible();
 await other.getByLabel('Subject name').fill('Second-tab course');await other.getByRole('button',{name:'Add subject'}).click();
 await expect(other.getByRole('heading',{name:'Second-tab course',level:3,exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'First-tab course',level:3,exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Second-tab course',level:3,exact:true})).toBeVisible();
 await other.close();
});
test('empty attendance history is explicitly unknown',async({page})=>{
 await page.goto('/workspace');await page.getByLabel('Subject name').fill('New course');await page.getByRole('button',{name:'Add subject'}).click();
 const brief=page.locator('.flight-brief');await expect(brief.getByRole('heading',{name:'Record your first classes.'})).toBeVisible({timeout:2000});
 await expect(brief.locator('.recovery-figure strong')).toHaveText('—');
 await page.getByRole('button',{name:'Mark attended New course'}).click();
 await expect(brief.getByRole('heading',{name:'Stay on course.'})).toBeVisible();
});
