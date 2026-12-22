import { tc, expect, see } from './helpers'

tc('TC-KTK-01', 'tampilan form kontak', async ({ page, step }) => {
  await page.goto('/kontak')
  await step('Header Hubungi Kami tidak tampil', () => see(page, 'Hubungi Kami'))
  await step('Field Nama, Gmail, Pesan, atau tombol Kirim Pesan tidak tampil', async () => {
    await expect(page.getByLabel('Nama')).toBeVisible()
    await expect(page.getByLabel('Gmail')).toBeVisible()
    await expect(page.getByLabel('Pesan')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Kirim Pesan' })).toBeVisible()
  })
})

tc('TC-KTK-02', 'validasi form kosong', async ({ page, step }) => {
  await page.goto('/kontak')
  await page.getByRole('button', { name: 'Kirim Pesan' }).click()
  await step('Pesan error untuk field kosong tidak muncul lengkap', async () => {
    await expect(page.locator('.field__error')).toHaveText([
      'Nama wajib diisi.',
      'Email wajib diisi.',
      'Pesan minimal 10 karakter.',
    ])
  })
})

tc('TC-KTK-03', 'validasi format email tidak valid', async ({ page, step }) => {
  await page.goto('/kontak')
  await page.getByLabel('Nama').fill('Danu Putra')
  await page.getByLabel('Gmail').fill('danu-salah@')
  await page.getByLabel('Pesan').fill('Halo tim kelompok 3, saya tertarik berkolaborasi.')
  await page.getByRole('button', { name: 'Kirim Pesan' }).click()
  await step('Pesan error format email tidak muncul', async () => {
    await expect(page.locator('.field__error')).toHaveText(['Format email tidak valid, contoh: nama@gmail.com.'])
  })
})

tc('TC-KTK-04', 'validasi pesan kurang dari 10 karakter', async ({ page, step }) => {
  await page.goto('/kontak')
  await page.getByLabel('Nama').fill('Danu Putra')
  await page.getByLabel('Gmail').fill('danu@gmail.com')
  await page.getByLabel('Pesan').fill('Halo tes')
  await page.getByRole('button', { name: 'Kirim Pesan' }).click()
  await step('Pesan error minimal 10 karakter tidak muncul', async () => {
    await expect(page.locator('.field__error')).toHaveText(['Pesan minimal 10 karakter.'])
  })
})

tc('TC-KTK-05', 'kirim pesan valid dan reset form', async ({ page, step }) => {
  await page.goto('/kontak')
  await page.getByLabel('Nama').fill('Danu Putra')
  await page.getByLabel('Gmail').fill('danu@gmail.com')
  await page.getByLabel('Pesan').fill('Halo kelompok 3, saya ingin berdiskusi mengenai proyek UI.')
  await page.getByRole('button', { name: 'Kirim Pesan' }).click()
  await step('Modal Pesan Terkirim tidak muncul', async () => {
    const dlg = page.getByRole('dialog')
    await expect(dlg).toBeVisible()
    await expect(dlg).toContainText('Pesan Terkirim')
  })
  await step('Input form tidak otomatis ter-reset setelah terkirim', async () => {
    await expect(page.getByRole('textbox', { name: 'Nama' })).toHaveValue('')
    await expect(page.getByRole('textbox', { name: 'Gmail' })).toHaveValue('')
    await expect(page.getByRole('textbox', { name: 'Pesan' })).toHaveValue('')
  })
})

tc('TC-KTK-06', 'tutup modal terima kasih dengan tombol Close dan Escape', async ({ page, step }) => {
  await page.goto('/kontak')
  const submitValid = async () => {
    await page.getByLabel('Nama').fill('Danu Putra')
    await page.getByLabel('Gmail').fill('danu@gmail.com')
    await page.getByLabel('Pesan').fill('Pesan uji coba untuk menutup modal konfirmasi.')
    await page.getByRole('button', { name: 'Kirim Pesan' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  }
  await submitValid()
  await step('Modal tidak tertutup lewat tombol Close', async () => {
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })
  await submitValid()
  await step('Modal tidak tertutup lewat tombol Escape', async () => {
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})
