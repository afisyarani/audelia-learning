// The original independent activities can also be opened from a bookmark.
// Once a learning profile is selected, each has its own set of historical saves.
const activityStorage = (() => {
  const id = localStorage.getItem('aw-profile-v2')
  if (!id) return localStorage
  const prefix = 'aw-classic:' + id + ':'
  return {
    getItem: (key) => localStorage.getItem(prefix + key),
    setItem(key, value) {
      localStorage.setItem(prefix + key, value)
    },
    removeItem: (key) => localStorage.removeItem(prefix + key),
  }
})()
