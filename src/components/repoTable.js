import { timeAgo } from '../utils/transform.js'

const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  HTML: '#e34c26', CSS: '#563d7c', Java: '#b07219', Go: '#00ADD8',
  Rust: '#dea584', 'C++': '#f34b7d', Ruby: '#701516', Shell: '#89e051',
  Swift: '#F05138', Kotlin: '#A97BFF', PHP: '#4F5D95', 'C#': '#239120',
}

export function renderRepoTable(repos) {
  const rows = repos.map(r => {
    const color = LANG_COLORS[r.language] || '#888'
    const langCell = r.language
      ? `<span class="lang-dot" style="background:${color}"></span>${r.language}`
      : '<span class="muted">—</span>'

    return `
      <tr>
        <td>
          <a class="repo-link" href="${r.html_url}" target="_blank" rel="noopener">${r.name}</a>
          ${r.description ? `<p class="repo-desc">${r.description.slice(0, 72)}${r.description.length > 72 ? '…' : ''}</p>` : ''}
        </td>
        <td class="lang-cell">${langCell}</td>
        <td class="num-cell">${r.stargazers_count.toLocaleString()}</td>
        <td class="num-cell">${r.forks_count.toLocaleString()}</td>
        <td class="num-cell muted">${timeAgo(r.updated_at)}</td>
      </tr>
    `
  }).join('')

  document.getElementById('repo-table-body').innerHTML = rows
}
