import { useTranslation } from 'react-i18next'

import type { Feature } from '@/data/config'

import { ICONS } from '@/lib/icons'
import { cn } from '@/lib/utils'

interface ActivityCardProps {
  feature: Feature
  /** A short horizontal row for phones, where all eight stack in one column. */
  compact?: boolean
}

// Deep variants: white body text on these fills must hold 4.5:1
const CARD_BG: Record<string, string> = {
  blue: 'bg-blue-deep',
  green: 'bg-green-deep',
  dark: 'bg-[#1a1a1a]',
  orange: 'bg-orange-deep',
  pink: 'bg-pink-deep',
}

export default function ActivityCard({
  feature,
  compact = false,
}: ActivityCardProps) {
  const { t } = useTranslation()
  const IconComponent = ICONS[feature.icon]

  if (compact) {
    return (
      <div
        className={cn(
          'flex h-full gap-4 rounded-2xl p-5',
          CARD_BG[feature.color]
        )}
      >
        {IconComponent && (
          <IconComponent
            size={28}
            className="mt-0.5 shrink-0 text-white opacity-90"
            strokeWidth={1.5}
            aria-hidden
          />
        )}
        <div>
          <h3 className="font-secondary mb-1 text-lg leading-snug font-bold text-white">
            {t(`activities.items.${feature.id}.title`)}
          </h3>
          <p className="text-sm leading-relaxed text-white">
            {t(`activities.items.${feature.id}.description`)}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex h-full min-h-75 flex-col rounded-3xl p-7',
        CARD_BG[feature.color]
      )}
    >
      {/* Icon */}
      <div className="mb-5 self-end">
        {IconComponent && (
          <IconComponent
            size={40}
            className="text-white opacity-90"
            strokeWidth={1.5}
          />
        )}
      </div>

      {/* Title */}
      <h3 className="font-secondary mb-4 max-w-[8em] leading-snug font-bold text-balance text-white">
        {t(`activities.items.${feature.id}.title`)}
      </h3>

      {/* Description */}
      <p className="mt-auto text-sm leading-relaxed text-white">
        {t(`activities.items.${feature.id}.description`)}
      </p>
    </div>
  )
}
