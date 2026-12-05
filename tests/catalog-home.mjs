import fs from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.env.FAIRHOME_TEST_URL || 'http://127.0.0.1:4174'
const output = process.env.FAIRHOME_TEST_OUTPUT || 'work/catalog-checks'
fs.mkdirSync(output, { recursive: true })
const assets = JSON.parse(fs.readFileSync(new URL('../docs/task-catalog-assets.json', import.meta.url)))
const browser = await chromium.launch({headless:true,...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})})
try {
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'/dashboard')
  await page.waitForFunction(()=>localStorage.getItem('fairhome-app-state-v1'))
  const initial=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
  assert.equal(initial.tasks.length,24)
  assert.equal(new Set(initial.tasks.map(t=>t.catalogId)).size,24)
  assert.equal(new Set(initial.tasks.map(t=>t.id)).size,24)
  assert.ok(initial.tasks.every(t=>initial.assignments.some(a=>a.taskId===t.id)))
  // Every illustration must be served, decoded and selected by its task scene.
  await page.goto(base+'/tasks')
  for(let i=0;i<24;i++){
    const task=initial.tasks[i]
    const scene=page.locator('.fair-scene-entering')
    await page.getByRole('heading',{name:task.name,exact:true}).waitFor()
    const art=scene.locator('img.fair-task-art')
    assert.equal(await art.getAttribute('src'),'/assets/tasks/'+task.catalogId+'.webp')
    await page.waitForFunction(src=>{const img=document.querySelector(`img.fair-task-art[src="${src}"]`);return img?.complete&&img.naturalWidth>0},'/assets/tasks/'+task.catalogId+'.webp')
    if(i<23){await page.waitForTimeout(1200);await page.getByRole('button',{name:'Próxima tarefa abaixo',exact:true}).click()}
  }
  // Upgrade old data, keep existing IDs/status/avatars/custom tasks, avoid duplicates.
  const old={...initial,tasks:[{...initial.tasks[0],catalogId:undefined}, {...initial.tasks[1],id:'custom-task',catalogId:undefined,name:'Preparar café da manhã'}],assignments:[{...initial.assignments.find(a=>a.taskId===initial.tasks[0].id),status:'done',completedAt:'2026-12-04T12:00:00Z'}],catalogVersion:undefined}
  await page.evaluate(s=>localStorage.setItem('fairhome-app-state-v1',JSON.stringify(s)),old)
  await page.goto(base+'/dashboard')
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).catalogVersion===2)
  const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')))
  assert.equal(migrated.tasks.length,25)
  assert.deepEqual(migrated.assignments[0],old.assignments[0])
  assert.deepEqual(migrated.members,old.members)
  assert.ok(migrated.tasks.some(t=>t.id==='custom-task'))
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-before-catalog-v2')).tasks.length),2)
  await page.reload();await page.waitForTimeout(300)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).tasks.length),25)
  // Homes created with a subset can add individually or add the remaining catalog.
  await page.evaluate(s=>localStorage.setItem('fairhome-app-state-v1',JSON.stringify({...s,tasks:[],assignments:[]})),initial)
  await page.goto(base+'/tasks')
  await page.getByRole('button',{name:'Adicionar regar as plantas',exact:true}).click()
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).tasks.length===1)
  await page.getByRole('button',{name:'Adicionar todas as tarefas',exact:true}).click()
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).tasks.length===24)
  await page.reload();await page.waitForTimeout(300)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).tasks.length),24)
  // Full catalog selection during onboarding creates all tasks and assignments.
  await page.evaluate(()=>localStorage.setItem('fairhome-onboarding-draft-v1',JSON.stringify({houseName:'Casa do catálogo',houseType:'friends',members:[],ownerAvatarId:'avatar-2'})))
  await page.goto(base+'/onboarding/tasks')
  await page.getByRole('button',{name:'Selecionar todas as 24 tarefas',exact:true}).click()
  await page.getByRole('button',{name:'Criar rotina justa (24 tarefas) →',exact:true}).click()
  await page.waitForURL('**/dashboard')
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).house.name==='Casa do catálogo')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fairhome-app-state-v1')).tasks.length),24)
  const done=page.getByRole('button',{name:/^Marcar como concluída:/}).first()
  await done.click();await page.reload()
  assert.ok(await page.getByRole('button',{name:/^Reabrir:/}).count())
  // Responsive home and dashboard: all 24 cards, no overflow, working entry points.
  for(const width of [360,390,1440]){
    await page.setViewportSize({width,height:900})
    await page.goto(base+'/')
    assert.equal(await page.locator('.fair-home-task-card').count(),24)
    assert.equal(Math.round((await page.locator('.fair-home-glass .fair-avatar').boundingBox()).width),width < 1024 ? 64 : 80)
    await page.locator('.fair-home-task-card img').evaluateAll(images=>images.forEach(image=>{image.loading='eager'}))
    await page.locator('.fair-home-footer').scrollIntoViewIfNeeded()
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.fair-home-task-card img')).every(img=>img.complete&&img.naturalWidth>0))
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await page.evaluate(()=>scrollTo(0,0))
    await page.screenshot({path:output+'/home-'+width+'.png',fullPage:true})
    assert.equal(await page.getByRole('link',{name:'Criar minha casa grátis',exact:true}).getAttribute('href'),'/onboarding')
    await page.goto(base+'/dashboard');await page.waitForTimeout(300)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await page.screenshot({path:output+'/dashboard-'+width+'.png'})
    await page.getByRole('link',{name:'Cuidar da casa',exact:true}).click()
    await page.getByRole('main',{name:'Tarefas em sequência vertical'}).waitFor()
  }
  assert.equal(assets.length,24)
  assert.deepEqual(errors,[])
  console.log('PASS: 24 cenas e imagens, migração sem perda/duplicação, backup, catálogo individual/completo, cadastro com 24 tarefas, conclusão persistida e home/Início em 360, 390 e 1440 px. Sem erros de JavaScript.')
} finally { await browser.close() }
