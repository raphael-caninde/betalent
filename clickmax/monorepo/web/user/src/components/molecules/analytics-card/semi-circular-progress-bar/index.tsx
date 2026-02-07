import { buildStyles, CircularProgressbar } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

const GradientSVG = ({ idCSS, rotation }: { idCSS: string; rotation: number }) => {
  const gradientTransform = `rotate(${rotation})`

  return (
    <svg style={{ height: 0, width: 0, position: 'absolute' }}>
      <defs>
        <linearGradient id={idCSS} gradientTransform={gradientTransform}>
          <stop offset="0%" stopColor="#84DDDB" />
          <stop offset="50%" stopColor="#89E1AF" />
          <stop offset="100%" stopColor="#B5ED7A" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const PatternSVG = ({ idCSS }: { idCSS: string }) => {
  return (
    <svg style={{ height: 0, width: 0, position: 'absolute' }}>
      <defs>
        <pattern
          id={idCSS}
          width="3.5"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <rect width="4.5" height="4.5" fill="transparent" />
          <rect width="1.5" height="4.5" fill="#00000014" />
        </pattern>
      </defs>
    </svg>
  )
}

interface SemiCircularProgressProps {
  value: number
  pathColor?: string
}

export default function SemiCircularProgress({ value }: SemiCircularProgressProps) {
  const gradientId = 'semi-circle-gradient'
  const patternId = 'trail-pattern'

  return (
    <div className="relative flex items-center justify-center">
      <GradientSVG idCSS={gradientId} rotation={90} />
      <PatternSVG idCSS={patternId} />

      <div className="w-[155px]">
        <CircularProgressbar
          strokeWidth={6}
          value={value}
          className="font-semibold"
          styles={buildStyles({
            rotation: 0.75,
            strokeLinecap: 'round',
            trailColor: `url(#${patternId})`,
            pathColor: `url(#${gradientId})`,
            textColor: '#101828',
            pathTransitionDuration: 0.5,
          })}
          circleRatio={0.5}
        />
      </div>
      <p className="absolute mb-[25px] ml-[10px] font-bold text-2xl">{value}%</p>
    </div>
  )
}
