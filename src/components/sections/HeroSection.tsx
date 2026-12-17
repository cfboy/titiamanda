import { Trans, useTranslation } from 'react-i18next'

import { AmandaAvatar } from '@/components/Credentials'
import { useContactDrawer } from '@/hooks/useContactDrawer'
import { trackEvent } from '@/lib/analytics'
import { IMAGES } from '@/lib/images'

// Staggered entry, driven by CSS (see .enter-* in index.css) so the hero paints
// straight out of the prerendered HTML instead of waiting for hydration.
const HERO_DELAY = {
  image: '75ms',
  heading: '150ms',
  body: '225ms',
} as const

function HeroImage({ className }: { className: string }) {
  const { t } = useTranslation()
  return (
    <img
      {...IMAGES['hero-picture']}
      sizes="(min-width: 1024px) 500px, 288px"
      alt={t('hero.imageAlt')}
      // The LCP candidate: fetch it ahead of everything else, never lazily.
      fetchPriority="high"
      decoding="async"
      className={className}
    />
  )
}

function HeroSubtitle({ className }: { className: string }) {
  return (
    <p className={className}>
      <Trans
        i18nKey="hero.subtitle"
        components={{
          comfort: <strong className="text-orange-deep font-semibold" />,
          safety: <strong className="text-blue-deep font-semibold" />,
          joy: <strong className="text-green-deep font-semibold" />,
        }}
      />
    </p>
  )
}

function HeroCta() {
  const { t } = useTranslation()
  const contactDrawer = useContactDrawer()
  return (
    // Real anchor to the form as a no-JavaScript fallback; with JS it opens the drawer.
    <a
      href="#contact"
      onClick={e => {
        e.preventDefault()
        trackEvent('contact_drawer_open', { place: 'hero' })
        contactDrawer.open()
      }}
      className="bg-blue-deep hover:bg-blue-deep/90 inline-flex items-center gap-2 rounded-full px-9 py-4 text-base font-semibold text-white shadow-lg transition-[colors,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transform-none"
    >
      {t('hero.cta')}
    </a>
  )
}

export default function HeroSection() {
  const { t } = useTranslation()

  return (
    <section
      id="top"
      className="bg-cream relative flex items-center overflow-clip px-4 pt-24 pb-8 md:pt-40 md:pb-12"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {/* One H1 for the whole page, in one grid rather than a mobile copy and
            a desktop copy. Three items stacked on mobile (heading, image, then
            body) become two columns on desktop, with the image spanning both
            rows on the right — same composition as before, single markup. */}
        <div className="grid min-h-[80vh] grid-cols-1 content-center items-center gap-6 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-6">
          <h1
            style={{ animationDelay: HERO_DELAY.heading }}
            className="enter-fade-down text-center text-3xl leading-tight font-extrabold text-balance whitespace-pre-line text-black lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left lg:text-6xl"
          >
            {t('hero.title')}
          </h1>

          <div
            className="enter-fade-scale flex items-center justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
            style={{ animationDelay: HERO_DELAY.image }}
          >
            <div className="relative">
              <HeroImage className="h-auto w-72 object-contain drop-shadow-2xl lg:w-125" />
              {/* Who the visitor would be trusting, before they scroll */}
              <div className="absolute -bottom-3 left-0 flex items-center gap-3 rounded-full bg-white py-1.5 pr-5 pl-1.5 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.25)] lg:bottom-6 lg:-left-6">
                <AmandaAvatar
                  size="size-12 lg:size-14"
                  sizes="56px"
                  eager
                  className="ring-2"
                />
                <div className="text-left leading-tight">
                  <p className="font-secondary text-lg font-bold text-black lg:text-xl">
                    {t('hero.badgeName')}
                  </p>
                  <p className="text-gray-dark text-xs lg:text-sm">
                    {t('hero.badgeDetail')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="enter-fade-up space-y-4 text-center lg:col-start-1 lg:row-start-2 lg:space-y-6 lg:text-left"
            style={{ animationDelay: HERO_DELAY.body }}
          >
            <HeroSubtitle className="mx-auto max-w-md text-lg leading-relaxed text-black/70 lg:mx-0 lg:text-xl" />
            <HeroCta />
          </div>
        </div>
      </div>
    </section>
  )
}
