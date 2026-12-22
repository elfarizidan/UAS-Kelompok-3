import { tc, expect, see } from './helpers'

const cards = (page) => page.locator('.grid-projects .card')

tc('TC-PRY-01', 'daftar', async ({ page, db, step }) => {
  await step('Jumlah kartu tidak sama dengan data', async () => {
    await page.goto('/proyek')
    await expect(cards(page)).toHaveCount(db.projects.length)
  })
  await step('Teks jumlah proyek salah', () => expect(page.locator('.count')).toHaveText(`${db.projects.length} proyek`))
})

tc('TC-PRY-02', 'isi kartu', async ({ page, step }) => {
  await page.goto('/proyek')
  await step('Kartu tidak lengkap', async () => {
    for (const part of ['.visual', '.card__cat', '.card__year', '.card__title', '.card__summary', '.chips', '.card__more'])
      await expect(cards(page).first().locator(part)).toBeVisible()
  })
})

tc('TC-PRY-03', 'daftar kategori', async ({ page, db, step }) => {
  const cats = [...new Set(db.projects.map((p) => p.category))]
  await page.goto('/proyek')
  await step('Tombol filter tidak sesuai kategori pada data', () =>
    expect(page.locator('.filters .filter')).toHaveText(['Semua', ...cats], { ignoreCase: true }))
  const bad = cats.filter((c) => (c.match(/\(/g) || []).length !== (c.match(/\)/g) || []).length)
  await step(`Kategori dengan tanda kurung tidak berpasangan: ${bad.map((c) => `"${c}"`).join(', ')}`, () => expect(bad).toEqual([]))
})

tc('TC-PRY-04', 'filter default', async ({ page, step }) => {
  await step('Filter Semua tidak aktif saat awal', async () => {
    await page.goto('/proyek')
    await expect(page.locator('.filter.is-active')).toHaveText('Semua', { ignoreCase: true })
  })
})

tc('TC-PRY-05', 'filter kategori', async ({ page, db, step }) => {
  const cat = db.projects[0].category
  const expected = db.projects.filter((p) => p.category === cat)
  await page.goto('/proyek')
  await step('Hasil filter tidak sesuai', async () => {
    await page.locator('.filters .filter').filter({ hasText: cat }).first().click()
    await expect(cards(page)).toHaveCount(expected.length)
  })
  await step('Jumlah proyek tidak berubah', () => expect(page.locator('.count')).toHaveText(`${expected.length} proyek`))
})

tc('TC-PRY-06', 'reset filter', async ({ page, db, step }) => {
  await page.goto('/proyek')
  await page.locator('.filters .filter').filter({ hasText: db.projects[0].category }).first().click()
  await step('Semua proyek tidak tampil kembali', async () => {
    await page.locator('.filters .filter').first().click()
    await expect(cards(page)).toHaveCount(db.projects.length)
  })
})

tc('TC-PRY-07', 'buka detail', async ({ page, db, step }) => {
  await page.goto('/proyek')
  await step('Detail yang terbuka tidak sesuai', async () => {
    await page.locator('.card__link').nth(1).click()
    await expect(page).toHaveURL(new RegExp(`/proyek/${db.projects[1].id}$`))
    await expect(page.locator('.head__title')).toHaveText(db.projects[1].title)
  })
})

tc('TC-PRY-08', 'gambar kartu tidak ada', async ({ page, db, step }) => {
  db.projects[0].gallery = ['/images/projects/file-salah.jpg']
  await step('Placeholder nama file tidak tampil', async () => {
    await page.goto('/proyek')
    const c = cards(page).filter({ hasText: db.projects[0].title }).first()
    await c.scrollIntoViewIfNeeded()
    await expect(c.locator('.visual__label')).toHaveText('file-salah', { ignoreCase: true })
  })
})

tc('TC-PRY-09', 'data kosong', async ({ page, db, step }) => {
  db.projects.length = 0
  await step('Halaman tidak menampilkan 0 proyek', async () => {
    await page.goto('/proyek')
    await see(page, '0 proyek')
  })
})

tc('TC-PRY-10', 'pencarian proyek', async ({ page, db, step }) => {
  const target = db.projects[0]
  await page.goto('/proyek')
  await step('Pencarian judul tidak menyaring daftar proyek', async () => {
    await page.locator('.search__input').fill(target.title)
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(page).first().locator('.card__title')).toHaveText(target.title)
  })
})

tc('TC-PRY-11', 'pencarian kosong dan reset pencarian', async ({ page, db, step }) => {
  await page.goto('/proyek')
  await page.locator('.search__input').fill('kata-kunci-tidak-ada-xyz')
  await step('Empty state atau tombol Reset Pencarian tidak tampil', async () => {
    await expect(page.locator('.count')).toHaveText('0 proyek')
    await expect(page.locator('.empty')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Reset Pencarian' })).toBeVisible()
  })
  await step('Tombol Reset Pencarian tidak mengembalikan semua proyek', async () => {
    await page.getByRole('button', { name: 'Reset Pencarian' }).click()
    await expect(page.locator('.search__input')).toHaveValue('')
    await expect(cards(page)).toHaveCount(db.projects.length)
  })
})

tc('TC-PRY-12', 'urutkan proyek', async ({ page, db, step }) => {
  await page.goto('/proyek')
  const titles = () => cards(page).locator('.card__title').allTextContents()
  const sortedAZ = [...db.projects].map((p) => p.title).sort((a, b) => a.localeCompare(b, 'id'))
  const sortedZA = [...sortedAZ].reverse()
  await step('Urutan A-Z tidak sesuai', async () => {
    await page.locator('.sort__select').selectOption('az')
    await expect.poll(titles).toEqual(sortedAZ)
  })
  await step('Urutan Z-A tidak sesuai', async () => {
    await page.locator('.sort__select').selectOption('za')
    await expect.poll(titles).toEqual(sortedZA)
  })
})
