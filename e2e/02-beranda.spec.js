import { tc, expect, see, at, imagesLoaded } from './helpers'

tc('TC-HOME-01', 'hero', async ({ page, db, step }) => {
  await step('Nama tim tidak tampil', async () => {
    await page.goto('/')
    await expect(page.locator('h1.hero__title')).toHaveText(db.team[0].name)
  })
  await step('Tagline tidak tampil', () => expect(page.locator('.hero__tagline')).toHaveText(db.team[0].tagline))
})

tc('TC-HOME-02', 'lihat proyek', async ({ page, step }) => {
  await page.goto('/')
  await step('Tidak membuka /proyek', async () => {
    await page.getByRole('link', { name: 'Lihat Proyek' }).click()
    await at(page, '/proyek')
  })
})

tc('TC-HOME-03', 'kenali tim', async ({ page, step }) => {
  await page.goto('/')
  await step('Tidak membuka /tim', async () => {
    await page.getByRole('link', { name: 'Kenali Tim' }).click()
    await at(page, '/tim')
  })
})

tc('TC-HOME-04', 'statistik', async ({ page, db, step }) => {
  await page.goto('/')
  await step('Statistik tidak tampil lengkap', () =>
    expect(page.locator('.hero__stats .stat')).toHaveCount(db.team[0].stats.length))
  const shown = (label) => page.locator('.stat', { hasText: label }).locator('.stat__value').innerText()
  const written = db.team[0].stats.find((s) => s.label === 'Proyek')?.value
  await step(`Angka statistik tidak sesuai: jumlah proyek sebenarnya ${db.projects.length}, di Beranda tertulis ${written}.`, async () => {
    expect(await shown('Anggota')).toBe(String(db.team[0].members.length))
    expect(await shown('Proyek')).toBe(String(db.projects.length))
  })
})

tc('TC-HOME-05', 'ringkasan dan misi', async ({ page, db, step }) => {
  await page.goto('/')
  await step('Ringkasan atau misi tidak tampil', async () => {
    await expect(page.locator('.summary__text .lead')).toHaveText(db.team[0].summary)
    await expect(page.locator('.summary__mission')).toHaveText(db.team[0].mission)
  })
  await step('Tidak membuka /tim', async () => {
    await page.getByRole('link', { name: 'Profil Tim' }).click()
    await at(page, '/tim')
  })
})

tc('TC-HOME-06', 'nilai', async ({ page, db, step }) => {
  await page.goto('/')
  await step('Nilai tim tidak tampil lengkap', async () => {
    const items = page.locator('.values .value')
    await expect(items).toHaveCount(db.team[0].values.length)
    for (const [i, v] of db.team[0].values.entries()) {
      await expect(items.nth(i)).toContainText(v.code)
      await expect(items.nth(i)).toContainText(v.description)
    }
  })
})

tc('TC-HOME-07', 'kartu anggota', async ({ page, step }) => {
  await page.goto('/')
  const cards = page.locator('.agents .agent')
  await step('Jumlah kartu anggota bukan 5', () => expect(cards).toHaveCount(5))
  await step('Ada kartu yang isinya tidak lengkap', async () => {
    for (let i = 0; i < 5; i++)
      for (const part of ['.avatar', '.agent__class', '.agent__name', '.agent__role'])
        await expect(cards.nth(i).locator(part)).not.toHaveCount(0)
  })
  await step('Ada foto anggota yang gagal dimuat', async () => {
    await imagesLoaded(page.locator('.agents'))
    await expect(page.locator('.agents img')).toHaveCount(5)
  })
})

tc('TC-HOME-08', 'nama panggilan', async ({ page, step }) => {
  await step('Nama di Beranda bukan "Made"', async () => {
    await page.goto('/')
    await expect(page.locator('.agent__name').getByText('Made', { exact: true })).toBeVisible()
  })
  await step('Nama lengkap tidak tampil di /tim', async () => {
    await page.goto('/tim')
    await see(page, 'I Made Raditya Dharma Putra')
  })
})

tc('TC-HOME-09', 'hanya featured', async ({ page, db, step }) => {
  await step('Ada proyek non-featured yang tampil', async () => {
    await page.goto('/')
    const links = page.locator('.projects .card__link')
    await expect(links.first()).toBeVisible()
    const allowed = db.projects.filter((p) => p.featured).map((p) => `/proyek/${p.id}`)
    for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href'))))
      expect(allowed).toContain(href)
  })
})

tc('TC-HOME-10', 'maksimal 3 featured', async ({ page, db, step }) => {
  db.projects.slice(0, 4).forEach((p) => (p.featured = true))
  await step('Kartu yang tampil lebih dari 3', async () => {
    await page.goto('/')
    await expect(page.locator('.projects .card')).toHaveCount(3)
  })
})

tc('TC-HOME-11', 'tanpa featured', async ({ page, db, step }) => {
  db.projects.forEach((p) => (p.featured = false))
  await step('Pesan kosong tidak tampil', async () => {
    await page.goto('/')
    await see(page, 'Belum ada proyek yang ditandai featured.')
  })
})

tc('TC-HOME-12', 'semua proyek', async ({ page, step }) => {
  await page.goto('/')
  await step('Tidak membuka /proyek', async () => {
    await page.getByRole('link', { name: 'Semua Proyek' }).click()
    await at(page, '/proyek')
  })
})

tc('TC-HOME-13', 'cta kolaborasi', async ({ page, step }) => {
  await page.goto('/')
  await step('Tidak membuka /kontak', async () => {
    await page.locator('.cta').getByRole('link', { name: 'Hubungi Kami' }).click()
    await at(page, '/kontak')
  })
})
