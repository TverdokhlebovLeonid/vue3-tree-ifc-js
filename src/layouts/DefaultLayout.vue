<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const title = computed((): string => (route?.meta?.title as string) || '')
</script>

<template>
  <div class="default-layout">
    <el-container>
      <el-header>
        <div class="default-layout__brand">
          <svg class="default-layout__mark" viewBox="0 0 48 48" aria-hidden="true">
            <rect width="48" height="48" rx="14" />
            <path
              d="M9 33.5V19.5L24 11l15 8.5v14"
              fill="none"
              stroke="#fff"
              stroke-width="2.2"
              stroke-linejoin="round"
            />
            <path
              d="M18 33.5v-9h12v9"
              fill="none"
              stroke="#bfdbfe"
              stroke-width="2.2"
              stroke-linejoin="round"
            />
            <path d="M8 23.5h32" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" />
          </svg>
          <div class="default-layout__titles">
            <span class="el-text">{{ title }}</span>
            <p>Модель, этажи и свойства</p>
          </div>
        </div>
        <div class="default-layout__badge">IFC</div>
      </el-header>
      <el-main>
        <slot />
      </el-main>
    </el-container>
  </div>
</template>

<style scoped lang="sass">
.default-layout
  --el-color-primary: #{$color-brand}
  background-color: $color-panel
  height: 100vh
  display: flex
  flex-direction: column
  overflow: hidden
  .el-container
    flex: 1
    min-height: 0
  .el-main
    display: flex
    flex-direction: column
    min-height: 0
    padding: 16px
  .el-header
    height: 76px
    display: flex
    align-items: center
    justify-content: space-between
    padding: 0 22px
    background: linear-gradient(110deg, #0b1220 0%, #16233b 62%, #{$color-brand} 140%)
  &__brand
    display: flex
    align-items: center
    gap: 14px
    min-width: 0
  &__mark
    width: 42px
    height: 42px
    flex-shrink: 0
    filter: drop-shadow(0 6px 10px rgba(29, 78, 216, 0.35))
    rect
      fill: $color-brand
  &__titles
    min-width: 0
    .el-text
      display: block
      color: $color-text-light
      font-size: 18px
      font-weight: 600
      letter-spacing: 0.01em
    p
      margin: 2px 0 0
      color: #b9c7de
      font-size: 13px
  &__badge
    flex-shrink: 0
    padding: 6px 10px
    border: 1px solid rgba(255, 255, 255, 0.28)
    border-radius: 999px
    color: #dbeafe
    font-size: 12px
    letter-spacing: 0.14em
</style>
