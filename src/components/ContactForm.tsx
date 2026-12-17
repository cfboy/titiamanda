import { useForm } from '@tanstack/react-form'
import { Send, CheckCircle, Plus, Loader2, MessageCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CONTACT_INFO, SERVICE_OPTIONS } from '@/data/config'
import { trackContactClick, trackEvent, trackLead } from '@/lib/analytics'
import { MESSAGE_MAX, createContactSchema } from '@/lib/contactSchema'
import { cn } from '@/lib/utils'

type FormState = 'idle' | 'submitting' | 'success' | 'error'

type ValidatedField =
  | 'name'
  | 'phone'
  | 'email'
  | 'children'
  | 'date'
  | 'area'
  | 'message'

// DOM order, so focus lands on the first invalid field the visitor sees.
const VALIDATED_FIELDS: ValidatedField[] = [
  'name',
  'email',
  'phone',
  'children',
  'date',
  'area',
  'message',
]

const FIELD_CLASS =
  'h-11 rounded-xl border border-gray-200 bg-gray-50 focus-visible:ring-0 aria-invalid:border-red-deep'

// Native date/time inputs collapse or center their value on iOS Safari
// without these.
const DATE_TIME_CLASS = 'block min-w-0 appearance-none text-left'

/** The field's error, linked to its input through `aria-describedby`. */
function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return (
    <p id={id} className="text-red-deep mt-1 text-sm">
      {error}
    </p>
  )
}

/**
 * Reusable contact form: used by the home section and the drawer. Field ids
 * take a suffix so they don't collide when both are mounted on the same page.
 */
export default function ContactForm({ idSuffix = '' }: { idSuffix?: string }) {
  const { t, i18n } = useTranslation()
  const [formState, setFormState] = useState<FormState>('idle')
  // Most visitors write to ask a question, so date/time/place stay folded away
  // until someone who already has a date asks for them.
  const [showSchedule, setShowSchedule] = useState(false)
  const fid = (name: string) => `${name}${idSuffix}`
  // Which of the two mounts this is, for analytics. The suffix already tells
  // them apart, so no second prop has to be threaded through.
  const place = idSuffix === '-drawer' ? 'drawer' : 'contact_section'

  const contactSchema = useMemo(
    () => createContactSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language]
  )

  const validateField = (value: string, fieldName: ValidatedField) => {
    const result = contactSchema.shape[fieldName].safeParse(value)
    if (!result.success) {
      return result.error.issues[0]?.message ?? t('contact.validation.invalid')
    }
    return undefined
  }

  const form = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      children: '',
      service: '',
      // `date` is ISO (yyyy-mm-dd) and the times are 24h HH:MM, as the native
      // inputs report them in every language — the Make.com scenario reads
      // them as-is.
      date: '',
      startTime: '',
      endTime: '',
      area: '',
      message: '',
    },
    // TanStack skips onSubmit entirely when a field validator fails, so moving
    // focus to the problem has to happen here.
    onSubmitInvalid: ({ formApi }) => {
      const firstInvalid = VALIDATED_FIELDS.find(
        name => (formApi.getFieldMeta(name)?.errors.length ?? 0) > 0
      )
      if (!firstInvalid) return
      const el = document.getElementById(fid(firstInvalid))
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.focus({ preventScroll: true })
    },
    onSubmit: async ({ value }) => {
      // Field validators already ran; this is the last guard before sending.
      if (!contactSchema.safeParse(value).success) return

      setFormState('submitting')
      try {
        const body = new URLSearchParams(value as Record<string, string>)
        const res = await fetch(CONTACT_INFO.webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        })
        if (!res.ok) throw new Error('Network error')
        setFormState('success')
        trackLead(value.service, place)
      } catch {
        setFormState('error')
        trackEvent('contact_form_error', { place })
      }
    },
  })

  const handleReset = () => {
    form.reset()
    setFormState('idle')
    setShowSchedule(false)
  }

  const errorId = (name: string) => fid(`${name}-error`)

  const fieldError = (field: {
    state: { meta: { isTouched: boolean; errors: unknown[] } }
  }) =>
    field.state.meta.isTouched && field.state.meta.errors.length > 0
      ? String(field.state.meta.errors[0])
      : undefined

  const errorProps = (field: {
    name: string
    state: { meta: { isTouched: boolean; errors: unknown[] } }
  }) =>
    fieldError(field)
      ? {
          'aria-invalid': true as const,
          'aria-describedby': errorId(field.name),
        }
      : {}

  return (
    <>
      {formState === 'success' ? (
        <div className="swap-in-scale flex flex-col items-center space-y-4 py-8 text-center">
          <div className="bg-green/10 flex h-16 w-16 items-center justify-center rounded-full">
            <CheckCircle size={32} className="text-green" />
          </div>
          <h3 className="text-xl font-bold text-black">
            {t('contact.form.success.title')}
          </h3>
          <p className="text-sm leading-relaxed text-black/70">
            {t('contact.form.success.body')}
          </p>
          <Button
            onClick={handleReset}
            className="bg-green-deep hover:bg-green-deep/90 mt-2 gap-2 rounded-full px-6 text-white"
          >
            <Plus size={15} />
            {t('contact.form.success.again')}
          </Button>
        </div>
      ) : (
        <form
          onSubmit={e => {
            e.preventDefault()
            form.handleSubmit()
          }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
        >
          {/* Full Name */}
          <form.Field
            name="name"
            validators={{
              onBlur: ({ value }) => validateField(value, 'name'),
              onSubmit: ({ value }) => validateField(value, 'name'),
            }}
          >
            {field => (
              <div className="md:col-span-2">
                <Label
                  htmlFor={fid('name')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.name')}
                </Label>
                <Input
                  id={fid('name')}
                  placeholder={t('contact.form.namePlaceholder')}
                  autoComplete="name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={e => field.handleChange(e.target.value)}
                  {...errorProps(field)}
                  className={cn(FIELD_CLASS, 'focus-visible:border-pink')}
                />
                <FieldError
                  id={errorId(field.name)}
                  error={fieldError(field)}
                />
              </div>
            )}
          </form.Field>

          {/* Email */}
          <form.Field
            name="email"
            validators={{
              onBlur: ({ value }) => validateField(value, 'email'),
              onSubmit: ({ value }) => validateField(value, 'email'),
            }}
          >
            {field => (
              <div className="md:col-span-1">
                <Label
                  htmlFor={fid('email')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.email')}
                </Label>
                <Input
                  id={fid('email')}
                  type="email"
                  autoComplete="email"
                  placeholder={t('contact.form.emailPlaceholder')}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={e => field.handleChange(e.target.value)}
                  {...errorProps(field)}
                  className={cn(FIELD_CLASS, 'focus-visible:border-pink')}
                />
                <FieldError
                  id={errorId(field.name)}
                  error={fieldError(field)}
                />
              </div>
            )}
          </form.Field>

          {/* Phone Number */}
          <form.Field
            name="phone"
            validators={{
              onBlur: ({ value }) => validateField(value, 'phone'),
              onSubmit: ({ value }) => validateField(value, 'phone'),
            }}
          >
            {field => (
              <div className="md:col-span-1">
                <Label
                  htmlFor={fid('phone')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.phone')}
                </Label>
                <Input
                  id={fid('phone')}
                  type="tel"
                  placeholder={t('contact.form.phonePlaceholder')}
                  autoComplete="tel"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={e => field.handleChange(e.target.value)}
                  {...errorProps(field)}
                  className={cn(FIELD_CLASS, 'focus-visible:border-blue')}
                />
                <FieldError
                  id={errorId(field.name)}
                  error={fieldError(field)}
                />
              </div>
            )}
          </form.Field>

          {/* Children Info */}
          <form.Field
            name="children"
            validators={{
              onBlur: ({ value }) => validateField(value, 'children'),
              onSubmit: ({ value }) => validateField(value, 'children'),
            }}
          >
            {field => (
              <div className="md:col-span-2">
                <Label
                  htmlFor={fid('children')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.children')}
                </Label>
                <Input
                  id={fid('children')}
                  placeholder={t('contact.form.childrenPlaceholder')}
                  autoComplete="off"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={e => field.handleChange(e.target.value)}
                  {...errorProps(field)}
                  className={cn(FIELD_CLASS, 'focus-visible:border-blue')}
                />
                <FieldError
                  id={errorId(field.name)}
                  error={fieldError(field)}
                />
              </div>
            )}
          </form.Field>

          {/* Service Select */}
          <form.Field name="service">
            {field => (
              <div className="md:col-span-2">
                <Label
                  htmlFor={fid('service')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.serviceType')}
                </Label>
                <Select
                  value={field.state.value}
                  onValueChange={field.handleChange}
                >
                  <SelectTrigger
                    id={fid('service')}
                    className="focus:border-orange h-11 rounded-xl border border-gray-200 bg-gray-50 focus:ring-0"
                  >
                    <SelectValue
                      placeholder={t('contact.form.servicePlaceholder')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {/* opt.value stays English — it's what the webhook receives */}
                    {SERVICE_OPTIONS.map(opt => (
                      <SelectItem key={opt.id} value={opt.value}>
                        {t(`contact.form.serviceOptions.${opt.id}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* When and where: optional, folded behind a link */}
          {showSchedule ? (
            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2 md:gap-5">
              <form.Field
                name="date"
                validators={{
                  onBlur: ({ value }) => validateField(value, 'date'),
                  onSubmit: ({ value }) => validateField(value, 'date'),
                }}
              >
                {field => (
                  <div className="md:col-span-1">
                    <Label
                      htmlFor={fid('date')}
                      className="text-gray-dark mb-1.5 block text-sm font-semibold"
                    >
                      {t('contact.form.date')}
                    </Label>
                    <Input
                      id={fid('date')}
                      type="date"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      {...errorProps(field)}
                      className={cn(
                        FIELD_CLASS,
                        DATE_TIME_CLASS,
                        'focus-visible:border-orange'
                      )}
                    />
                    <FieldError
                      id={errorId(field.name)}
                      error={fieldError(field)}
                    />
                  </div>
                )}
              </form.Field>

              <form.Field
                name="area"
                validators={{
                  onBlur: ({ value }) => validateField(value, 'area'),
                  onSubmit: ({ value }) => validateField(value, 'area'),
                }}
              >
                {field => (
                  <div className="md:col-span-1">
                    <Label
                      htmlFor={fid('area')}
                      className="text-gray-dark mb-1.5 block text-sm font-semibold"
                    >
                      {t('contact.form.area')}
                    </Label>
                    <Input
                      id={fid('area')}
                      placeholder={t('contact.form.areaPlaceholder')}
                      autoComplete="address-level2"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={e => field.handleChange(e.target.value)}
                      {...errorProps(field)}
                      className={cn(FIELD_CLASS, 'focus-visible:border-orange')}
                    />
                    <FieldError
                      id={errorId(field.name)}
                      error={fieldError(field)}
                    />
                  </div>
                )}
              </form.Field>

              {/* Times sit side by side even on phones: two short native pickers.
              No end-after-start rule, since overnight care ends the next day. */}
              <div className="grid grid-cols-2 gap-4 md:col-span-2 md:gap-5">
                {(['startTime', 'endTime'] as const).map(name => (
                  <form.Field key={name} name={name}>
                    {field => (
                      <div>
                        <Label
                          htmlFor={fid(name)}
                          className="text-gray-dark mb-1.5 block text-sm font-semibold"
                        >
                          {t(`contact.form.${name}`)}
                        </Label>
                        <Input
                          id={fid(name)}
                          type="time"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={e => field.handleChange(e.target.value)}
                          className={cn(
                            FIELD_CLASS,
                            DATE_TIME_CLASS,
                            'focus-visible:border-orange'
                          )}
                        />
                      </div>
                    )}
                  </form.Field>
                ))}
              </div>
            </div>
          ) : (
            <div className="md:col-span-2">
              <button
                type="button"
                // A one-way reveal rather than a toggle: the link goes away and
                // focus lands on the first new field.
                onClick={() => {
                  setShowSchedule(true)
                  requestAnimationFrame(() =>
                    document.getElementById(fid('date'))?.focus()
                  )
                }}
                className="text-blue-deep hover:text-blue-deep/80 -my-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <Plus size={15} aria-hidden />
                {t('contact.form.addSchedule')}
              </button>
            </div>
          )}

          {/* Message */}
          <form.Field
            name="message"
            validators={{
              onChange: ({ value }) => validateField(value, 'message'),
              onSubmit: ({ value }) => validateField(value, 'message'),
            }}
          >
            {field => (
              <div className="md:col-span-2">
                <Label
                  htmlFor={fid('message')}
                  className="text-gray-dark mb-1.5 block text-sm font-semibold"
                >
                  {t('contact.form.message')}
                </Label>
                <Textarea
                  id={fid('message')}
                  rows={4}
                  placeholder={t('contact.form.messagePlaceholder')}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={e => field.handleChange(e.target.value)}
                  aria-invalid={fieldError(field) ? true : undefined}
                  aria-describedby={cn(
                    fid('message-count'),
                    fieldError(field) && errorId(field.name)
                  )}
                  className="focus-visible:border-pink aria-invalid:border-red-deep resize-none rounded-xl border border-gray-200 bg-gray-50 focus-visible:ring-0"
                />
                <div className="mt-1 flex items-start justify-between gap-4">
                  <FieldError
                    id={errorId(field.name)}
                    error={fieldError(field)}
                  />
                  <p
                    id={fid('message-count')}
                    className={cn(
                      'ml-auto shrink-0 text-xs tabular-nums',
                      field.state.value.length > MESSAGE_MAX
                        ? 'text-red-deep font-semibold'
                        : 'text-gray-text'
                    )}
                  >
                    {field.state.value.length}/{MESSAGE_MAX}
                  </p>
                </div>
              </div>
            )}
          </form.Field>

          {/* Error state */}
          {formState === 'error' && (
            <div className="bg-red/10 border-red/20 rounded-xl border p-3 md:col-span-2">
              <p className="text-red-deep text-sm" role="alert">
                {t('contact.form.error')}
              </p>
              <a
                href={CONTACT_INFO.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick('whatsapp', 'form_error')}
                className="text-green-deep mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-2"
              >
                <MessageCircle size={15} />
                {t('contact.form.errorWhatsapp')}
              </a>
            </div>
          )}

          {/* Submit */}
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:col-span-2">
            <p className="text-gray-text text-xs">
              {t('contact.form.requiredNote')}
            </p>
            <Button
              type="submit"
              disabled={formState === 'submitting'}
              className="bg-blue-deep hover:bg-blue-deep/90 h-auto w-full gap-2 rounded-full px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:w-auto"
            >
              {formState === 'submitting' ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  {t('contact.form.submitting')}
                </>
              ) : (
                <>
                  {t('contact.form.submit')}
                  <Send size={15} />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
