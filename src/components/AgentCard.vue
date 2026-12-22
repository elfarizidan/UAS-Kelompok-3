<script setup>
import MemberAvatar from './MemberAvatar.vue'

defineProps({
  member: { type: Object, required: true },
  index: { type: Number, default: 0 },
})
</script>

<template>
  <article class="agent" :style="{ '--i': index }">
    <div class="agent__frame">
      <MemberAvatar :name="member.name" :src="member.avatar" />
      <div class="agent__meta">
        <span class="agent__class">{{ member.agentClass }}</span>
        <h3 class="agent__name">{{ member.name }}</h3>
        <span class="agent__role">{{ member.role }}</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.agent {
  position: relative;
  align-self: start;
}

.agent__frame {
  position: relative;
  aspect-ratio: 3 / 4.4;
  clip-path: polygon(14% 0, 100% 0, 86% 100%, 0 100%);
  border-bottom: 6px solid var(--red);
  transition: transform 0.3s var(--ease), filter 0.3s var(--ease);
  filter: saturate(0.85);
}

.agent:hover .agent__frame {
  transform: translateY(-8px);
  filter: saturate(1.1);
}

/* Name block sits inside the frame, on a dark fade so it stays readable over photos */
.agent__meta {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 48px 16% 16px 10%;
  text-align: center;
  color: var(--white);
  background: linear-gradient(180deg, transparent 0%, rgba(15, 25, 35, 0.85) 100%);
}

.agent__class {
  display: inline-block;
  padding: 2px 8px;
  background: var(--navy);
  font-family: var(--font-cond);
  font-weight: 700;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
}

.agent__name {
  margin-top: 6px;
  font-size: clamp(1.6rem, 2.6vw, 2.2rem);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
}

.agent__role {
  display: block;
  margin-top: 4px;
  font-family: var(--font-cond);
  font-weight: 600;
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.9;
}
</style>
