import { useEffect, useState } from 'react'

const QUERY = '(pointer: coarse)'

function readIsTouchInput(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.(QUERY).matches === true
}

/** True when the primary input needs touch-oriented pan and pinch behavior. */
export function useIsTouchInput(): boolean {
  const [isTouchInput, setIsTouchInput] = useState(readIsTouchInput)

  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const update = () => setIsTouchInput(query.matches)
    query.addEventListener('change', update)
    update()
    return () => query.removeEventListener('change', update)
  }, [])

  return isTouchInput
}
