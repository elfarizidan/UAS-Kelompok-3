import { tc, expect, see, at } from './helpers'

const nav = (page, name) => page.locator('#main-nav .header__link', { hasText: name })
const foot = (page, name) => page.locator('footer nav').getByRole('link', { name, exact: true })

tc('TC-NAV-01', 'menu Beranda', async ({ page, step }) => {
  await page.goto('/tim')
  await step('Menu Beranda tidak membuka / atau tidak aktif', async () => {
    await nav(page, 'Beranda').click()
    await at(page, '/')
    await expect(nav(page, 'Beranda')).toHaveClass(/is-active/)
  })
})

tc('TC-NAV-02', 'menu Tentang Kami', async ({ page, step }) => {
  await page.goto('/')
  await step('Halaman /tim tidak terbuka', async () => {
    await nav(page, 'Tentang Kami').click()
    await at(page, '/tim')
    await see(page, 'Profil Anggota')
  })
  await step('Menu aktif tidak sesuai', () =>
    expect(page.locator('#main-nav .header__link.is-active')).toHaveText('Tentang Kami'))
})

tc('TC-NAV-03', 'menu Proyek', async ({ page, step }) => {
  await page.goto('/')
  await step('Halaman /proyek tidak terbuka', async () => {
    await nav(page, 'Proyek').click()
    await at(page, '/proyek')
    await see(page, 'Daftar Proyek')
  })
})

tc('TC-NAV-04', 'menu Kontak', async ({ page, step }) => {
  await page.goto('/')
  await step('Halaman /kontak tidak terbuka', async () => {
    await nav(page, 'Kontak').click()
    await at(page, '/kontak')
    await see(page, 'Hubungi Kami')
  })
})

tc('TC-NAV-05', 'CTA header', async ({ page, step }) => {
  await page.goto('/')
  await step('Tombol tidak membuka /kontak', async () => {
    await page.locator('.header__cta').click()
    await at(page, '/kontak')
  })
})

tc('TC-NAV-06', 'logo', async ({ page, step }) => {
  await page.goto('/kontak')
  await step('Logo tidak membuka /', async () => {
    await page.locator('.header__brand').click()
    await at(page, '/')
  })
})

tc('TC-NAV-07', 'navigasi footer', async ({ page, step }) => {
  await page.goto('/kontak')
  const links = [['Beranda', '/'], ['Tentang Tim', '/tim'], ['Proyek', '/proyek'], ['Kontak', '/kontak']]
  for (const [name, path] of links)
    await step(`Tautan footer ${name} tidak membuka ${path}`, async () => {
      await foot(page, name).click()
      await at(page, path)
    })
})

tc('TC-NAV-08', 'judul tab', async ({ page, step }) => {
  const titles = [['/', 'Beranda'], ['/tim', 'Tentang Tim'], ['/proyek', 'Proyek'], ['/kontak', 'Kontak']]
  for (const [path, title] of titles)
    await step(`Judul tab ${path} tidak sesuai`, async () => {
      await page.goto(path)
      await expect(page).toHaveTitle(`${title} | Kelompok 3`)
    })
})

tc('TC-NAV-09', 'back dan forward', async ({ page, step }) => {
  await page.goto('/')
  await step('Back tidak kembali ke /', async () => {
    await nav(page, 'Proyek').click()
    await at(page, '/proyek')
    await page.goBack()
    await at(page, '/')
  })
  await step('Forward tidak kembali ke /proyek', async () => {
    await page.goForward()
    await at(page, '/proyek')
  })
})

tc('TC-NAV-10', 'halaman 404', async ({ page, step }) => {
  await step('Halaman 404 tidak tampil', async () => {
    await page.goto('/asal-asalan')
    await see(page, '404')
    await see(page, 'Halaman tidak ditemukan')
  })
  await step('Tombol tidak kembali ke /', async () => {
    await page.getByRole('link', { name: 'Kembali ke Beranda' }).click()
    await at(page, '/')
  })
})

tc('TC-NAV-11', '404 bertingkat', async ({ page, step }) => {
  await step('Halaman 404 tidak tampil', async () => {
    await page.goto('/tim/abc/def')
    await see(page, 'Halaman tidak ditemukan')
  })
})

tc('TC-NAV-12', 'refresh di hosting', async ({ manual }) => {
  manual('Harus dicek di website hosting: server lokal tidak mewakili konfigurasi server hosting.')
})
