export function renderStatCards(user, repos) {
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0)
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0)

  const cards = [
    { label: 'Public Repos', value: user.public_repos },
    { label: 'Total Stars',  value: totalStars },
    { label: 'Total Forks',  value: totalForks },
    { label: 'Followers',    value: user.followers },
  ]

  document.getElementById('stat-cards').innerHTML = cards.map(c => `
    <div class="stat-card">
      <span class="stat-value">${c.value.toLocaleString()}</span>
      <span class="stat-label">${c.label}</span>
    </div>
  `).join('')
}
