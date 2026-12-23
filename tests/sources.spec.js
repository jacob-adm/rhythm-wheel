const {test,expect}=require('@playwright/test');
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
test('SOURCES.md covers every rhythm on the page, each with a link',async({page})=>{
 await page.goto('file://'+path.join(root,'site','index.html'));
 const parts=fs.readFileSync(path.join(root,'SOURCES.md'),'utf8').split(/^## /m).slice(1),listed=parts.map(p=>p.split('\n')[0]);
 expect([...listed].sort()).toEqual((await page.locator('#pick button').allTextContents()).sort());
 for(const p of parts)expect(p,p.split('\n')[0]).toMatch(/\]\(https:\/\//);
});
