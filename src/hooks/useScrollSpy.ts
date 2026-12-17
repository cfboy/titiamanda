import { useState, useEffect } from 'react'

// Page order. `service-area` has no nav link: while it's on screen nothing is
// highlighted, instead of About staying lit over a section that isn't About.
const SECTIONS = [
  'top',
  'services',
  'features',
  'about',
  'service-area',
  'contact',
]

/** A section is current once its top passes this share of the viewport. */
const ACTIVATION_LINE = 0.4

export function useScrollSpy() {
  const [activeSection, setActiveSection] = useState('top')

  useEffect(() => {
    const update = () => {
      // Contact is the last section and too short to scroll its top up to the
      // activation line, so the bottom of the page counts as Contact.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      if (atBottom) {
        setActiveSection(SECTIONS[SECTIONS.length - 1])
        return
      }

      const line = window.innerHeight * ACTIVATION_LINE
      let current = SECTIONS[0]
      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActiveSection(current)
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return activeSection
}
