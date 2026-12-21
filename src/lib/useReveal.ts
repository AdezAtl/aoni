import { useEffect } from 'react'
import { startReveal } from './reveal'

/** Call once in a page's root component. */
export function useReveal() {
  useEffect(() => startReveal(), [])
}
