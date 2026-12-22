import { tc, expect, see, openEditor, field, save } from './helpers'

tc('TC-ERR-01', 'loading beranda', async ({ page, db, step }) => {
  db.delay = 2500
  await step('Skeleton tidak tampil', async () => {
    await page.goto('/')
    await expect(page.locator('.skeleton').first()).toBeVisible()
  })
  await step('Skeleton tidak berganti data', async () => {
    await expect(page.locator('.agents .agent')).toHaveCount(5, { timeout: 15_000 })
    await expect(page.locator('.skeleton')).toHaveCount(0, { timeout: 15_000 })
  })
})

tc('TC-ERR-02', 'loading proyek', async ({ page, db, step }) => {
  db.delay = 2500
  await step('Skeleton tidak tampil atau data tidak muncul', async () => {
    await page.goto('/proyek')
    await expect(page.locator('.skeleton').first()).toBeVisible()
    await expect(page.locator('.grid-projects .card')).toHaveCount(db.projects.length, { timeout: 15_000 })
  })
})

const pages = [['03', 'Beranda', '/'], ['04', 'Tentang Tim', '/tim'], ['05', 'Proyek', '/proyek']]
for (const [no, name, path] of pages)
  tc(`TC-ERR-${no}`, `API gagal - ${name}`, async ({ page, db, step }) => {
    db.down = true
    await step('Pesan error atau tombol Coba Lagi tidak tampil', async () => {
      await page.goto(path)
      await expect(page.getByRole('alert').first()).toBeVisible()
      await expect(page.getByRole('button', { name: 'Coba Lagi' }).first()).toBeVisible()
      if (path === '/') await see(page, 'Data tim gagal dimuat')
    })
  })

tc('TC-ERR-06', 'API gagal - Kontak tetap tampil', async ({ page, db, step }) => {
  db.down = true
  await step('Form kontak tetap tampil walau API sedang offline', async () => {
    await page.goto('/kontak')
    await see(page, 'Hubungi Kami')
    await expect(page.getByRole('button', { name: 'Kirim Pesan' })).toBeVisible()
  })
})

tc('TC-ERR-07', 'pesan error ramah', async ({ page, db, step }) => {
  db.down = true
  await page.goto('/proyek')
  await step('Pesan yang tampil adalah pesan bawaan browser "Failed to fetch" (bahasa Inggris, teknis).', async () => {
    await page.getByRole('button', { name: 'Coba Lagi' }).click()
    const msg = page.locator('.state__msg')
    await expect(msg).toBeVisible()
    await expect(msg).not.toHaveText(/failed to fetch|networkerror|load failed/i, { timeout: 1500 })
  })
})

tc('TC-ERR-08', 'pemulihan', async ({ page, db, step }) => {
  db.down = true
  await page.goto('/proyek')
  await expect(page.getByRole('alert')).toBeVisible()
  await step('Error hilang sebelum Coba Lagi diklik', async () => {
    db.down = false
    await page.waitForTimeout(800)
    await expect(page.getByRole('alert')).toBeVisible()
  })
  await step('Data tidak termuat setelah Coba Lagi', async () => {
    await page.getByRole('button', { name: 'Coba Lagi' }).click()
    await expect(page.locator('.grid-projects .card')).toHaveCount(db.projects.length)
  })
})

tc('TC-ERR-09', 'gagal menyimpan', async ({ page, db, step }) => {
  const d = await openEditor(page)
  await step('Pesan gagal tidak tampil atau isian hilang', async () => {
    await field(d, 'Tagline').fill('isian saat offline')
    db.down = true
    await expect(await save(d)).toHaveClass(/is-error/)
    await expect(field(d, 'Tagline')).toHaveValue('isian saat offline')
  })
})
