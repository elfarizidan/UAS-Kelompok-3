import { tc, expect, see, imagesLoaded, newTab } from './helpers'

const first = (page) => page.locator('.member').first()

tc('TC-TIM-01', 'header', async ({ page, db, step }) => {
  await step('Judul atau ringkasan tidak tampil', async () => {
    await page.goto('/tim')
    await see(page, 'Profil Anggota')
    await see(page, db.team[0].summary)
  })
})

tc('TC-TIM-02', 'daftar anggota', async ({ page, step }) => {
  await step('Anggota tidak tampil 01 sampai 05', async () => {
    await page.goto('/tim')
    await expect(page.locator('.member__no')).toHaveText(['01', '02', '03', '04', '05'])
  })
})

tc('TC-TIM-03', 'detail profil', async ({ page, db, step }) => {
  const m = db.team[0].members[0]
  await page.goto('/tim')
  await step('Profil tidak lengkap', async () => {
    for (const t of [m.agentClass, m.name, m.role, m.bio]) await expect(first(page)).toContainText(t)
  })
  await step('Keahlian tidak lengkap', () => expect(first(page).locator('.member__skills .chip')).toHaveText(m.skills))
})

tc('TC-TIM-04', 'foto', async ({ page, step }) => {
  await page.goto('/tim')
  await step('Ada foto yang gagal dimuat', async () => {
    await expect(page.locator('.member')).toHaveCount(5)
    await imagesLoaded(page.locator('.roster'))
    await expect(page.locator('.roster img')).toHaveCount(5)
  })
})

tc('TC-TIM-05', 'foto kosong', async ({ page, db, step }) => {
  db.team[0].members[0].avatar = ''
  await step('Inisial tidak tampil', async () => {
    await page.goto('/tim')
    await expect(first(page).locator('.avatar__initials')).toBeVisible()
  })
})

tc('TC-TIM-06', 'foto path salah', async ({ page, db, step }) => {
  db.team[0].members[0].avatar = '/images/members/salah.png'
  await step('Inisial tidak tampil saat path salah', async () => {
    await page.goto('/tim')
    await expect(first(page).locator('.avatar__initials')).toBeVisible()
  })
})

tc('TC-TIM-07', 'email', async ({ page, db, manual }) => {
  await page.goto('/tim')
  await expect(first(page).getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${db.team[0].members[0].email}`)
  manual('Otomatis: tautan mailto sudah benar. Terbuka atau tidaknya aplikasi email perlu dicek manual.')
})

tc('TC-TIM-08', 'github', async ({ page, context, step, manual }) => {
  await page.goto('/tim')
  await step('GitHub tidak terbuka di tab baru', () => newTab(context, first(page).getByRole('link', { name: 'GitHub' })))
  manual('Kecocokan akun dengan orangnya perlu dinilai manual.')
})

tc('TC-TIM-09', 'linkedin', async ({ page, context, step, manual }) => {
  await page.goto('/tim')
  await step('LinkedIn tidak terbuka di tab baru', () => newTab(context, first(page).getByRole('link', { name: 'LinkedIn' })))
  manual('Kecocokan akun dengan orangnya perlu dinilai manual.')
})

tc('TC-TIM-10', 'linkedin kosong', async ({ page, db, step }) => {
  db.team[0].members[0].linkedin = ''
  await step('Tautan LinkedIn masih tampil', async () => {
    await page.goto('/tim')
    await expect(first(page).getByRole('link', { name: 'GitHub' })).toBeVisible()
    await expect(first(page).getByRole('link', { name: 'LinkedIn' })).toHaveCount(0)
  })
})
