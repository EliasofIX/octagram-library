import { useReducedMotion } from '../../hooks/useReducedMotion'

type Props = {
  spinning: boolean
  onSpinEnd: () => void
}

/** Eight-pointed star from two overlapping squares (Star of Lakshmi). */
export function Octagram({ spinning, onSpinEnd }: Props) {
  const reduceMotion = useReducedMotion()

  return (
    <svg
      className={`octagram${spinning && !reduceMotion ? ' octagram--spin' : ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      onAnimationEnd={onSpinEnd}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      >
        <rect x="5.5" y="5.5" width="13" height="13" />
        <rect
          x="5.5"
          y="5.5"
          width="13"
          height="13"
          transform="rotate(45 12 12)"
        />
      </g>
    </svg>
  )
}
