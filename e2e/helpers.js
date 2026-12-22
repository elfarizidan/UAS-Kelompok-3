import { test as base, expect } from '@playwright/test'
import fs from 'node:fs'

const load = (name) => JSON.parse(fs.readFileSync(`e2e/fixtures/${name}.json`, 'utf8'))

// MockAPI palsu di memori. Tiap tes dapat salinan data sendiri.
export async function installApi(context) {
  const db = { team: load('team'), projects: load('projects'), delay: 0, down: false }
  await context.route('http://mockapi.test/**', async (route) => {
    if (db.down) return route.abort('internetdisconnected')
    if (db.delay) await new Promise((r) => setTimeout(r, db.delay))
    const req = route.request()
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    }
    const send = (body, status = 200) =>
      route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) })
    if (req.method() === 'OPTIONS') return send({})
    const [resource, id] = new URL(req.url()).pathname.replace('/api/v1/', '').split('/')
    const list = db[resource]
    if (!Array.isArray(list)) return send('Not found', 404)
    if (req.method() === 'POST') {
      const item = { ...req.postDataJSON(), id: String(Math.max(0, ...list.map((x) => +x.id)) + 1) }
      list.push(item)
      return send(item, 201)
    }
    if (!id) return send(list)
    const i = list.findIndex((x) => x.id === id)
    if (i < 0) return send('Not found', 404)
    if (req.method() === 'PUT') list[i] = req.postDataJSON()
    if (req.method() === 'DELETE') return send(list.splice(i, 1)[0])
    return send(list[i])
  })
  // Situs luar cukup dipastikan terbuka di tab baru, tidak perlu dimuat sungguhan.
  await context.route(/github\.com|linkedin\.com/, (route) => route.fulfill({ body: 'situs luar' }))
  return db
}

export const test = base.extend({
  db: [async ({ context }, use) => use(await installApi(context)), { auto: true }],
})
export { expect }

/**
 * Satu test case = satu Case ID di Excel. Tiap langkah dicatat PASS / FAIL / MANUAL,
 * dan langkah berikutnya tetap dijalankan walaupun ada yang gagal.
 */
export function tc(id, title, body) {
  test(`${id} ${title}`, async ({ page, context, db }, info) => {
    const results = []
    let n = 0
    const step = async (ifFail, fn) => {
      const no = ++n
      try {
        await test.step(`Langkah ${no}`, fn)
        results.push({ no, status: 'PASS' })
      } catch (err) {
        const raw = String(err.message).replace(/\u001b\[[0-9;]*m/g, '')
        results.push({ no, status: 'FAIL', note: ifFail, raw: raw.slice(0, 700) })
      }
    }
    const manual = (note) => results.push({ no: ++n, status: 'MANUAL', note })
    try {
      await body({ page, context, db, step, manual })
    } finally {
      await page.screenshot({ path: `e2e/hasil/screenshots/${id}.png` }).catch(() => {})
      fs.appendFileSync(
        'e2e/hasil/langkah.jsonl',
        JSON.stringify({ id, file: info.file.split(/[\\/]/).pop(), results }) + '\n',
      )
    }
    const failed = results.filter((r) => r.status === 'FAIL')
    if (failed.length) throw new Error(failed.map((r) => `Langkah ${r.no}: ${r.note}\n${r.raw}`).join('\n\n'))
  })
}

// ---------- util ----------
export const see = (page, text) => expect(page.getByText(text, { exact: false }).first()).toBeVisible()
export const at = (page, path) => expect.poll(() => new URL(page.url()).pathname).toBe(path)

export async function imagesLoaded(scope) {
  const imgs = scope.locator('img')
  for (let i = 0; i < (await imgs.count()); i++) {
    const img = imgs.nth(i)
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true)
  }
}

export async function newTab(context, link) {
  await expect(link).toHaveAttribute('target', '_blank')
  const [tab] = await Promise.all([context.waitForEvent('page'), link.click()])
  await tab.close()
}

export async function openEditor(page, tab) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Edit Data' }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg.locator('.ed-field').first()).toBeVisible()
  if (tab) await dlg.getByRole('tab', { name: tab }).click()
  return dlg
}

export function field(scope, label) {
  return scope
    .locator('label.ed-field')
    .filter({ has: scope.page().locator('.ed-label').getByText(label, { exact: true }) })
    .locator('input, textarea, select')
    .first()
}

export async function save(dlg, button = 'Simpan Data Tim') {
  await dlg.getByRole('button', { name: button }).click()
  const status = dlg.locator('.modal__status')
  await expect(status).toHaveClass(/is-(ok|error)/)
  return status
}
export const saved = async (dlg, button, msg) => expect(await save(dlg, button)).toContainText(msg)
export const rejected = async (dlg, button, msg) => {
  const s = await save(dlg, button)
  await expect(s).toHaveClass(/is-error/, { timeout: 1500 })
  if (msg) await expect(s).toContainText(msg)
}
export const closeEditor = async (dlg) => {
  await dlg.getByRole('button', { name: 'Tutup' }).last().click()
  await expect(dlg).toBeHidden()
}
