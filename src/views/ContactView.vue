<script setup>
// Contact form. Demo only: the message is not sent anywhere.
import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import SectionHeading from '@/components/SectionHeading.vue'
import BgWord from '@/components/BgWord.vue'

const form = reactive({ name: '', email: '', message: '' })
const errors = reactive({ name: '', email: '', message: '' })
const sending = ref(false)
const showThanks = ref(false)
const closeBtn = ref(null)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate() {
  errors.name = form.name.trim() ? '' : 'Nama wajib diisi.'
  errors.email = !form.email.trim()
    ? 'Email wajib diisi.'
    : EMAIL_RE.test(form.email.trim())
      ? ''
      : 'Format email tidak valid, contoh: nama@gmail.com.'
  errors.message = form.message.trim().length >= 10 ? '' : 'Pesan minimal 10 karakter.'
  return !errors.name && !errors.email && !errors.message
}

async function submit() {
  if (!validate()) return
  sending.value = true
  // Short fake delay so the button shows a sending state.
  await new Promise((resolve) => setTimeout(resolve, 600))
  sending.value = false
  form.name = ''
  form.email = ''
  form.message = ''
  showThanks.value = true
}

function closeThanks() {
  showThanks.value = false
}

function onKey(event) {
  if (event.key === 'Escape') closeThanks()
}

watch(showThanks, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    document.addEventListener('keydown', onKey)
    await nextTick()
    closeBtn.value?.focus()
  } else {
    document.removeEventListener('keydown', onKey)
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div>
    <section class="section section--dark page-head">
      <BgWord text="Kontak" />
      <div class="container">
        <SectionHeading
          eyebrow="Kontak"
          title="Hubungi Kami"
          subtitle="Punya ide proyek atau pertanyaan? Tinggalkan pesan, kami akan segera membalas."
        />
      </div>
    </section>

    <section class="section section--light section--framed">
      <div class="container">
        <form class="form" novalidate @submit.prevent="submit">
          <label class="field">
            <span class="field__label">Nama</span>
            <input
              v-model="form.name"
              class="field__input"
              type="text"
              autocomplete="name"
              placeholder="Nama lengkap"
              :aria-invalid="!!errors.name"
              @input="errors.name = ''"
            />
            <span v-if="errors.name" class="field__error">{{ errors.name }}</span>
          </label>

          <label class="field">
            <span class="field__label">Gmail</span>
            <input
              v-model="form.email"
              class="field__input"
              type="email"
              autocomplete="email"
              placeholder="nama@gmail.com"
              :aria-invalid="!!errors.email"
              @input="errors.email = ''"
            />
            <span v-if="errors.email" class="field__error">{{ errors.email }}</span>
          </label>

          <label class="field">
            <span class="field__label">Pesan</span>
            <textarea
              v-model="form.message"
              class="field__input field__textarea"
              rows="6"
              placeholder="Ceritakan kebutuhan atau pertanyaan Anda..."
              :aria-invalid="!!errors.message"
              @input="errors.message = ''"
            />
            <span v-if="errors.message" class="field__error">{{ errors.message }}</span>
          </label>

          <button type="submit" class="btn form__submit" :disabled="sending">
            {{ sending ? 'Mengirim...' : 'Kirim Pesan' }}
          </button>
        </form>
      </div>
    </section>

    <Teleport to="body">
      <Transition name="thanks">
        <div v-if="showThanks" class="overlay" @mousedown.self="closeThanks">
          <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="thanks-title">
            <span class="dialog__mark" aria-hidden="true">&#10003;</span>
            <h2 id="thanks-title" class="dialog__title">Pesan Terkirim</h2>
            <p class="dialog__text">Terima kasih telah menghubungi kami, kami akan menghubungi anda balik segera</p>
            <button ref="closeBtn" type="button" class="btn" @click="closeThanks">Close</button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.page-head {
  padding-bottom: 40px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 640px;
  margin: 0 auto;
  padding: clamp(24px, 4vw, 40px);
  background: var(--navy-2);
  border-top: 4px solid var(--red);
  box-shadow: 14px 14px 0 rgba(255, 70, 85, 0.35);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field__label {
  font-family: var(--font-cond);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.field__input {
  width: 100%;
  padding: 12px 14px;
  background: var(--navy);
  border: 1px solid rgba(236, 232, 225, 0.2);
  border-radius: 0;
  color: var(--cream);
  font-family: var(--font-body);
  font-size: 1rem;
  transition: border-color 0.15s var(--ease);
}

.field__input::placeholder {
  color: var(--muted-light);
}

.field__input:focus {
  outline: none;
  border-color: var(--red);
}

.field__input[aria-invalid='true'] {
  border-color: var(--red);
}

.field__textarea {
  resize: vertical;
  min-height: 140px;
  line-height: 1.5;
}

.field__error {
  font-size: 0.85rem;
  color: var(--red);
}

.form__submit {
  align-self: flex-start;
}

.form__submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

/* ---------- Thank-you window ---------- */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(8, 13, 18, 0.75);
  backdrop-filter: blur(4px);
}

.dialog {
  width: min(460px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 36px 32px 32px;
  text-align: center;
  background: var(--navy-2);
  color: var(--cream);
  border-top: 4px solid var(--red);
  box-shadow: 14px 14px 0 rgba(255, 70, 85, 0.35);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%);
}

.dialog__mark {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  background: var(--red);
  color: var(--white);
  font-size: 1.6rem;
}

.dialog__title {
  font-size: 2rem;
  color: var(--white);
}

.dialog__text {
  max-width: 34ch;
  line-height: 1.5;
}

.thanks-enter-active,
.thanks-leave-active {
  transition: opacity 0.2s var(--ease);
}

.thanks-enter-active .dialog,
.thanks-leave-active .dialog {
  transition: transform 0.25s var(--ease);
}

.thanks-enter-from,
.thanks-leave-to {
  opacity: 0;
}

.thanks-enter-from .dialog {
  transform: translateY(16px);
}
</style>
