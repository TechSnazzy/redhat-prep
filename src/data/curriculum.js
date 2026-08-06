import { rhcsaTrack } from './rhcsa.js'
import { rhceTrack } from './rhce.js'

// Ordered list — order matters for track-unlock logic (RHCE unlocks after RHCSA).
export const TRACKS = [rhcsaTrack, rhceTrack]

export function findLesson(lessonId) {
  for (const track of TRACKS) {
    for (const category of track.categories) {
      const lesson = category.lessons.find((l) => l.id === lessonId)
      if (lesson) return { track, category, lesson }
    }
  }
  return null
}

export function findCategory(categoryId) {
  for (const track of TRACKS) {
    const category = track.categories.find((c) => c.id === categoryId)
    if (category) return { track, category }
  }
  return null
}

export function allLessonsFlat() {
  return TRACKS.flatMap((track) => track.categories.flatMap((category) => category.lessons))
}

export function nextLessonId(lessonId) {
  const flat = allLessonsFlat()
  const idx = flat.findIndex((l) => l.id === lessonId)
  if (idx === -1 || idx === flat.length - 1) return null
  return flat[idx + 1].id
}
