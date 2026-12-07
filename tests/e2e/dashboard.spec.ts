import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('landing links, demo, decision lab and persistence',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('Your semester');
 await page.getByRole('link',{name:'Explore live demo'}).click();
 await expect(page.getByText('6 consecutive attended lectures needed to reach 75%.')).toBeVisible();
 await page.locator('#missed').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
 await expect(page.getByText('12 consecutive attended lectures needed to reach 75%.')).toBeVisible();
 await page.getByRole('button',{name:'Reset scenario'}).click();await expect(page.locator('#missed')).toHaveValue('0');
 await page.getByRole('button',{name:'Miss one more'}).click();await expect(page.locator('#missed')).toHaveValue('1');
 await page.getByRole('button',{name:'Mark attended Software Engineering'}).click();await expect(page.getByText('37/51 · target 75%')).toBeVisible();
 await page.getByRole('button',{name:'Mark missed Software Engineering'}).click();await expect(page.getByText('37/52 · target 75%')).toBeVisible();
 const api=page.waitForResponse(r=>r.url().endsWith('/api/plan'));
 await page.getByRole('button',{name:'Generate coaching advice'}).click();expect((await api).status()).toBe(200);
 await expect(page.getByText('Refreshed · Rules engine')).toBeVisible();
 await page.reload();await expect(page.getByText('37/52 · target 75%')).toBeVisible();
 expect(errors).toEqual([]);
});
test('all data actions, input validation, confirmation, and undo',async({page})=>{
 await page.goto('/workspace');await expect(page.getByRole('button',{name:'Load demo'})).toBeEnabled();
 await page.getByLabel('Subject name').fill('Mathematics');await page.getByLabel('Attended',{exact:true}).fill('36');await page.getByLabel('Total',{exact:true}).fill('50');
 await page.getByRole('button',{name:'Add subject'}).click();await expect(page.getByRole('heading',{name:'Mathematics',level:3})).toBeVisible();
 await page.getByLabel('Subject name').fill('Invalid');await page.getByLabel('Attended',{exact:true}).fill('51');await page.getByLabel('Total',{exact:true}).fill('50');await page.getByRole('button',{name:'Add subject'}).click();await expect(page.locator('p.error[role=alert]')).toBeVisible();
 await page.getByRole('button',{name:'Remove Mathematics'}).click();await expect(page.getByRole('heading',{name:'Mathematics',level:3})).toHaveCount(0);await page.getByRole('button',{name:'Undo'}).click();await expect(page.getByRole('heading',{name:'Mathematics',level:3})).toBeVisible();
 await page.getByLabel('Assignment or exam').fill('SQL exam');await page.getByLabel('Days until due').fill('0');await page.getByLabel('Minutes',{exact:true}).fill('60');await page.getByRole('button',{name:'Add deadline'}).click();await expect(page.getByRole('heading',{name:'SQL exam'})).toBeVisible();
 await page.getByRole('button',{name:'Move SQL exam one day later'}).click();await expect(page.locator('.task .tag')).toHaveText('1d');await page.getByLabel('Study time available (minutes)').fill('30');await expect(page.locator('.plan-number')).toContainText('30 / 30');
 await page.getByRole('button',{name:'Complete SQL exam'}).click();await expect(page.getByRole('heading',{name:'SQL exam'})).toHaveCount(0);await page.getByRole('button',{name:'Undo'}).click();await expect(page.getByRole('heading',{name:'SQL exam'})).toBeVisible();
 await page.goto('/workspace?demo=1');await expect(page.getByRole('button',{name:'Confirm demo'})).toBeVisible();await page.getByRole('button',{name:'Cancel'}).click();await expect(page.getByRole('heading',{name:'Mathematics',level:3})).toBeVisible();
 await page.getByRole('button',{name:'Load demo'}).click();await page.getByRole('button',{name:'Confirm demo'}).click();await expect(page.getByRole('heading',{name:'Software Engineering'}).first()).toBeVisible();
 await page.getByRole('button',{name:'Reset',exact:true}).click();await page.getByRole('button',{name:'Confirm reset'}).click();await expect(page.getByText('Add a subject or load the demo to start.')).toBeVisible();
});
test('mobile layouts, touch workflow and automated accessibility',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage();await page.goto('/');await page.getByRole('link',{name:'Explore live demo'}).tap();await expect(page.getByText('6 consecutive attended lectures needed to reach 75%.')).toBeVisible();
 await page.getByRole('button',{name:'Miss one more'}).tap();await expect(page.locator('#missed')).toHaveValue('1');await context.close();
 const desktopContext=await browser.newContext();const desktop=await desktopContext.newPage();for(const route of ['/','/workspace?demo=1']){await desktop.goto(route);if(route.includes('workspace'))await expect(desktop.getByRole('button',{name:'Load demo'})).toBeEnabled();for(const width of [320,375,390,768,1024,1440]){await desktop.setViewportSize({width,height:900});expect(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()}await desktop.setViewportSize({width:390,height:844});const results=await new AxeBuilder({page:desktop}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(results.violations.map(v=>v.id)).toEqual([])}await desktopContext.close();
});
test('SEO and 404 routes',async({page,request})=>{await page.goto('/');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://campuspilot-ai-ten.vercel.app');for(const path of ['/robots.txt','/sitemap.xml','/icon.svg','/opengraph-image'])expect((await request.get(path)).status()).toBe(200);await page.goto('/not-a-campus-route');await expect(page.getByRole('heading',{name:'Off course?'})).toBeVisible();await page.getByRole('link',{name:'Return home'}).click();await expect(page.getByRole('heading',{level:1})).toContainText('Your semester')});

test('semester feasibility, subject switching and local action-plan download',async({page})=>{
 await page.goto('/workspace?demo=1');await expect(page.getByRole('heading',{name:'Can I still reach my target?'})).toBeVisible();
 const lab=page.locator('#forecast');
 await expect(lab.getByRole('heading',{name:'Attend 1 more planned lecture.'})).toBeVisible();
 await lab.getByRole('button',{name:'Compare perfect attendance'}).click();await expect(lab.getByRole('heading',{name:'Your plan meets the target.'})).toBeVisible();
 await lab.getByLabel('Remaining lectures').fill('4');await expect(lab.getByRole('heading',{name:'Even perfect future attendance is insufficient.'})).toBeVisible();
 await lab.getByLabel('Forecast subject').selectOption('s2');await expect(lab.getByRole('heading',{name:'Your plan meets the target.'})).toBeVisible();
 await lab.getByRole('button',{name:'Reset forecast'}).click();await expect(lab.getByLabel('Remaining lectures')).toHaveValue('10');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download action plan (.txt)'}).click();expect((await download).suggestedFilename()).toBe('campuspilot-action-plan.txt');
});

test('calendar, recorded trends, theme persistence and system dark mode',async({page})=>{
 await page.goto('/workspace?demo=1');await expect(page.getByRole('button',{name:'Load demo'})).toBeEnabled();
 const cal=page.locator('#calendar');await expect(cal.getByRole('heading',{name:'Deadline calendar'})).toBeVisible();
 await cal.getByRole('button',{name:'Next month'}).click();await cal.getByRole('button',{name:'Today',exact:true}).click();
 await cal.getByRole('button',{name:'Use date for new deadline'}).click();await expect(page.locator('#deadline-title')).toBeFocused();
 await page.getByLabel('Assignment or exam').fill('Calendar exam');await page.getByRole('button',{name:'Add deadline'}).click();await expect(page.getByRole('heading',{name:'Calendar exam'})).toBeVisible();
 await expect(cal.getByText('Calendar exam')).toBeVisible();
 await page.getByRole('button',{name:'Mark attended Software Engineering'}).click();await expect(page.getByRole('img',{name:/Attendance trend for Software Engineering/})).toBeVisible();
 await page.locator('#analytics').getByText('Recorded attendance data',{exact:false}).click();await expect(page.locator('#analytics tbody tr')).toHaveCount(2);
 await page.getByLabel('Appearance').selectOption('dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.getByLabel('Appearance')).toHaveValue('dark');await expect(page.getByRole('img',{name:/Attendance trend for Software Engineering/})).toBeVisible();await expect(cal.getByText('Calendar exam')).toBeVisible();
 const dark=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(dark.violations.map(v=>v.id)).toEqual([]);
 await page.emulateMedia({colorScheme:'dark'});await page.getByLabel('Appearance').selectOption('system');await expect(page.locator('html')).toHaveAttribute('data-theme','system');expect(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
 await page.getByLabel('Appearance').selectOption('light');expect(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme)).toBe('light');
});

test('absolute deadlines remain fixed across device midnight and can be edited',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
 await page.goto('/workspace?demo=1');
 await expect(page.getByRole('button',{name:'Load demo'})).toBeEnabled();
 const task=page.locator('.task').filter({has:page.getByRole('heading',{name:'Software Engineering assignment'})});
 const date=await task.locator('input[type=date]').inputValue();
 await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await expect(task.locator('.tag')).toHaveText('Overdue');
 await expect(task.locator('input[type=date]')).toHaveValue(date);
 await task.getByLabel('Reschedule Software Engineering assignment').fill('2026-12-20');
 await expect(task.locator('.tag')).toHaveText('10d');
 await page.reload();await expect(task.locator('input[type=date]')).toHaveValue('2026-12-20');
});
test('landing dark and light themes pass automated accessibility',async({page})=>{
 await page.goto('/');await page.getByLabel('Appearance').selectOption('dark');
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(result.violations.map(v=>v.id)).toEqual([]);
 await page.getByRole('link',{name:'Get started'}).click();await expect(page.getByLabel('Appearance')).toHaveValue('dark');
 await page.getByLabel('Appearance').selectOption('light');await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('coaching minimizes transmitted records and browser security headers are present',async({page})=>{
 const response=await page.goto('/workspace?demo=1');expect(response?.headers()['content-security-policy']).toContain("script-src-attr 'none'");expect(response?.headers()['cross-origin-opener-policy']).toBe('same-origin');
 await expect(page.getByRole('button',{name:'Load demo'})).toBeEnabled();
 const requestPromise=page.waitForRequest(r=>r.url().endsWith('/api/plan'));
 await page.getByRole('button',{name:'Generate coaching advice'}).click();
 const payload=(await requestPromise).postData()??'';expect(payload).not.toContain('Software Engineering');expect(payload).not.toContain('SQL practice');expect(payload).not.toContain('history');expect(payload).not.toContain('dueDate');
 await expect(page.getByText('Refreshed · Rules engine')).toBeVisible();
});
