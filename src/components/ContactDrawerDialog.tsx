import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import ContactForm from '@/components/ContactForm'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/**
 * The contact form as a modal: a bottom sheet on phones, where it sits in
 * thumb reach and can be dragged away, and a centered dialog from `md` up,
 * where a sheet rising from the bottom of a wide screen reads as a mobile
 * leftover.
 *
 * It lives in its own module so `vaul`, the dialog and this second form
 * instance load as a separate chunk. Nothing here is ever prerendered — the
 * modal is closed on first paint — so keeping it out of the entry chunk costs
 * no HTML, and the media query is read on the client only.
 *
 * ContactDrawer.tsx owns the open state and imports this lazily.
 */
export default function ContactDrawerDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  // Suffixed ids so this instance doesn't clash with the home section's
  const form = <ContactForm idSuffix="-drawer" />

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent closeLabel={t('a11y.close')}>
          <div className="flex flex-col overflow-y-auto px-8 pt-8 pb-8">
            <div className="mb-6 grid gap-1.5 pr-12">
              <DialogTitle className="text-2xl font-extrabold text-black">
                {t('contact.heading')}
              </DialogTitle>
              <DialogDescription className="text-gray-dark leading-relaxed">
                {t('contact.intro')}
              </DialogDescription>
            </div>
            {form}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh]">
        <div className="mx-auto flex w-full max-w-2xl flex-col overflow-y-auto px-4 pb-8">
          <DrawerHeader className="relative px-0 pr-12 text-left">
            <DrawerClose
              className="hover:bg-pink/10 focus-visible:ring-pink absolute top-2 right-0 grid size-11 place-items-center rounded-full text-black/60 transition-colors hover:text-black focus-visible:ring-2 focus-visible:outline-none"
              aria-label={t('a11y.close')}
            >
              <X className="size-5" aria-hidden />
            </DrawerClose>
            <DrawerTitle className="text-2xl font-extrabold text-black">
              {t('contact.heading')}
            </DrawerTitle>
            <DrawerDescription className="text-gray-dark leading-relaxed">
              {t('contact.intro')}
            </DrawerDescription>
          </DrawerHeader>
          {form}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
