export function showSkeleton() {
  document.getElementById('hero').classList.add('hidden')
  document.getElementById('error-msg').classList.add('hidden')
  document.getElementById('dashboard').classList.add('hidden')
  document.getElementById('skeleton').classList.remove('hidden')
}

export function hideSkeleton() {
  document.getElementById('skeleton').classList.add('hidden')
  document.getElementById('dashboard').classList.remove('hidden')
  document.getElementById('dashboard').style.animation = 'fadeIn 0.3s ease'
}

export function showError(msg) {
  document.getElementById('skeleton').classList.add('hidden')
  document.getElementById('dashboard').classList.add('hidden')
  const el = document.getElementById('error-msg')
  el.classList.remove('hidden')
  document.getElementById('error-text').textContent = msg
}
