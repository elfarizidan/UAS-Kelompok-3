import { tc, expect, see, at } from './helpers'

tc('TC-DTL-01', 'header detail', async ({ page, db, step }) => {
  const p = db.projects[0]
  await step('Info utama tidak lengkap', async () => {
    await page.goto(`/proyek/${p.id}`)
    for (const t of [p.category, p.year, p.title, p.summary]) await expect(page.locator('.head')).toContainText(t)
  })
})

tc('TC-DTL-02', 'latar belakang dan tujuan', async ({ page, db, step }) => {
  await page.goto('/proyek/1')
  await step('Latar belakang tidak tampil', () => see(page, db.projects[0].background))
  await step('Daftar tujuan tidak sesuai', () => expect(page.locator('.list li')).toHaveText(db.projects[0].goals))
})

tc('TC-DTL-03', 'fitur dan teknologi', async ({ page, db, step }) => {
  await page.goto('/proyek/1')
  await step('Daftar fitur tidak sesuai', async () => {
    await expect(page.locator('.feature')).toHaveCount(db.projects[0].features.length)
    await expect(page.locator('.feature__no').first()).toHaveText('01')
  })
  await step('Daftar teknologi tidak sesuai', () => expect(page.locator('.tech li')).toHaveText(db.projects[0].technologies))
})

tc('TC-DTL-04', 'galeri semua proyek', async ({ page, db, step }) => {
  await page.goto('/')
  const bad = []
  for (const p of db.projects)
    for (const src of p.gallery || []) {
      const ok = await page.evaluate((s) => new Promise((resolve) => {
        const img = new Image()
        img.onload = () => resolve(true)
        img.onerror = () => resolve(false)
        img.src = s
      }), src)
      if (!ok) bad.push(`${p.title}: ${src}`)
    }
  await page.goto('/proyek/2')
  await step(`${bad.length} gambar tidak ditemukan:\n${bad.join('\n')}`, () => expect(bad).toEqual([]))
})

tc('TC-DTL-05', 'kontribusi', async ({ page, db, step }) => {
  const names = db.team[0].members.map((m) => m.name)
  const empty = []
  const mismatch = new Set()
  for (const p of db.projects)
    for (const c of p.contributions || []) {
      if (!c.task?.trim()) empty.push(`${c.member} (${p.title})`)
      if (!names.includes(c.member)) mismatch.add(c.member)
    }
  await step('Kontribusi tidak tampil', async () => {
    for (const p of db.projects) {
      await page.goto(`/proyek/${p.id}`)
      await expect(page.locator('.contrib__name')).toHaveText((p.contributions || []).map((c) => c.member), { ignoreCase: true })
    }
  })
  await step(`Tugas kosong pada: ${empty.join('; ')}`, () => expect(empty).toEqual([]))
  await step(`Nama kontributor tidak sama persis dengan nama anggota: ${[...mismatch].join(', ')}`, () => expect([...mismatch]).toEqual([]))
})

tc('TC-DTL-06', 'kembali', async ({ page, step }) => {
  await page.goto('/proyek/1')
  await step('Tidak kembali ke /proyek', async () => {
    await page.getByRole('link', { name: 'Kembali ke Proyek' }).click()
    await at(page, '/proyek')
  })
})

tc('TC-DTL-07', 'akses langsung', async ({ page, db, step }) => {
  await step('Detail id 2 tidak tampil', async () => {
    await page.goto('/proyek/2')
    await expect(page.locator('.head__title')).toHaveText(db.projects.find((p) => p.id === '2').title)
  })
})

tc('TC-DTL-08', 'id tidak ada', async ({ page, step }) => {
  await step('Pesan error atau tombol Coba Lagi tidak tampil', async () => {
    await page.goto('/proyek/99999')
    await see(page, 'Data tidak ditemukan.')
    await expect(page.getByRole('button', { name: 'Coba Lagi' })).toBeVisible()
  })
})

tc('TC-DTL-09', 'id bukan angka', async ({ page, step }) => {
  await step('Pesan error tidak tampil', async () => {
    await page.goto('/proyek/abc')
    await expect(page.getByRole('alert')).toBeVisible()
  })
})
