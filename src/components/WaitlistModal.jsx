import { useEffect, useRef } from 'react'
import Button from './Button'
import { modalContent, waitlistEditions } from '../data/content'
import { useWaitlistViewModel } from '../viewmodel/useWaitlistViewModel'
import styles from './WaitlistModal.module.css'

// Props de acessibilidade de um campo: aria-invalid e vínculo com a mensagem de erro.
function fieldA11y(id, error) {
  return {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={`${id}-error`} className={styles.error} role="alert">
      {message}
    </p>
  )
}

export default function WaitlistModal({ isOpen, onClose, dialogRef }) {
  const {
    values,
    fieldErrors,
    submitError,
    entry,
    isSuccess,
    isLoading,
    onFieldChange,
    onSubmit,
    reset,
  } = useWaitlistViewModel()
  const closeSuccessBtnRef = useRef(null)

  // limpa campos e erros sempre que o modal é fechado
  useEffect(() => {
    if (!isOpen) reset()
  }, [isOpen, reset])

  // move o foco para o botão de fechar quando entra no estado de sucesso
  useEffect(() => {
    if (isOpen && isSuccess && closeSuccessBtnRef.current) {
      closeSuccessBtnRef.current.focus()
    }
  }, [isOpen, isSuccess])

  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="waitlist-title"
        aria-describedby="waitlist-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label={modalContent.closeLabel}
        >
          ×
        </button>

        {isSuccess && entry ? (
          <div className={styles.success} role="status" aria-live="polite">
            <h2 id="waitlist-title">{modalContent.successTitle}</h2>
            <p id="waitlist-desc">{modalContent.successText}</p>
            <p className={styles.position}>
              {modalContent.successPositionLabel}: <strong>#{entry.position}</strong>
            </p>
            <dl className={styles.summary}>
              <div>
                <dt>{modalContent.successNameLabel}</dt>
                <dd>{entry.name}</dd>
              </div>
              <div>
                <dt>{modalContent.successEmailLabel}</dt>
                <dd>{entry.email}</dd>
              </div>
              <div>
                <dt>{modalContent.successEditionLabel}</dt>
                <dd>{entry.edition}</dd>
              </div>
            </dl>
            <Button ref={closeSuccessBtnRef} full onClick={onClose}>
              {modalContent.closeLabel}
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <h2 id="waitlist-title">{modalContent.title}</h2>
            <p id="waitlist-desc" className={styles.text}>
              {modalContent.subtitle}
            </p>

            <div className={styles.field}>
              <label htmlFor="waitlist-name" className={styles.label}>
                {modalContent.nameLabel}
              </label>
              <input
                id="waitlist-name"
                type="text"
                name="name"
                autoComplete="name"
                className={styles.input}
                placeholder={modalContent.namePlaceholder}
                value={values.name}
                onChange={onFieldChange}
                disabled={isLoading}
                autoFocus
                {...fieldA11y('waitlist-name', fieldErrors.name)}
              />
              <FieldError id="waitlist-name" message={fieldErrors.name} />
            </div>

            <div className={styles.field}>
              <label htmlFor="waitlist-email" className={styles.label}>
                {modalContent.emailLabel}
              </label>
              <input
                id="waitlist-email"
                type="email"
                name="email"
                autoComplete="email"
                className={styles.input}
                placeholder={modalContent.emailPlaceholder}
                value={values.email}
                onChange={onFieldChange}
                disabled={isLoading}
                {...fieldA11y('waitlist-email', fieldErrors.email)}
              />
              <FieldError id="waitlist-email" message={fieldErrors.email} />
            </div>

            <div className={styles.field}>
              <label htmlFor="waitlist-edition" className={styles.label}>
                {modalContent.editionLabel}
              </label>
              <select
                id="waitlist-edition"
                name="edition"
                className={`${styles.input} ${styles.select}`}
                value={values.edition}
                onChange={onFieldChange}
                disabled={isLoading}
                {...fieldA11y('waitlist-edition', fieldErrors.edition)}
              >
                <option value="">{modalContent.editionPlaceholder}</option>
                {waitlistEditions.map((ed) => (
                  <option key={ed.value} value={ed.value}>
                    {ed.label}
                  </option>
                ))}
              </select>
              <FieldError id="waitlist-edition" message={fieldErrors.edition} />
            </div>

            <div className={styles.field}>
              <div className={styles.checkboxRow}>
                <input
                  id="waitlist-consent"
                  type="checkbox"
                  name="consent"
                  className={styles.checkbox}
                  checked={values.consent}
                  onChange={onFieldChange}
                  disabled={isLoading}
                  {...fieldA11y('waitlist-consent', fieldErrors.consent)}
                />
                <label htmlFor="waitlist-consent" className={styles.checkboxLabel}>
                  {modalContent.consentLabel}
                </label>
              </div>
              <FieldError id="waitlist-consent" message={fieldErrors.consent} />
            </div>

            {submitError && (
              <p className={`${styles.error} ${styles.submitError}`} role="alert">
                {submitError}
              </p>
            )}

            <Button type="submit" full disabled={isLoading}>
              {isLoading ? 'Enviando...' : modalContent.submitLabel}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
