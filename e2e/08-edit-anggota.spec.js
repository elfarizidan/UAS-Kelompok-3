import { tc, expect, see, openEditor, field, saved, rejected, closeEditor } from './helpers'

const S = 'Simpan Data Tim'
const OK = 'Data tim tersimpan.'
const items = (d) => d.locator('.ed-list__item')

tc('TC-EAG-01', 'buka tab', async ({ page, step }) => {
  await step('Daftar anggota tidak tampil', async () => {
    const d = await openEditor(page, 'Anggota')
    await expect(items(d)).toHaveCount(5)
    await expect(items(d).first()).toHaveClass(/is-active/)
  })
})

tc('TC-EAG-02', 'pilih anggota', async ({ page, db, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Form tidak berganti', async () => {
    await items(d).nth(1).click()
    await expect(field(d, 'Nama Lengkap')).toHaveValue(db.team[0].members[1].name)
  })
})

tc('TC-EAG-03', 'edit profil', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Tombol simpan tidak aktif', async () => {
    await field(d, 'Peran').fill('Peran Uji')
    await field(d, 'Bio Singkat').fill('Bio hasil uji')
    await expect(d.getByRole('button', { name: S })).toBeEnabled()
  })
  await step('Pesan sukses tidak muncul', () => saved(d, S, OK))
  await step('Perubahan tidak tampil di /tim', async () => {
    await closeEditor(d)
    await page.goto('/tim')
    await see(page, 'Peran Uji')
    await see(page, 'Bio hasil uji')
  })
})

tc('TC-EAG-04', 'keahlian', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Keahlian tidak terpecah menjadi 3 label', async () => {
    await field(d, 'Keahlian').fill('Figma, Vue, Riset')
    await saved(d, S, OK)
    await closeEditor(d)
    await page.goto('/tim')
    await expect(page.locator('.member').first().locator('.member__skills .chip')).toHaveText(['Figma', 'Vue', 'Riset'])
  })
})

tc('TC-EAG-05', 'edit foto', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  const path = '/images/members/danu.jpg'
  await step('Foto baru tidak tampil di Beranda dan /tim', async () => {
    await field(d, 'Foto').fill(path)
    await saved(d, S, OK)
    await closeEditor(d)
    await expect(page.locator('.agent').first().locator('img')).toHaveAttribute('src', path)
    await page.goto('/tim')
    await expect(page.locator('.member').first().locator('img')).toHaveAttribute('src', path)
  })
})

tc('TC-EAG-06', 'tambah anggota', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Anggota baru tidak muncul atau tidak terpilih', async () => {
    await d.getByRole('button', { name: '+ Anggota' }).click()
    await expect(items(d).last()).toHaveText('Anggota Baru')
    await expect(items(d).last()).toHaveClass(/is-active/)
  })
  await step('Anggota baru tidak tampil di semua halaman', async () => {
    await field(d, 'Nama Lengkap').fill('Penguji')
    await field(d, 'Peran').fill('QA')
    await saved(d, S, OK)
    await closeEditor(d)
    for (const [path, sel] of [['/', '.agents'], ['/tim', '.roster']]) {
      await page.goto(path)
      await expect(page.locator(sel)).toContainText('Penguji')
    }
  })
})

tc('TC-EAG-07', 'nama kosong', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Validasi nama kosong tidak muncul', async () => {
    await field(d, 'Nama Lengkap').fill('')
    await rejected(d, S, 'Setiap anggota wajib punya nama.')
  })
})

tc('TC-EAG-08', 'nama duplikat', async ({ page, db, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Validasi nama duplikat tidak muncul', async () => {
    await field(d, 'Nama Lengkap').fill(db.team[0].members[1].name)
    await rejected(d, S, 'Nama anggota tidak boleh sama')
  })
})

tc('TC-EAG-09', 'email tidak valid', async ({ page, step }) => {
  const d = await openEditor(page, 'Anggota')
  await step('Email "zidan@" diterima dan tersimpan. Belum ada validasi format email.', async () => {
    await field(d, 'Email').fill('zidan@')
    await rejected(d, S)
  })
})

tc('TC-EAG-10', 'hapus batal', async ({ page, db, step }) => {
  const d = await openEditor(page, 'Anggota')
  let message = ''
  await step('Konfirmasi hapus tidak muncul', async () => {
    page.once('dialog', (x) => {
      message = x.message()
      x.dismiss()
    })
    await d.getByRole('button', { name: 'Hapus Anggota' }).click()
    await expect.poll(() => message).toContain(db.team[0].members[0].name)
  })
  await step('Anggota terhapus padahal dibatalkan', () => expect(items(d)).toHaveCount(5))
})

tc('TC-EAG-11', 'hapus setuju', async ({ page, db, step }) => {
  const d = await openEditor(page, 'Anggota')
  const name = db.team[0].members[0].name
  await step('Anggota tidak hilang dari draft', async () => {
    page.once('dialog', (x) => x.accept())
    await d.getByRole('button', { name: 'Hapus Anggota' }).click()
    await expect(items(d)).toHaveCount(4)
  })
  await step('Anggota masih tampil setelah disimpan', async () => {
    await saved(d, S, OK)
    await closeEditor(d)
    for (const [path, sel] of [['/', '.agent__name'], ['/tim', '.member__name']]) {
      await page.goto(path)
      await expect(page.locator(sel)).toHaveCount(4)
      await expect(page.locator(sel).getByText(name, { exact: true })).toHaveCount(0)
    }
  })
})

tc('TC-EAG-12', 'edit nama panggilan (nickname)', async ({ page, db, step }) => {
  const fullName = db.team[0].members[0].name
  const d = await openEditor(page, 'Anggota')
  await step('Field Nama Panggilan tidak tersimpan', async () => {
    await field(d, 'Nama Panggilan').fill('PanggilanUji')
    await saved(d, S, OK)
    await closeEditor(d)
  })
  await step('Nama lengkap tidak tetap tampil di /tim', async () => {
    await page.goto('/tim')
    await expect(page.locator('.member__name').first()).toHaveText(fullName)
  })
})
