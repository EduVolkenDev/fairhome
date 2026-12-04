const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
import assert from 'node:assert/strict';
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})});const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.FAIRHOME_TEST_URL || 'http://127.0.0.1:4174';
const output=process.env.FAIRHOME_TEST_OUTPUT || 'work/recovery-checks';fs.mkdirSync(output,{recursive:true});
await page.goto(base+'/dashboard'); await page.waitForFunction(()=>localStorage.getItem('fairhome-app-state-v1')); 
const original=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')));
const categories=[['trash','Retirar o lixo'],['wash-dishes','Lavar louça'],['clothes-washing','Lavar roupa'],['vacuum-clean-swipe','Aspirar a sala'],['clean-bathroom','Limpar banheiro'],['clean-kitchen','Limpar cozinha'],['bed-sheets','Trocar lençóis']];
const seeded=JSON.parse(JSON.stringify(original));seeded.tasks=categories.map(([id,name])=>({...original.tasks[0],catalogId:undefined,id,name}));seeded.assignments=seeded.tasks.map(t=>({...original.assignments[0],id:'assignment-'+t.id,taskId:t.id,status:'pending'}));
await page.evaluate(s=>localStorage.setItem('fairhome-app-state-v1',JSON.stringify(s)),seeded);
await page.goto(base+'/tasks');
for(let i=0;i<categories.length;i++){
const [id,name]=categories[i];await page.getByRole('heading',{name,exact:true}).waitFor();await page.waitForTimeout(1000);
const art=page.locator('.fair-scene-entering .fair-task-art');await art.waitFor();assert.equal(await art.getAttribute('src'),'/assets/tasks/'+id+'.webp');assert.ok(await art.evaluate(img=>img.complete&&img.naturalWidth>0));
if(i===0){await page.getByRole('button',{name:'Marcar como concluída',exact:true}).click();await page.getByRole('button',{name:'Concluída · Reabrir',exact:true}).waitFor();await page.reload();await page.getByRole('button',{name:'Concluída · Reabrir',exact:true}).click();await page.getByRole('button',{name:'Marcar como concluída',exact:true}).waitFor();}
await page.screenshot({path:output+'/scene-'+id+'.png'});
if(i<categories.length-1)await page.getByRole('button',{name:'Próxima tarefa abaixo',exact:true}).click();
}
await page.keyboard.press('ArrowUp');await page.getByRole('heading',{name:'Limpar cozinha',exact:true}).waitFor();
await page.getByRole('button',{name:'Gerenciar tarefas',exact:true}).click();await page.getByRole('heading',{name:'Tarefas',exact:true}).waitFor();
await page.goto(base+'/members');await page.getByRole('button',{name:'Alterar avatar de '+original.members[0].displayName,exact:true}).click();await page.getByRole('button',{name:'Escolher avatar 1',exact:true}).click();
await page.reload();await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).members[0].avatarId),'avatar-1');
await page.getByRole('button',{name:'Adicionar morador',exact:true}).click();await page.getByPlaceholder('Nome do morador').fill('Teste recuperação');await page.getByRole('button',{name:'Escolher avatar 37',exact:true}).click();await page.getByRole('button',{name:'Adicionar morador',exact:true}).last().click();await page.reload();await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).members.at(-1).avatarId),'avatar-37');
await page.goto(base+'/dashboard');assert.ok(await page.locator('img[src="/assets/avatars/avatar-1.webp"]').count());
await page.goto(base+'/tasks');await page.waitForFunction(()=>document.querySelector('img[src="/assets/avatars/avatar-1.webp"]'));assert.ok(await page.locator('img[src="/assets/avatars/avatar-1.webp"]').count());
// All recovered avatars must decode in the browser.
const manifest=JSON.parse(fs.readFileSync(new URL('../docs/recovery-assets.json',import.meta.url)));
for(const a of manifest.avatars){assert.ok(await page.evaluate(src=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image.naturalWidth>0);image.onerror=()=>resolve(false);image.src=src}),a.file),a.id)}
// Full onboarding: owner, new resident and their persisted portraits.
await page.evaluate(()=>localStorage.setItem('fairhome-onboarding-draft-v1',JSON.stringify({houseName:'Casa recuperada',houseType:'family',members:[]})));
await page.goto(base+'/onboarding/members');await page.getByRole('button',{name:'Escolher avatar 2',exact:true}).click();await page.getByRole('button',{name:'Adicionar morador',exact:true}).click();await page.getByPlaceholder('Nome do morador').fill('Morador teste');await page.locator('fieldset').last().getByRole('button',{name:'Escolher avatar 3',exact:true}).click();await page.getByRole('button',{name:'Adicionar',exact:true}).click();await page.getByRole('button',{name:'Continuar →',exact:true}).click();await page.getByRole('button',{name:/Criar rotina justa/}).click();await page.waitForURL('**/dashboard');await page.waitForTimeout(300);
assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).members.map(m=>m.avatarId)),['avatar-2','avatar-3']);await page.screenshot({path:output+'/onboarding-complete.png'});
// Old saved data with no avatar ID remains readable.
await page.evaluate(s=>localStorage.setItem('fairhome-app-state-v1',JSON.stringify({...s,members:s.members.map(m=>({...m,avatarId:undefined}))})),original);await page.goto(base+'/members');await page.waitForTimeout(300);assert.equal(await page.locator('img[src*="/avatars/"]').count(),0);
// No tasks: management remains reachable.
await page.evaluate(s=>localStorage.setItem('fairhome-app-state-v1',JSON.stringify({...s,tasks:[],assignments:[]})),original);await page.goto(base+'/tasks');await page.getByRole('button',{name:'Adicionar tarefa',exact:true}).first().waitFor();
assert.deepEqual(errors,[]);
await browser.close();console.log('PASS: sete cenas, imagens, concluir/reabrir e persistir, navegação, 37 avatares, edição, inclusão, onboarding completo, dados antigos e lista vazia. Sem erros de JavaScript.');
})().catch(e=>{console.error(e);process.exit(1)});
