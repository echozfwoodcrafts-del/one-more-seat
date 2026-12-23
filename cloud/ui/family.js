import { reactive } from 'vue'
import { icons, pixels } from './lights.mjs'
const defaults = ['星星', '我', '雪团']
let stored
try { stored = JSON.parse(localStorage.getItem('cinema-seats')) } catch {}
export const seats = reactive(defaults.map((name,i) => {
  const item = stored?.[i]
  return { name: typeof item?.name === 'string' && item.name.trim() ? item.name.slice(0,10) : name,
    avatar: Number.isInteger(item?.avatar) && icons[item.avatar] ? item.avatar : i }
}))
export function saveSeats() {
  seats.forEach((seat,i) => seat.name = seat.name.trim() || defaults[i])
  try {localStorage.setItem('cinema-seats',JSON.stringify(seats))} catch {}
}
export const member = who => who === 'viewer' ? 1 : who === 'guest' ? 2 : 0
export const label = who => seats[member(who)].name
export function familyURL(three) {
  const row = (three?[0,1,2]:[0,1]).map((i,n)=>{
    const x=(three?30:70)+n*80
    return `<g transform="translate(${x} 29)"><rect width="60" height="66" rx="12" fill="white" stroke="black" stroke-width="3"/><g transform="translate(7 10) scale(5)">${pixels(icons[seats[i].avatar])}</g><path d="M2 0Q12-30 47-13L59 0Z" fill="#b92a43"/><circle cx="49" cy="-13" r="6" fill="white" stroke="black"/></g>`
  }).join('')
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 155" width="1120" height="620" shape-rendering="crispEdges"><rect x="16" y="58" width="248" height="75" rx="25"/>${row}<path d="M15 146V93H265V146H248V134H32V146Z"/><path stroke="white" stroke-width="3" stroke-dasharray="7 5" d="M30 112H250"/></svg>`)
}
