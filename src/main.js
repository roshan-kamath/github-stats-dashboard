import './styles/main.css'
import './styles/skeleton.css'

import { getUser, getRepos, getEvents } from './api/github.js'
import { getTopLanguages, getCommitsByDay, getTopRepos, formatJoined } from './utils/transform.js'
import { cacheGet, cacheSet } from './utils/cache.js'
import { renderStatCards } from './components/statCards.js'
import { renderLangChart, renderCommitChart } from './components/charts.js'
import { renderRepoTable } from './components/repoTable.js'
import { showSkeleton, hideSkeleton, showError } from './components/skeleton.js'
import { renderHeatmap } from './components/heatmap.js'
import { renderWrapped, downloadWrapped } from './components/wrapped.js'

async function loadDashboard(username) {
  if (!username) return
  showSkeleton()

  try {
    const cacheKey = `gh_${username.toLowerCase()}`
    let data = cacheGet(cacheKey)

    if (!data) {
      const [user, repos, events] = await Promise.all([
        getUser(username),
        getRepos(username),
        getEvents(username),
      ])
      data = { user, repos, events }
      cacheSet(cacheKey, data)
    }

    const { user, repos, events } = data

    // --- Profile ---
    document.getElementById('avatar').src = user.avatar_url
    document.getElementById('avatar').alt = user.login
    document.getElementById('profile-name').textContent = user.name || user.login
    document.getElementById('profile-login').textContent = `@${user.login}`
    document.getElementById('profile-link').href = user.html_url
    const bioEl = document.getElementById('profile-bio')
    bioEl.textContent = user.bio || ''
    bioEl.style.display = user.bio ? '' : 'none'

    const metaItems = []
    if (user.location) {
      metaItems.push(`<span class="meta-item">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        ${user.location}</span>`)
    }
    if (user.company) {
      metaItems.push(`<span class="meta-item">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
        ${user.company.replace(/^@/, '')}</span>`)
    }
    metaItems.push(`<span class="meta-item">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
      Joined ${formatJoined(user.created_at)}</span>`)
    document.getElementById('profile-meta').innerHTML = metaItems.join('')

    // --- Stats, charts, table ---
    renderStatCards(user, repos)
    renderLangChart(getTopLanguages(repos))
    renderCommitChart(getCommitsByDay(events))
    renderRepoTable(getTopRepos(repos))

    // --- New: Heatmap ---
    renderHeatmap(events)

    // --- New: Wrapped card ---
    renderWrapped(user, repos, events)

    hideSkeleton()
    document.title = `${user.login} — DevStats`

  } catch (err) {
    showError(err.message)
  }
}

document.getElementById('search-form').addEventListener('submit', e => {
  e.preventDefault()
  const username = document.getElementById('search-input').value.trim()
  if (username) loadDashboard(username)
})

document.getElementById('wrapped-download-btn')?.addEventListener('click', downloadWrapped)

window.loadDashboard = loadDashboard
