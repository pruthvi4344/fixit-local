import plumbing from '../assets/icons/plumbing.webp'
import electrical from '../assets/icons/electrical.webp'
import cleaning from '../assets/icons/cleaning.webp'
import painting from '../assets/icons/painting.webp'
import carpentry from '../assets/icons/carpentry.webp'
import appliance from '../assets/icons/appliance.webp'
import hvac from '../assets/icons/hvac.webp'
import landscaping from '../assets/icons/landscaping.webp'
import handyman from '../assets/icons/handyman.webp'
import moving from '../assets/icons/moving.webp'
import pest from '../assets/icons/pest.webp'

// The keys match the "icon" field of each category in the database.
const icons = {
  plumbing: plumbing,
  electrical: electrical,
  cleaning: cleaning,
  painting: painting,
  carpentry: carpentry,
  appliance: appliance,
  hvac: hvac,
  landscaping: landscaping,
  handyman: handyman,
  moving: moving,
  pest: pest,
}

// Works with an icon name ("appliance") or a category name ("Appliance Repair"):
// we lower-case it and keep the first word. Unknown ones get the handyman icon.
export function categoryIcon(name) {
  const key = (name || '').toLowerCase().split(' ')[0]
  return icons[key] ?? handyman
}

// Turns minutes into text: 45 -> "45 min", 60 -> "1 hr", 90 -> "1 hr 30 min".
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins} min`
  if (mins === 0) return `${hours} hr`
  return `${hours} hr ${mins} min`
}

// Django sends prices as text like "85.00". This shows $85, $89.50 or $1,400.
export function formatPrice(price) {
  const amount = Number(price)
  const cents = Number.isInteger(amount) ? 0 : 2
  return `$${amount.toLocaleString('en-CA', { minimumFractionDigits: cents, maximumFractionDigits: 2 })}`
}
