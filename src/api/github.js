const BASE = 'https://api.github.com'

async function apiFetch(url) {
  const res = await fetch(url)
  if (res.status === 404) throw new Error('User not found')
  if (res.status === 403) throw new Error('Rate limit hit — wait a minute and try again')
  if (!res.ok) throw new Error(`GitHub API error (${res.status})`)
  return res.json()
}

export async function getUser(username) {
  return apiFetch(`${BASE}/users/${username}`)
}

export async function getRepos(username) {
  return apiFetch(`${BASE}/users/${username}/repos?per_page=100&sort=updated`)
}

export async function getEvents(username) {
  return apiFetch(`${BASE}/users/${username}/events/public?per_page=100`)
}
