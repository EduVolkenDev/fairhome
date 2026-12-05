import assert from 'node:assert/strict'
import fs from 'node:fs'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base=process.env.FAIRHOME_TEST_URL || 'http://127.0.0.1:4174'
const output=process.env.FAIRHOME_TEST_OUTPUT || 'work/premium-checks'
fs.mkdirSync(output,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})})
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'/dashboard');await page.waitForFunction(()=>localStorage.getItem('fairhome-app-state-v1'))
 const initial=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
 // Desktop layout is genuinely wide, with persistent navigation.
 assert.ok((await page.locator('.app-shell').boundingBox()).width>1100)
 assert.ok(await page.getByRole('navigation',{name:'Navegação do aplicativo'}).isVisible())
 await page.getByRole('button',{name:'Semana toda',exact:true}).click()
 await page.getByRole('combobox',{name:'Filtrar por morador'}).selectOption(initial.members[0].id)
 await page.getByRole('button',{name:'Tenho até 15 minutos',exact:true}).click()
 const visible=await page.locator('.fair-dashboard-task h3').allTextContents()
 const valid=initial.tasks.filter(t=>t.estimatedMinutes<=15&&initial.assignments.some(a=>a.taskId===t.id&&a.memberId===initial.members[0].id)).map(t=>t.name)
 assert.ok(visible.length>0&&visible.every(name=>valid.includes(name)))
 await page.getByRole('button',{name:'Só pendentes',exact:true}).click()
 assert.equal(await page.locator('.fair-dashboard-task.is-done').count(),0)
 // Keyboard command search must navigate to the actual selected task, not the first one.
 await page.keyboard.press('Control+k');await page.getByRole('dialog').waitFor()
 await page.getByPlaceholder('Busque por tarefa, área ou morador').fill('plantas')
 await page.getByRole('dialog').getByRole('link',{name:/Regar as plantas/}).click()
 await page.getByRole('heading',{name:'Regar as plantas',exact:true}).waitFor()
 assert.ok(await page.locator('.premium-task-library').isVisible())
 await page.getByRole('textbox',{name:'Filtrar tarefas'}).fill('roupa')
 await page.getByRole('combobox',{name:'Filtrar por área'}).selectOption('Geral')
 await page.locator('.premium-library-list').getByRole('button',{name:/^Lavar roupa/}).click()
 await page.getByRole('heading',{name:'Lavar roupa',exact:true}).waitFor()
 await page.getByRole('textbox',{name:'Filtrar tarefas'}).press('ArrowDown')
 assert.equal(await page.locator('.fair-scene-entering h1').innerText(),'Lavar roupa')
 await page.screenshot({path:output+'/desktop-focus.png'})
 // Prominent portraits, native dialogs and persisted avatar choice.
 await page.goto(base+'/members');assert.equal(Math.round((await page.locator('.premium-member-portrait .fair-avatar').first().boundingBox()).width),128)
 await page.getByRole('button',{name:'Alterar avatar de '+initial.members[0].displayName,exact:true}).click()
 await page.getByRole('dialog').getByRole('button',{name:'Escolher avatar 37',exact:true}).click()
 await page.reload();await page.waitForTimeout(200)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).members[0].avatarId),'avatar-37')
 await page.getByRole('button',{name:'Adicionar morador',exact:true}).click()
 await page.getByRole('dialog').getByPlaceholder('Nome do morador').fill('Nova pessoa')
 await page.getByRole('dialog').getByRole('button',{name:'Escolher avatar 12',exact:true}).click()
 await page.getByRole('dialog').getByRole('button',{name:'Adicionar morador',exact:true}).click()
 await page.getByRole('heading',{name:'Nova pessoa',exact:true}).waitFor()
 // Rebalance is based on real tasks and cannot reassign completed work.
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
 await page.goto(base+'/balance')
 await page.getByRole('button',{name:'Equilibrar tarefas pendentes',exact:true}).click()
 await page.getByRole('status').waitFor()
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
 assert.deepEqual(after.assignments.filter(a=>a.status==='done'),before.assignments.filter(a=>a.status==='done'))
 assert.equal(after.assignments.length,before.assignments.length)
 const spread=s=>{const points=s.members.map(m=>s.assignments.filter(a=>a.memberId===m.id).reduce((sum,a)=>sum+a.points,0));return Math.max(...points)-Math.min(...points)}
 assert.ok(spread(after)<=spread(before))
 await page.reload();await page.waitForTimeout(200)
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).assignments),after.assignments)
 // All routes respond to phone, tablet, laptop and large desktop without horizontal clipping.
 for(const width of [360,768,1024,1440,1920]){
  await page.setViewportSize({width,height:900})
  for(const route of ['/dashboard','/tasks','/members','/balance','/onboarding','/onboarding/members','/onboarding/tasks']){
   await page.goto(base+route);await page.waitForTimeout(150)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${route} overflows at ${width}`)
   const box=await page.locator('.app-shell').boundingBox()
   assert.ok(box.x>=0&&box.x+box.width<=width+1,`${route} shell at ${width}`)
   if(width>=1024){assert.ok(box.width>700,`${route} remains a phone at ${width}`)}
   if(route.startsWith('/onboarding')&&width>=1024){
    const action=await page.locator('.premium-setup-actions').boundingBox();const form=await page.locator('.premium-setup-form').boundingBox();assert.ok(action.x>=form.x-1 && action.x+action.width<=form.x+form.width+1,'Setup action must remain inside its form')
   }
   if(route==='/tasks'){
    const button=await page.locator('.fair-scene-entering .fair-task-complete').boundingBox()
    assert.ok(button.y>=0&&button.y+button.height<900&&button.x>=box.x&&button.x+button.width<=width,`task action ${width}`)
   }
   if(width===1440||width===360){await page.locator('img').evaluateAll(imgs=>imgs.forEach(img=>img.loading='eager'));await page.waitForTimeout(150);await page.screenshot({path:output+'/'+route.slice(1).replaceAll('/','-')+'-'+width+'.png'})}
  }
 }
 // Desktop onboarding still leads to a usable house, with a real avatar and all 24 tasks.
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/onboarding')
 await page.getByRole('button',{name:/Com amigos/}).click();await page.getByRole('button',{name:'Continuar →',exact:true}).click()
 await page.getByPlaceholder('Ex: Apartamento 204').fill('Casa desktop')
 await page.getByRole('button',{name:'Continuar →',exact:true}).click()
 await page.getByRole('button',{name:'Escolher avatar 9',exact:true}).click()
 await page.getByRole('button',{name:'Continuar →',exact:true}).click()
 await page.getByRole('button',{name:'Selecionar todas as 24 tarefas',exact:true}).click()
 await page.getByRole('button',{name:'Criar rotina justa (24 tarefas) →',exact:true}).click()
 await page.waitForURL('**/dashboard');await page.waitForTimeout(200)
 const created=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
 assert.equal(created.house.name,'Casa desktop');assert.equal(created.tasks.length,24);assert.equal(created.members[0].avatarId,'avatar-9')
 assert.deepEqual(errors,[])
 console.log('PASS: desktop amplo, busca por teclado/deep link, biblioteca e filtros, avatares de 128 px, modais e persistência, redistribuição sem alterar concluídos, 7 páginas em 5 tamanhos e cadastro completo no desktop. Sem erros de JavaScript.')
} finally {await browser.close()}
