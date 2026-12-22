<script setup>
import { computed, ref } from 'vue'
import { getProjects } from '@/services/api'
import { useAsync } from '@/composables/useAsync'
import SectionHeading from '@/components/SectionHeading.vue'
import BgWord from '@/components/BgWord.vue'
import AsyncState from '@/components/AsyncState.vue'
import ProjectCard from '@/components/ProjectCard.vue'

const projects = useAsync(getProjects)
const active = ref('Semua')
const query = ref('')
const sortBy = ref('newest')

const sortOptions = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'az', label: 'A-Z' },
  { value: 'za', label: 'Z-A' },
]

const categories = computed(() => {
  const set = new Set((projects.data.value || []).map((p) => p.category))
  return ['Semua', ...set]
})

const byTitle = (a, b) => (a.title || '').localeCompare(b.title || '', 'id')
const byYear = (a, b) => (Number(a.year) || 0) - (Number(b.year) || 0)
const sorters = {
  newest: (a, b) => byYear(b, a) || byTitle(a, b),
  oldest: (a, b) => byYear(a, b) || byTitle(a, b),
  az: byTitle,
  za: (a, b) => byTitle(b, a),
}

// Matches title, summary, and technologies (case-insensitive).
function matches(project, q) {
  if (!q) return true
  const haystack = [project.title, project.summary, ...(project.technologies || [])].join(' ').toLowerCase()
  return haystack.includes(q)
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (projects.data.value || [])
    .filter((p) => active.value === 'Semua' || p.category === active.value)
    .filter((p) => matches(p, q))
    .sort(sorters[sortBy.value])
})

function resetFilters() {
  query.value = ''
  active.value = 'Semua'
}
</script>

<template>
  <div>
    <section class="section section--dark page-head">
      <BgWord text="Arsenal" />
      <div class="container">
        <SectionHeading
          eyebrow="Project Showcase"
          title="Daftar Proyek"
          subtitle="Kumpulan proyek tim: dari riset UX, desain antarmuka, hingga aplikasi yang berjalan."
        />
        <div v-if="projects.data.value" class="toolbar">
          <label class="search">
            <span class="sr-only">Cari proyek</span>
            <svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M16.5 16.5 21 21" stroke="currentColor" stroke-width="2" />
            </svg>
            <input v-model="query" type="search" class="search__input" placeholder="Cari judul, ringkasan, atau teknologi..." />
          </label>
          <label class="sort">
            <span class="sort__label">Urutkan</span>
            <select v-model="sortBy" class="sort__select">
              <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </label>
        </div>
        <div v-if="projects.data.value" class="filters" role="group" aria-label="Filter kategori">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="filter"
            :class="{ 'is-active': active === cat }"
            :aria-pressed="active === cat"
            @click="active = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>
    </section>

    <section class="section section--light section--framed">
      <div class="container">
        <AsyncState :loading="projects.loading.value" :error="projects.error.value" :skeletons="6" @retry="projects.reload">
          <p class="count" aria-live="polite">{{ filtered.length }} proyek</p>
          <div v-if="filtered.length" class="grid-projects">
            <ProjectCard v-for="(p, i) in filtered" :key="p.id" :project="p" :index="i" />
          </div>
          <div v-else class="empty">
            <p>Tidak ada proyek yang cocok dengan pencarian atau filter ini.</p>
            <button type="button" class="btn" @click="resetFilters">Reset Pencarian</button>
          </div>
        </AsyncState>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head {
  padding-bottom: 48px;
}

.toolbar {
  display: flex;
  gap: 12px;
  max-width: 760px;
  margin: 0 auto 20px;
}

.search {
  position: relative;
  flex: 1;
  min-width: 0;
}

.search__icon {
  position: absolute;
  left: 14px;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
}

.search__input,
.sort__select {
  width: 100%;
  height: 46px;
  background: var(--navy-2);
  border: 1px solid rgba(236, 232, 225, 0.25);
  border-radius: 0;
  color: var(--cream);
  font-family: var(--font-body);
  font-size: 0.95rem;
}

.search__input {
  padding: 0 14px 0 42px;
}

.search__input::placeholder {
  color: var(--muted);
}

.search__input:focus,
.sort__select:focus {
  outline: none;
  border-color: var(--red);
}

.sort {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.sort__label {
  font-family: var(--font-cond);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.sort__select {
  width: 140px;
  padding: 0 12px;
  cursor: pointer;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 48px 24px;
  text-align: center;
  border: 1px dashed rgba(15, 25, 35, 0.3);
  color: var(--muted-light);
}

@media (max-width: 600px) {
  .toolbar {
    flex-direction: column;
  }
  .sort__select {
    width: 100%;
  }
  .sort {
    justify-content: space-between;
  }
}

.filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.filter {
  padding: 10px 18px;
  border: 1px solid rgba(236, 232, 225, 0.3);
  background: transparent;
  color: var(--cream);
  font-family: var(--font-cond);
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s var(--ease), border-color 0.2s var(--ease);
}

.filter:hover {
  border-color: var(--red);
}

.filter.is-active {
  background: var(--red);
  border-color: var(--red);
  color: var(--white);
}

.count {
  margin-bottom: 20px;
  font-family: var(--font-cond);
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.85rem;
  color: var(--muted-light);
}

.grid-projects {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 32px;
}
</style>
