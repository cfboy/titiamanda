import { GraduationCap } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { IMAGES } from '@/lib/images'
import { cn } from '@/lib/utils'

/** Amanda's three degrees, from `about.credentials`. */
export function Credentials({
  className,
  compact = false,
}: {
  className?: string
  /** Plain lines for tight spaces; chips otherwise. */
  compact?: boolean
}) {
  const { t } = useTranslation()
  const items = t('about.credentials', { returnObjects: true }) as string[]

  return (
    <ul
      aria-label={t('about.credentialsLabel')}
      className={cn(
        compact ? 'space-y-1.5' : 'flex flex-wrap gap-2',
        className
      )}
    >
      {items.map(item => (
        <li
          key={item}
          className={cn(
            'text-gray-dark flex items-start gap-2 text-sm font-medium',
            !compact && 'bg-light-blue/25 items-center rounded-full px-3.5 py-2'
          )}
        >
          <GraduationCap
            size={16}
            className={cn('text-blue-deep shrink-0', compact && 'mt-0.5')}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Amanda's portrait cropped to a circle (the source has a cream backdrop
 *  and rounded corners, which the crop hides). Decorative: it always sits
 *  next to her name. */
export function AmandaAvatar({
  size,
  sizes,
  eager = false,
  className,
}: {
  /** Tailwind size class, e.g. `size-14`. */
  size: string
  /** Rendered width for the srcset pick, e.g. `56px`. */
  sizes: string
  /** Above the fold (the hero): don't wait on lazy loading. */
  eager?: boolean
  className?: string
}) {
  return (
    <img
      {...IMAGES['titiamanda-avatar']}
      sizes={sizes}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn(
        'shrink-0 rounded-full object-cover object-top ring-4 ring-white',
        size,
        className
      )}
    />
  )
}
