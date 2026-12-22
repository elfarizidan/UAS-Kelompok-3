import { firefox } from '@playwright/test'
import { tc, expect, at, installApi } from './helpers'

const phone = { width: 390, height: 844 }
const PAGES = ['/', '/tim', '/proyek', '/proyek/1', '/kontak']

const ready = async (page, path) => {
  await page.goto(path)
  await expect(page.locator('footer')).toBeVisible()
  await expect(page.locator('.skeleton')).toHaveCount(0)
}
const noOverflow = async (page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)

tc('TC-RSP-01', 'menu ponsel', async ({ page, step }) => {
  await page.setViewportSize(phone)
  await ready(page, '/')
  const nav = page.locator('#main-nav')
  const link = nav.locator('.header__link', { hasText: 'Proyek' })
  await step('Menu tidak tersembunyi atau hamburger tidak tampil', async () => {
    await expect(page.locator('.header__toggle')).toBeVisible()
    await expect(nav).not.toHaveClass(/is-open/)
  })
  await step('Menu tidak terbuka', async () => {
    await page.locator('.header__toggle').click()
    await expect(nav).toHaveClass(/is-open/)
    await expect(link).toBeVisible()
  })
  await step('Tidak pindah ke /proyek atau menu tidak menutup', async () => {
    await link.click()
    await at(page, '/proyek')
    await expect(nav).not.toHaveClass(/is-open/)
  })
})

const mobile = [['02', 'Beranda', '/'], ['03', 'Tim', '/tim'], ['04', 'Proyek', '/proyek'], ['05', 'Detail', '/proyek/1'], ['06', 'Kontak', '/kontak']]
for (const [no, name, path] of mobile)
  tc(`TC-RSP-${no}`, `${name} di ponsel`, async ({ page, step }) => {
    await page.setViewportSize(phone)
    await step('Halaman bisa di-scroll horizontal (ada elemen yang melebihi lebar layar 390 px)', async () => {
      await ready(page, path)
      await noOverflow(page)
    })
  })

tc('TC-RSP-07', 'panel edit di ponsel', async ({ page, step }) => {
  await page.setViewportSize(phone)
  await ready(page, '/')
  await step('Ada tab atau tombol panel yang tidak dapat dijangkau', async () => {
    await page.getByRole('button', { name: 'Edit Data' }).click()
    const d = page.getByRole('dialog')
    for (const t of ['Tim', 'Anggota', 'Proyek']) await d.getByRole('tab', { name: t }).click({ trial: true })
    await d.locator('.modal__close').click({ trial: true })
    await expect(d.getByRole('button', { name: 'Simpan Data Tim' })).toBeInViewport()
  })
})

const sizes = [['08', 'tablet', { width: 768, height: 1024 }], ['09', 'desktop', { width: 1440, height: 900 }]]
for (const [no, name, size] of sizes)
  tc(`TC-RSP-${no}`, name, async ({ page, manual }) => {
    await page.setViewportSize(size)
    for (const p of PAGES) {
      await ready(page, p)
      const slug = p === '/' ? 'beranda' : p.slice(1).replace(/\//g, '-')
      await page.screenshot({ path: `e2e/hasil/screenshots/TC-RSP-${no}-${slug}.png`, fullPage: true })
    }
    manual(`Kerapian tata letak perlu dinilai dengan mata. Screenshot semua halaman: e2e/hasil/screenshots/TC-RSP-${no}-*.png`)
  })

tc('TC-RSP-10', 'Chrome', async ({ manual }) => {
  manual('Google Chrome tidak terpasang di laptop penguji. Jalankan manual di perangkat yang punya Chrome.')
})

tc('TC-RSP-11', 'Edge', async ({ page, manual }) => {
  for (const p of PAGES) await ready(page, p)
  manual('Otomatis: semua halaman termuat di Microsoft Edge (tes otomatis lain juga dijalankan di Edge). Kenormalan tampilan perlu dinilai dengan mata.')
})

tc('TC-RSP-12', 'Firefox', async ({ manual }) => {
  const b = await firefox.launch({ channel: undefined })
  try {
    const ctx = await b.newContext({ baseURL: 'http://localhost:4321' })
    await installApi(ctx)
    const p = await ctx.newPage()
    for (const path of PAGES) await ready(p, path)
  } finally {
    await b.close()
  }
  manual('Otomatis: semua halaman termuat di Firefox. Kenormalan tampilan perlu dinilai dengan mata.')
})
