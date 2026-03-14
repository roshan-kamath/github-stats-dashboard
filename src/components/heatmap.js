// Builds a 52-week contribution heatmap from push events
// Since the REST API only returns ~90 days of events, we use what we have
// and show a 1-year grid with available data highlighted

export function buildHeatmapData(events) {
  const counts = {}
  events
    .filter(e => e.type === 'PushEvent')
    .forEach(e => {
      const day = e.created_at.slice(0, 10)
      counts[day] = (counts[day] || 0) + (e.payload.commits?.length || 1)
    })
  return counts
}

function getIntensity(count) {
  if (!count || count === 0) return 0
  if (count <= 2)  return 1
  if (count <= 5)  return 2
  if (count <= 9)  return 3
  return 4
}

export function renderHeatmap(events) {
  const counts = buildHeatmapData(events)
  const totalCommits = Object.values(counts).reduce((a, b) => a + b, 0)
  const activeDays = Object.keys(counts).length

  // Build 52 weeks × 7 days grid ending today
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Start from the Sunday 52 weeks ago
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - 364)
  // Rewind to previous Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay())

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const CELL = 13   // cell size + gap
  const COLS = 53
  const W = COLS * CELL + 40   // extra left for day labels
  const H = 7 * CELL + 28       // extra top for month labels

  // Build cells
  let cells = ''
  let monthLabels = ''
  let lastMonth = -1

  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < 7; row++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + col * 7 + row)
      if (d > today) continue

      const dateStr = d.toISOString().slice(0, 10)
      const count = counts[dateStr] || 0
      const level = getIntensity(count)
      const x = col * CELL + 32
      const y = row * CELL + 22

      const title = count > 0
        ? `${count} commit${count !== 1 ? 's' : ''} on ${dateStr}`
        : `No commits on ${dateStr}`

      cells += `<rect class="hm-cell lv${level}" x="${x}" y="${y}" width="11" height="11" rx="2" data-date="${dateStr}" data-count="${count}"><title>${title}</title></rect>`

      // Month label on first row of each new month
      if (row === 0 && d.getMonth() !== lastMonth) {
        lastMonth = d.getMonth()
        monthLabels += `<text class="hm-label" x="${x}" y="14">${MONTHS[d.getMonth()]}</text>`
      }
    }
  }

  // Day labels
  const dayLabels = `
    <text class="hm-label" x="0" y="${1 * CELL + 30}">Mon</text>
    <text class="hm-label" x="0" y="${3 * CELL + 30}">Wed</text>
    <text class="hm-label" x="0" y="${5 * CELL + 30}">Fri</text>
  `

  const svg = `
    <svg width="100%" viewBox="0 0 ${W} ${H}" class="heatmap-svg">
      ${monthLabels}
      ${dayLabels}
      ${cells}
    </svg>
  `

  document.getElementById('heatmap-grid').innerHTML = svg
  document.getElementById('heatmap-total').textContent =
    `${totalCommits.toLocaleString()} commits · ${activeDays} active days (last ~90 days via public API)`
}
