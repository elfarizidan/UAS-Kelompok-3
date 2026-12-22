import { tc, expect, see, openEditor, field, save, saved, rejected, closeEditor } from './helpers'

const S = 'Simpan Proyek'
const OK = 'Proyek tersimpan.'

const open = async (page) => {
  const d = await openEditor(page, 'Proyek')
  await expect(field(d, 'Judul *')).toBeVisible()
  return d
}
const add = (d) => d.getByRole('button', { name: '+ Proyek' }).click()
const contribSection = (d) => d.locator('.ed-section', { hasText: 'Kontribusi Anggota' })

tc('TC-EPR-01', 'buka tab', async ({ page, db, step }) => {
  await step('Daftar proyek tidak tampil', async () => {
    const d = await open(page)
    await expect(d.locator('.ed-list__item')).toHaveCount(db.projects.length)
    await expect(d.locator('.ed-list__item').first()).toHaveClass(/is-active/)
  })
})

tc('TC-EPR-02', 'simpan nonaktif', async ({ page, step }) => {
  const d = await open(page)
  await step('Tombol simpan aktif padahal belum ada perubahan', () => expect(d.getByRole('button', { name: S })).toBeDisabled())
})

tc('TC-EPR-03', 'tambah proyek', async ({ page, step }) => {
  const d = await open(page)
  await step('Form kosong tidak muncul', async () => {
    await add(d)
    await expect(field(d, 'Judul *')).toHaveValue('')
    await expect(field(d, 'Tahun')).toHaveValue(String(new Date().getFullYear()))
  })
  await step('Field tidak bisa diisi', async () => {
    await field(d, 'Judul *').fill('Proyek Uji Otomatis')
    await field(d, 'Kategori').fill('Testing')
    await field(d, 'Ringkasan').fill('Dibuat oleh Playwright')
  })
  await step('Pesan sukses tidak muncul', () => saved(d, S, 'Proyek baru ditambahkan.'))
  await step('Proyek baru tidak tampil di /proyek', async () => {
    await closeEditor(d)
    await page.goto('/proyek')
    await see(page, 'Proyek Uji Otomatis')
  })
})

tc('TC-EPR-04', 'judul kosong', async ({ page, step }) => {
  const d = await open(page)
  await step('Form tidak terbuka', async () => {
    await add(d)
    await expect(field(d, 'Judul *')).toHaveValue('')
  })
  await step('Validasi judul tidak muncul', () => rejected(d, S, 'Judul proyek wajib diisi.'))
})

tc('TC-EPR-05', 'kategori kosong', async ({ page, step }) => {
  const d = await open(page)
  await step('Proyek tanpa kategori tersimpan, dan di /proyek muncul tombol filter kosong tanpa tulisan.', async () => {
    await add(d)
    await field(d, 'Judul *').fill('Tanpa Kategori')
    const status = await save(d, S)
    if (/is-error/.test(await status.getAttribute('class'))) return
    await closeEditor(d)
    await page.goto('/proyek')
    await expect(page.locator('.filters .filter').first()).toBeVisible()
    const labels = await page.locator('.filters .filter').allInnerTexts()
    expect(labels.filter((t) => !t.trim())).toEqual([])
  })
})

tc('TC-EPR-06', 'tahun bukan angka', async ({ page, step }) => {
  const d = await open(page)
  await step('Tahun "abcd" diterima dan tersimpan. Belum ada validasi angka pada field Tahun.', async () => {
    await field(d, 'Tahun').fill('abcd')
    await rejected(d, S)
  })
})

tc('TC-EPR-07', 'edit proyek', async ({ page, step }) => {
  const d = await open(page)
  await step('Tombol simpan tidak aktif', async () => {
    await field(d, 'Ringkasan').fill('Ringkasan hasil uji')
    await expect(d.getByRole('button', { name: S })).toBeEnabled()
  })
  await step('Pesan sukses tidak muncul', () => saved(d, S, OK))
  await step('Ringkasan baru tidak tampil di detail', async () => {
    await closeEditor(d)
    await page.goto('/proyek/1')
    await see(page, 'Ringkasan hasil uji')
  })
})

tc('TC-EPR-08', 'featured', async ({ page, db, step }) => {
  db.projects.forEach((p, i) => (p.featured = i === 1 || i === 2))
  const d = await open(page)
  await step('Proyek tidak muncul di Proyek Pilihan', async () => {
    await d.getByLabel('Tampil di beranda').check()
    await saved(d, S, OK)
    await closeEditor(d)
    await expect(page.locator(`.projects a[href="/proyek/${db.projects[0].id}"]`)).toBeVisible()
  })
})

tc('TC-EPR-09', 'featured ke-4', async ({ page, db, step }) => {
  db.projects.forEach((p, i) => (p.featured = i < 3))
  const d = await open(page)
  await step('Proyek ke-4 tersimpan sebagai featured tanpa peringatan apa pun, padahal Beranda hanya menampilkan 3 proyek.', async () => {
    await d.locator('.ed-list__item').nth(3).click()
    await d.getByLabel('Tampil di beranda').check()
    await d.getByRole('button', { name: S }).click()
    await expect(d).toContainText(/maksimal 3/i, { timeout: 2500 })
  })
})

tc('TC-EPR-10', 'field daftar', async ({ page, step }) => {
  let d = await open(page)
  await step('Tujuan tidak tampil sebagai 3 poin', async () => {
    await field(d, 'Tujuan').fill('Satu\nDua\nTiga')
    await saved(d, S, OK)
    await closeEditor(d)
    await page.goto('/proyek/1')
    await expect(page.locator('.list li')).toHaveText(['Satu', 'Dua', 'Tiga'])
  })
  await step('Fitur tidak tampil sebagai 2 poin bernomor', async () => {
    await page.getByRole('button', { name: 'Edit Data' }).click()
    d = page.getByRole('dialog')
    await d.getByRole('tab', { name: 'Proyek' }).click()
    await field(d, 'Fitur').fill('Fitur A\nFitur B')
    await saved(d, S, OK)
    await closeEditor(d)
    await expect(page.locator('.feature__no')).toHaveText(['01', '02'])
  })
})

tc('TC-EPR-11', 'tambah kontribusi', async ({ page, db, step }) => {
  const d = await open(page)
  const rows = d.locator('.contrib-row')
  const n = (db.projects[0].contributions || []).length
  await step('Baris kontribusi baru tidak muncul', async () => {
    await contribSection(d).getByRole('button', { name: '+ Tambah' }).click()
    await expect(rows).toHaveCount(n + 1)
    await expect(rows.last().locator('select')).toBeVisible()
  })
  await step('Kontribusi tidak tampil di halaman detail', async () => {
    await rows.last().locator('select').selectOption('Danu')
    await field(rows.last(), 'Tugas').fill('Tugas hasil uji')
    await saved(d, S, OK)
    await closeEditor(d)
    await page.goto('/proyek/1')
    await see(page, 'Tugas hasil uji')
  })
})

tc('TC-EPR-12', 'tugas kosong', async ({ page, step }) => {
  const d = await open(page)
  await step('Kontribusi dengan Tugas kosong diterima dan tersimpan. Belum ada validasi tugas wajib diisi.', async () => {
    await contribSection(d).getByRole('button', { name: '+ Tambah' }).click()
    await rejected(d, S)
  })
})

tc('TC-EPR-13', 'hapus kontribusi', async ({ page, db, step }) => {
  const d = await open(page)
  const n = db.projects[0].contributions.length
  await step('Kontribusi masih tampil setelah dihapus', async () => {
    await d.locator('.contrib-row').first().locator('.row-del').click()
    await saved(d, S, OK)
    await closeEditor(d)
    await page.goto('/proyek/1')
    await expect(page.locator('.head__title')).toBeVisible()
    await expect(page.locator('.contrib__row')).toHaveCount(n - 1)
  })
})

tc('TC-EPR-14', 'pindah batal', async ({ page, step }) => {
  const d = await open(page)
  let message = ''
  await step('Konfirmasi tidak muncul', async () => {
    await field(d, 'Ringkasan').fill('belum disimpan')
    page.once('dialog', (x) => {
      message = x.message()
      x.dismiss()
    })
    await d.locator('.ed-list__item').nth(1).click()
    await expect.poll(() => message).toBe('Perubahan proyek belum disimpan. Buang perubahan?')
  })
  await step('Proyek berpindah atau perubahan hilang', async () => {
    await expect(d.locator('.ed-list__item').first()).toHaveClass(/is-active/)
    await expect(field(d, 'Ringkasan')).toHaveValue('belum disimpan')
  })
})

tc('TC-EPR-15', 'batal proyek baru', async ({ page, db, step }) => {
  const d = await open(page)
  const n = db.projects.length
  await step('Proyek baru tidak batal', async () => {
    await add(d)
    await d.getByRole('button', { name: 'Batal' }).click()
    await expect(d.locator('.ed-list__item')).toHaveCount(n)
    expect(db.projects).toHaveLength(n)
  })
})

tc('TC-EPR-16', 'hapus batal', async ({ page, db, step }) => {
  const d = await open(page)
  const n = db.projects.length
  let message = ''
  await step('Konfirmasi hapus tidak muncul', async () => {
    page.once('dialog', (x) => {
      message = x.message()
      x.dismiss()
    })
    await d.getByRole('button', { name: 'Hapus Proyek' }).click()
    await expect.poll(() => message).toContain(db.projects[0].title)
  })
  await step('Proyek terhapus padahal dibatalkan', () => expect(db.projects).toHaveLength(n))
})

tc('TC-EPR-17', 'hapus setuju', async ({ page, db, step }) => {
  const d = await open(page)
  const { id, title } = db.projects[0]
  await step('Pesan hapus tidak muncul', async () => {
    page.once('dialog', (x) => x.accept())
    await d.getByRole('button', { name: 'Hapus Proyek' }).click()
    await expect(d.locator('.modal__status')).toHaveText(`Proyek "${title}" dihapus.`)
  })
  await step('Proyek masih tampil di /proyek', async () => {
    await closeEditor(d)
    await page.goto('/proyek')
    await expect(page.locator('.grid-projects .card')).toHaveCount(db.projects.length)
    await expect(page.locator(`.grid-projects a[href="/proyek/${id}"]`)).toHaveCount(0)
  })
})
