import { useTranslation } from 'react-i18next'

import ActivityCard from '@/components/cards/ActivityCard'
import { FEATURES } from '@/data/config'

export default function ActivitiesSection() {
  const { t } = useTranslation()

  return (
    <section
      id="features"
      className="bg-light-blue relative overflow-clip py-20"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4">
        {/* Section Header */}
        <div className="reveal-up mb-14">
          <p className="font-secondary mb-3 font-bold tracking-[0.2em] text-black/70">
            {t('activities.label')}
          </p>
          <h2 className="mb-4 max-w-lg text-3xl leading-tight font-extrabold text-black md:text-4xl">
            {t('activities.heading')}
          </h2>
        </div>

        {/* Desktop: all 8 activities at once. `delay` staggers the cards by
            shifting where each one starts in the scroll range — the
            scroll-driven equivalent of animation-delay. */}
        <div className="hidden gap-4 lg:grid lg:grid-cols-4">
          {FEATURES.map(feature => (
            <div
              key={feature.id}
              className="reveal-up h-full"
              style={
                {
                  '--reveal-start': `${feature.delay * 20}%`,
                } as React.CSSProperties
              }
            >
              <ActivityCard feature={feature} />
            </div>
          ))}
        </div>

        {/* Phones and tablets: the same eight as a stacked list rather than a
            carousel, so nothing (least of all safety) sits behind swipes */}
        <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
          {FEATURES.map(feature => (
            <li key={feature.id}>
              <ActivityCard feature={feature} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
