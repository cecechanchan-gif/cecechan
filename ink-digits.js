function inkNumber(value) {
 const number = String(value)
 return '<b class="ink-number" data-ink-value="' + number + '" style="--places:' + number.length + '">' +
  '<span class="ink-value">' + number + '</span><span class="ink-reel" aria-hidden="true">0</span></b>'
}

const heroDoodles = '<svg class="hero-doodles" viewBox="0 0 78 50" aria-hidden="true" focusable="false">' +
 '<path fill="#63a961" d="M22 26q-1 11 -8 19l2 2q8 -8 9 -20z M19 41q7 -11 15 -8q-5 8 -15 8z"/>' +
 '<path fill="#fb826f" d="M23 17Q6 8 19 4q7 -2 7 9Q32 1 38 9q4 5 -6 10q13 0 8 8q-3 6 -13 -1q3 13 -5 10q-6 -1 -4 -12q-12 6 -14 -1q-3 -8 19 -6z"/>' +
 '<path fill="#ffe179" d="M23 17q9 -2 7 5q-2 5 -8 4q-5 -5 1 -9z"/>' +
 '<path fill="#c79771" d="M50 22q-8 -5 -4 -11q3 -5 9 2q6 -2 12 1q7 -5 10 0q3 5 -3 10q4 15 -12 16q-17 -1 -12 -18z"/>' +
 '<path fill="#f7ddbd" d="M55 31q5 -8 13 -4q7 7 -3 9q-8 2 -10 -5z"/>' +
 '<path fill="#36231d" d="M54 24q-2 -4 2 -4q3 2 1 4z M67 23q-1 -4 2 -4q3 2 1 4z M60 29q0 -3 4 -2q4 2 -1 4z"/>' +
 '</svg>'

let stopInkNumbers

function mountInkNumbers() {
 stopInkNumbers?.()
 stopInkNumbers = undefined
 const target = page.querySelector('[data-ink-value]')
 const end = Number(target?.dataset.inkValue)
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 if (!end || reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return

 const reel = target.querySelector('.ink-reel')
 // Limit travel distance so larger counts move at the same gentle pace.
 const rows = document.createDocumentFragment()
 const intervals = Math.min(end, 6)
 for (let index = 0; index <= intervals; index++) {
  const row = document.createElement('span')
  row.textContent = String(Math.round(end * index / intervals))
  rows.appendChild(row)
 }
 reel.replaceChildren(rows)
 target.classList.add('ink-rolling')

 let movement
 const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  observer.disconnect()
  const distance = 100 * intervals / (intervals + 1)
  movement = reel.animate([
   {transform:'translateY(0)'},
   {transform:'translateY(-' + distance + '%)'}
  ], {
   delay:180,
   duration:1900,
   easing:'cubic-bezier(.42,.12,.58,1)',
   fill:'both'
  })
  movement.onfinish = stop
 }, {root:page, threshold:.45})
 observer.observe(target)

 function stop() {
  observer.disconnect()
  target.classList.remove('ink-rolling')
  movement?.cancel()
  reduced.removeEventListener('change', stop)
  stopInkNumbers = undefined
 }
 stopInkNumbers = stop
 reduced.addEventListener('change', stop)
}
