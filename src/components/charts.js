import Chart from 'chart.js/auto'

let langChart = null
let commitChart = null

const PALETTE = ['#7F77DD', '#1D9E75', '#D85A30', '#378ADD', '#BA7517', '#D4537E']

function isDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}
function gridColor() {
  return isDark() ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'
}
function labelColor() {
  return isDark() ? '#9c9a8e' : '#888680'
}

export function renderLangChart(topLangs) {
  const ctx = document.getElementById('lang-chart').getContext('2d')
  if (langChart) langChart.destroy()

  langChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: topLangs.map(([lang]) => lang),
      datasets: [{
        data: topLangs.map(([, count]) => count),
        backgroundColor: PALETTE,
        borderWidth: 0,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 14,
            font: { size: 12, family: "'DM Sans', sans-serif" },
            color: labelColor(),
            boxWidth: 10,
            boxHeight: 10,
            borderRadius: 3,
            useBorderRadius: true,
          }
        },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.raw} repo${ctx.raw !== 1 ? 's' : ''}`
          }
        }
      }
    }
  })
}

export function renderCommitChart(commitsByDay) {
  const ctx = document.getElementById('commit-chart').getContext('2d')
  if (commitChart) commitChart.destroy()

  const labels = Object.keys(commitsByDay).map(d =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  )

  commitChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Commits',
        data: Object.values(commitsByDay),
        backgroundColor: '#7F77DD',
        borderRadius: 4,
        borderSkipped: false,
        hoverBackgroundColor: '#534AB7',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.raw} commit${ctx.raw !== 1 ? 's' : ''}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            maxTicksLimit: 7,
            font: { size: 11, family: "'DM Sans', sans-serif" },
            color: labelColor(),
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            font: { size: 11, family: "'DM Sans', sans-serif" },
            color: labelColor(),
          },
          grid: { color: gridColor() }
        }
      }
    }
  })
}
