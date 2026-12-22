import { tc, expect, see, openEditor, field, saved, rejected, closeEditor } from './helpers'

const S = 'Simpan Data Tim'
const OK = 'Data tim tersimpan.'

tc('TC-ETM-01', 'buka panel', async ({ page, step }) => {
  await step('Panel tidak terbuka di tab Tim', async () => {
    const d = await openEditor(page)
    await expect(d.getByRole('tab', { name: 'Tim' })).toHaveAttribute('aria-selected', 'true')
  })
})

tc('TC-ETM-02', 'kontrol akses', async ({ page, step }) => {
  await step('Tombol "Edit Data" tampil untuk semua pengunjung dan langsung membuka form edit, tanpa login atau kata sandi.', async () => {
    await page.goto('/')
    const btn = page.getByRole('button', { name: 'Edit Data' })
    if (!(await btn.isVisible())) return
    await btn.click()
    await page.waitForTimeout(2500)
    await expect(page.getByRole('dialog').getByRole('button', { name: S })).toHaveCount(0, { timeout: 500 })
  })
})

tc('TC-ETM-03', 'simpan nonaktif', async ({ page, step }) => {
  const d = await openEditor(page)
  await step('Tombol simpan aktif padahal belum ada perubahan', () => expect(d.getByRole('button', { name: S })).toBeDisabled())
})

tc('TC-ETM-04', 'ubah tagline', async ({ page, step }) => {
  const d = await openEditor(page)
  await step('Tombol simpan atau tanda belum disimpan tidak muncul', async () => {
    await field(d, 'Tagline').fill('Tagline hasil uji')
    await expect(d.getByRole('button', { name: S })).toBeEnabled()
    await expect(d.locator('.dot').first()).toBeAttached()
  })
  await step('Pesan sukses tidak muncul', () => saved(d, S, OK))
  await step('Tagline baru tidak tampil di Beranda', async () => {
    await closeEditor(d)
    await expect(page.locator('.hero__tagline')).toHaveText('Tagline hasil uji')
  })
})

tc('TC-ETM-05', 'nama kosong', async ({ page, step }) => {
  const d = await openEditor(page)
  await step('Field tidak bisa dikosongkan', async () => {
    await field(d, 'Nama Tim').fill('')
    await expect(field(d, 'Nama Tim')).toHaveValue('')
  })
  await step('Validasi nama tim tidak muncul', () => rejected(d, S, 'Nama tim wajib diisi.'))
})

tc('TC-ETM-06', 'nama spasi', async ({ page, step }) => {
  const d = await openEditor(page)
  await step('Nama berisi spasi tidak ditolak', async () => {
    await field(d, 'Nama Tim').fill('   ')
    await rejected(d, S, 'Nama tim wajib diisi.')
  })
})

tc('TC-ETM-07', 'tambah nilai', async ({ page, db, step }) => {
  const d = await openEditor(page)
  const rows = d.locator('.values-row')
  const n = db.team[0].values.length
  await step('Baris nilai baru tidak muncul dengan kode berikutnya', async () => {
    await d.locator('.ed-section', { hasText: 'Nilai & Fokus' }).getByRole('button', { name: '+ Tambah' }).click()
    await expect(rows).toHaveCount(n + 1)
    await expect(field(rows.last(), 'Kode')).toHaveValue(String(n + 1).padStart(2, '0'))
  })
  await step('Nilai baru tidak tampil di Beranda', async () => {
    await field(rows.last(), 'Judul').fill('Nilai Uji')
    await field(rows.last(), 'Deskripsi').fill('Deskripsi uji')
    await saved(d, S, OK)
    await closeEditor(d)
    await see(page, 'Deskripsi uji')
  })
})

tc('TC-ETM-08', 'hapus nilai', async ({ page, db, step }) => {
  const d = await openEditor(page)
  const removed = db.team[0].values[0].description
  const n = db.team[0].values.length
  await step('Nilai masih tampil setelah dihapus', async () => {
    await d.locator('.values-row').first().locator('.row-del').click()
    await saved(d, S, OK)
    await closeEditor(d)
    await expect(page.locator('.values .value')).toHaveCount(n - 1)
    await expect(page.locator('.values')).not.toContainText(removed)
  })
})

tc('TC-ETM-09', 'tambah statistik', async ({ page, db, step }) => {
  const d = await openEditor(page)
  const rows = d.locator('.stats-row')
  const n = db.team[0].stats.length
  await step('Baris statistik baru tidak muncul', async () => {
    await d.locator('.ed-section', { hasText: 'Statistik Beranda' }).getByRole('button', { name: '+ Tambah' }).click()
    await expect(rows).toHaveCount(n + 1)
  })
  await step('Statistik baru tidak tampil di Beranda', async () => {
    await field(rows.last(), 'Angka').fill('99')
    await field(rows.last(), 'Label').fill('Statistik Uji')
    await saved(d, S, OK)
    await closeEditor(d)
    await see(page, 'Statistik Uji')
  })
})

tc('TC-ETM-10', 'hapus statistik', async ({ page, db, step }) => {
  const d = await openEditor(page)
  const label = db.team[0].stats[0].label
  await step('Statistik masih tampil setelah dihapus', async () => {
    await d.locator('.stats-row').first().locator('.row-del').click()
    await saved(d, S, OK)
    await closeEditor(d)
    await expect(page.locator('.stat__label').getByText(label, { exact: true })).toHaveCount(0)
  })
})

tc('TC-ETM-11', 'email tidak valid', async ({ page, step }) => {
  const d = await openEditor(page)
  const email = field(d.locator('.ed-section', { hasText: 'Kontak Tim' }), 'Email')
  await step('Field email tidak bisa diisi', async () => {
    await email.fill('bukanemail')
    await expect(email).toHaveValue('bukanemail')
  })
  await step('Email "bukanemail" diterima dan tersimpan. Belum ada validasi format email.', () => rejected(d, S))
})

tc('TC-ETM-12', 'url tidak valid', async ({ page, step }) => {
  const d = await openEditor(page)
  await step('URL "abc" diterima dan tersimpan. Belum ada validasi format URL.', async () => {
    await field(d, 'GitHub URL').fill('abc')
    await rejected(d, S)
  })
})

tc('TC-ETM-13', 'tutup batal', async ({ page, step }) => {
  const d = await openEditor(page)
  let message = ''
  await step('Konfirmasi tidak muncul', async () => {
    await field(d, 'Tagline').fill('belum disimpan')
    page.once('dialog', (x) => {
      message = x.message()
      x.dismiss()
    })
    await d.getByRole('button', { name: 'Tutup' }).last().click()
    await expect.poll(() => message).toBe('Ada perubahan yang belum disimpan. Tutup tanpa menyimpan?')
  })
  await step('Panel tertutup atau perubahan hilang', async () => {
    await expect(d).toBeVisible()
    await expect(field(d, 'Tagline')).toHaveValue('belum disimpan')
  })
})

tc('TC-ETM-14', 'tutup setuju', async ({ page, db, step }) => {
  const d = await openEditor(page)
  const before = db.team[0].tagline
  let seen = false
  await step('Konfirmasi tidak muncul', async () => {
    await field(d, 'Tagline').fill('akan dibuang')
    page.once('dialog', (x) => {
      seen = true
      x.accept()
    })
    await d.getByRole('button', { name: 'Tutup' }).last().click()
    await expect.poll(() => seen).toBe(true)
  })
  await step('Panel tidak tertutup atau data ikut berubah', async () => {
    await expect(d).toBeHidden()
    expect(db.team[0].tagline).toBe(before)
  })
})

tc('TC-ETM-15', 'cara menutup', async ({ page, step }) => {
  let d = await openEditor(page)
  await step('Tombol x tidak menutup panel', async () => {
    await d.locator('.modal__close').click()
    await expect(d).toBeHidden()
  })
  await step('Escape tidak menutup panel', async () => {
    d = await openEditor(page)
    await page.keyboard.press('Escape')
    await expect(d).toBeHidden()
  })
  await step('Klik area luar tidak menutup panel', async () => {
    d = await openEditor(page)
    await page.mouse.click(5, 5)
    await expect(d).toBeHidden()
  })
})
