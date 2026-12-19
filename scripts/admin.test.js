import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import handler from '../api/admin.js'

test('authenticated workspace, roles, conflicts, revocation and logout', async t => {
  delete process.env.VERCEL
  delete process.env.ADMIN_REDIS_TOKEN
  delete process.env.ADMIN_REDIS_URL
  process.env.ADMIN_DB = ':memory:'
  process.env.ADMIN_EMAIL = 'owner@example.org'
  process.env.ADMIN_PASSWORD = randomUUID()
  const server = createServer(handler)
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  async function call(action, fields = {}, cookie = '', status = 200, from = origin) {
    const response = await fetch(origin+'/api/admin', {
      method:'POST', headers: { origin:from, cookie, 'Content-Type':'application/json','X-Admin':'1' },
      body: JSON.stringify({ action, ...fields })
    })
    const data = await response.json()
    assert.equal(response.status,status,data.error)
    return { ...data, cookie: response.headers.get('set-cookie')?.split(';')[0] }
  }
  await call('read',{},'',401)
  await call('login',{},'',403,'https://example.org')
  await call('login',{email:process.env.ADMIN_EMAIL,password:'invalid'},'',401)
  const owner = await call('login',{ email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD })
  const editor = {id:'e',role:'Editor',email:'editor@example.org',password:randomUUID(),active:true}
  const order = { id:'order', status:'New' }
  const saved = await call('save',{revision:0, changes:{ controlUsers:[editor],orders:[order], panels:owner.data.panels }},owner.cookie)
  assert.equal(JSON.stringify(saved).includes(editor.password),false)
  assert.equal(saved.data.controlUsers[0].hash,undefined)
  assert.deepEqual((await call('read',{},owner.cookie)).data.orders,[order])
  await call('save',{revision:0,changes:{orders:[]}},owner.cookie,409)
  const second = await call('login',editor)
  assert.deepEqual(second.data.orders,[])
  await call('save',{revision:1,changes:{controlUsers:[]}},second.cookie,403)
  await call('remote',{path:'subscribers'},second.cookie,403)
  await call('save',{revision:1,changes:{seoKeywords:[{id:'kw'}]}},second.cookie)
  await call('save',{revision:2,changes:{controlUsers:[{...editor,active:false}]}},owner.cookie)
  await call('read',{},second.cookie,401)
  await call('logout',{},owner.cookie)
  await call('read',{},owner.cookie,401)
})
