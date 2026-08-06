import { useSyncExternalStore } from 'react'
import { TRACKS } from '../data/curriculum.js'

const STORAGE_KEY = 'rhcsa-rhce-prep.progress.v1'

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

let state = loadRaw()
const listeners = new Set()

function emit() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return state
}

function defaultLessonState() {
  return { labAcknowledged: false, quizPassed: false, shortAnswerAcks: {} }
}

export function getLessonProgress(lessonId) {
  return state[lessonId] ?? defaultLessonState()
}

function setLessonProgress(lessonId, updater) {
  const current = getLessonProgress(lessonId)
  const next = updater(current)
  state = { ...state, [lessonId]: next }
  emit()
}

export function markLabAcknowledged(lessonId, value = true) {
  setLessonProgress(lessonId, (cur) => ({ ...cur, labAcknowledged: value }))
}

export function markQuizPassed(lessonId, value = true) {
  setLessonProgress(lessonId, (cur) => ({ ...cur, quizPassed: value }))
}

export function markShortAnswer(lessonId, questionIndex, verdict) {
  setLessonProgress(lessonId, (cur) => ({
    ...cur,
    shortAnswerAcks: { ...cur.shortAnswerAcks, [questionIndex]: verdict },
  }))
}

export function isLessonComplete(lessonId) {
  const p = getLessonProgress(lessonId)
  return p.labAcknowledged && p.quizPassed
}

export function resetAllProgress() {
  state = {}
  emit()
}

// --- Backup / restore --------------------------------------------------------

export function exportProgress() {
  return JSON.stringify({ exportedAt: new Date().toISOString(), progress: state }, null, 2)
}

// Returns { ok: true } or { ok: false, error: string } — never throws.
export function importProgress(jsonString) {
  let parsed
  try {
    parsed = JSON.parse(jsonString)
  } catch {
    return { ok: false, error: 'That file isn\'t valid JSON.' }
  }
  const incoming = parsed?.progress ?? parsed
  if (typeof incoming !== 'object' || incoming === null || Array.isArray(incoming)) {
    return { ok: false, error: 'That file doesn\'t look like a progress export.' }
  }
  state = incoming
  emit()
  return { ok: true }
}

// --- Gating / unlock logic -------------------------------------------------

// A lesson unlocks if it's the first lesson in its category, or the previous
// lesson in the same category is complete.
export function isLessonUnlocked(track, category, lesson) {
  if (!isCategoryUnlocked(track, category)) return false
  const idx = category.lessons.findIndex((l) => l.id === lesson.id)
  if (idx <= 0) return true
  return isLessonComplete(category.lessons[idx - 1].id)
}

// Real (non-stub) categories with lessons must be fully complete before the
// next real category unlocks. Stub categories (lessons: []) are skipped in
// the gating chain entirely.
export function isCategoryUnlocked(track, category) {
  if (!isTrackUnlocked(track)) return false
  const realCategories = track.categories.filter((c) => c.lessons.length > 0)
  const idx = realCategories.findIndex((c) => c.id === category.id)
  if (idx === -1) return category.lessons.length === 0 // stub categories always "visible"
  if (idx === 0) return true
  return isCategoryComplete(realCategories[idx - 1])
}

export function isCategoryComplete(category) {
  if (category.lessons.length === 0) return false
  return category.lessons.every((l) => isLessonComplete(l.id))
}

export function isTrackUnlocked(track) {
  const idx = TRACKS.findIndex((t) => t.id === track.id)
  if (idx <= 0) return true
  return isTrackComplete(TRACKS[idx - 1])
}

export function isTrackComplete(track) {
  const realCategories = track.categories.filter((c) => c.lessons.length > 0)
  if (realCategories.length === 0) return false
  return realCategories.every(isCategoryComplete)
}

// --- Progress percentages ---------------------------------------------------

export function trackProgressPct(track) {
  const lessons = track.categories.flatMap((c) => c.lessons)
  if (lessons.length === 0) return 0
  const done = lessons.filter((l) => isLessonComplete(l.id)).length
  return Math.round((done / lessons.length) * 100)
}

export function categoryProgressPct(category) {
  if (category.lessons.length === 0) return 0
  const done = category.lessons.filter((l) => isLessonComplete(l.id)).length
  return Math.round((done / category.lessons.length) * 100)
}

export function overallProgressPct() {
  const lessons = TRACKS.flatMap((t) => t.categories.flatMap((c) => c.lessons))
  if (lessons.length === 0) return 0
  const done = lessons.filter((l) => isLessonComplete(l.id)).length
  return Math.round((done / lessons.length) * 100)
}

// React hook: re-renders whenever progress state changes anywhere in the app.
export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
