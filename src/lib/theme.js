import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'rhcsa-rhce-prep.theme.v1'

function getInitial() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(t) {
  document.documentElement.classList.toggle('dark', t === 'dark')
}

let theme = getInitial()
applyTheme(theme)

const listeners = new Set()

function emit() {
  localStorage.setItem(STORAGE_KEY, theme)
  applyTheme(theme)
  listeners.forEach((l) => l())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return theme
}

export function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark'
  emit()
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
