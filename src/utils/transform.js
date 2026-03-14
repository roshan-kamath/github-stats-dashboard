// Returns [[lang, count], ...] sorted by count, top 6, ignoring forks
export function getTopLanguages(repos) {
  const counts = {}
  repos.forEach(repo => {
    if (repo.language && !repo.fork) {
      counts[repo.language] = (counts[repo.language] || 0) + 1
    }
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
}

// Returns { 'YYYY-MM-DD': commitCount } for the last 30 days
export function getCommitsByDay(events) {
  const pushEvents = events.filter(e => e.type === 'PushEvent')
  const counts = {}

  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    counts[d.toISOString().slice(0, 10)] = 0
  }

  pushEvents.forEach(e => {
    const day = e.created_at.slice(0, 10)
    if (day in counts) {
      counts[day] += e.payload.commits?.length || 1
    }
  })

  return counts
}

// Top repos excluding forks, sorted by stars
export function getTopRepos(repos) {
  return [...repos]
    .filter(r => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 8)
}

// Human-readable relative date e.g. "3mo ago"
export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days}d ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

// Format join date e.g. "Mar 2019"
export function formatJoined(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}
