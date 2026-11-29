import { useCallback, useState } from 'react'
import { sendWaitlistEmail } from '../model/services/emailService'
import {
  isEmailRegistered,
  normalizeEmail,
  saveWaitlistEntry,
} from '../model/services/waitlistStorage'
import { waitlistEditions, waitlistErrors } from '../data/content'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const INITIAL_VALUES = { name: '', email: '', edition: '', consent: false }

function validate(values) {
  const errors = {}
  const email = values.email.trim()

  if (values.name.trim().length < 3) errors.name = waitlistErrors.name

  if (!email) errors.email = waitlistErrors.emailEmpty
  else if (!EMAIL_REGEX.test(email)) errors.email = waitlistErrors.emailInvalid

  if (!waitlistEditions.some((ed) => ed.value === values.edition)) {
    errors.edition = waitlistErrors.edition
  }

  if (!values.consent) errors.consent = waitlistErrors.consent

  return errors
}

// VIEWMODEL — Reserva Prioritária: validação por campo, bloqueio de duplicidade e envio.
export function useWaitlistViewModel() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [status, setStatus] = useState('idle')
  const [entry, setEntry] = useState(null)

  const isLoading = status === 'loading'
  const isSuccess = status === 'success'
  const isError = status === 'error'

  const onFieldChange = useCallback((e) => {
    const { name, type, value, checked } = e.target
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    // limpa apenas o erro do campo alterado
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
    setSubmitError('')
  }, [])

  const onSubmit = useCallback(
    async (e) => {
      e.preventDefault()
      if (isLoading) return

      const errors = validate(values)
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors)
        setStatus('error')
        return
      }

      const name = values.name.trim()
      const email = normalizeEmail(values.email)

      // bloqueio de duplicidade ANTES de chamar o serviço de e-mail
      if (isEmailRegistered(email)) {
        setFieldErrors({ email: waitlistErrors.emailDuplicate })
        setStatus('error')
        return
      }

      setFieldErrors({})
      setSubmitError('')
      setStatus('loading')

      try {
        // o serviço atual aceita apenas { email }
        await sendWaitlistEmail({ email })
        const edition =
          waitlistEditions.find((ed) => ed.value === values.edition)?.label ?? values.edition
        setEntry(saveWaitlistEntry({ name, email, edition }))
        setStatus('success')
      } catch (err) {
        const message =
          typeof err === 'string'
            ? err
            : err?.text || err?.message || waitlistErrors.submitFallback
        setSubmitError(message)
        setStatus('error')
      }
    },
    [values, isLoading],
  )

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES)
    setFieldErrors({})
    setSubmitError('')
    setEntry(null)
    setStatus('idle')
  }, [])

  return {
    values,
    fieldErrors,
    submitError,
    entry,
    status,
    isLoading,
    isSuccess,
    isError,
    onFieldChange,
    onSubmit,
    reset,
  }
}
