import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { CONTACT_EMAIL } from '../lib/contact'

type Props = {
  subject: string
  submitLabel: string
  note: ReactNode
  doneText: string
  resetLabel: string
  children: ReactNode
}

/**
 * Opens the visitor's email app with the form filled in, then shows a
 * confirmation. Replace handleSubmit with a real form endpoint
 * (Formspree, Supabase, your own API…) when you want messages stored too.
 */
export function MailtoForm({ subject, submitLabel, note, doneText, resetLabel, children }: Props) {
  const [sent, setSent] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const resetRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (sent) resetRef.current?.focus()
  }, [sent])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const lines: string[] = []
    new FormData(form).forEach((value, key) => {
      if (String(value).trim()) lines.push(`${key}: ${String(value)}`)
    })
    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(lines.join('\n'))}`
    setSent(true)
  }

  function handleReset() {
    formRef.current?.reset()
    setSent(false)
  }

  return (
    <>
      <form ref={formRef} className="form" onSubmit={handleSubmit} hidden={sent}>
        {children}
        <div className="foot">
          <button className="tile-btn accent small" type="submit">
            {submitLabel}
          </button>
          <small>{note}</small>
        </div>
      </form>
      {sent && (
        <div className="sent" role="status">
          <span className="mono">Almost there</span>
          <p>{doneText}</p>
          <button ref={resetRef} className="tile-btn small" type="button" onClick={handleReset}>
            {resetLabel}
          </button>
        </div>
      )}
    </>
  )
}
