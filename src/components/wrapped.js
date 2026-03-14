// GitHub Wrapped — generates a shareable card and downloads it as PNG
// Uses html2canvas (loaded from CDN at runtime)

export function renderWrapped(user, repos, events) {
  const totalStars  = repos.reduce((s, r) => s + r.stargazers_count, 0)
  const totalForks  = repos.reduce((s, r) => s + r.forks_count, 0)

  // Top language
  const langCounts = {}
  repos.filter(r => r.language && !r.fork).forEach(r => {
    langCounts[r.language] = (langCounts[r.language] || 0) + 1
  })
  const topLang = Object.entries(langCounts).sort((a,b) => b[1]-a[1])[0]?.[0] || 'Unknown'

  // Total commits from events
  const totalCommits = events
    .filter(e => e.type === 'PushEvent')
    .reduce((s, e) => s + (e.payload.commits?.length || 1), 0)

  // Most starred repo
  const topRepo = [...repos].sort((a,b) => b.stargazers_count - a.stargazers_count)[0]

  // Year
  const year = new Date().getFullYear()

  const card = document.getElementById('wrapped-card')

  card.innerHTML = `
    <div class="wrapped-inner">
      <div class="wrapped-header">
        <svg class="wrapped-gh-icon" viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        <span class="wrapped-year">${year} Wrapped</span>
      </div>

      <div class="wrapped-avatar-row">
        <img class="wrapped-avatar" src="${user.avatar_url}" crossorigin="anonymous" alt="${user.login}" />
        <div>
          <div class="wrapped-name">${user.name || user.login}</div>
          <div class="wrapped-login">@${user.login}</div>
        </div>
      </div>

      <div class="wrapped-stats">
        <div class="wrapped-stat">
          <span class="ws-value">${totalCommits.toLocaleString()}</span>
          <span class="ws-label">commits pushed</span>
        </div>
        <div class="wrapped-stat">
          <span class="ws-value">${totalStars.toLocaleString()}</span>
          <span class="ws-label">stars earned</span>
        </div>
        <div class="wrapped-stat">
          <span class="ws-value">${user.public_repos}</span>
          <span class="ws-label">public repos</span>
        </div>
        <div class="wrapped-stat">
          <span class="ws-value">${totalForks.toLocaleString()}</span>
          <span class="ws-label">times forked</span>
        </div>
      </div>

      <div class="wrapped-highlights">
        <div class="wrapped-highlight">
          <span class="wh-label">Top language</span>
          <span class="wh-value">${topLang}</span>
        </div>
        ${topRepo ? `
        <div class="wrapped-highlight">
          <span class="wh-label">Most starred repo</span>
          <span class="wh-value">${topRepo.name} ⭐ ${topRepo.stargazers_count.toLocaleString()}</span>
        </div>` : ''}
      </div>

      <div class="wrapped-footer">devstats.vercel.app</div>
    </div>
  `

  document.getElementById('wrapped-section').classList.remove('hidden')
}

export async function downloadWrapped() {
  // Dynamically load html2canvas only when needed
  if (!window.html2canvas) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
      s.onload = resolve
      s.onerror = reject
      document.head.appendChild(s)
    })
  }

  const card = document.getElementById('wrapped-card')
  const btn  = document.getElementById('wrapped-download-btn')
  btn.textContent = 'Generating...'
  btn.disabled = true

  try {
    const canvas = await html2canvas(card, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    })

    const link = document.createElement('a')
    link.download = `github-wrapped-${new Date().getFullYear()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } finally {
    btn.textContent = '⬇ Download card'
    btn.disabled = false
  }
}
