import { useEffect, useState } from 'react'

// Is the element on screen? Animations stop when it is not.
export function useInView(ref) {
  const [inView, setInView] = useState(true)
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return undefined
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return inView
}
