'use client'

import { buildStyles, CircularProgressbar } from 'react-circular-progressbar'

export default function SemiCircularProgress ({ value, pathColor }) {
  return (
    <div className="flex justify-center items-center relative">
      <div className="w-[155px]">
        <CircularProgressbar
          strokeWidth={10}
          value={value}
          className="font-semibold"
          styles={buildStyles({
            rotation: 0.75,
            strokeLinecap: 'round',
            trailColor: '#EAECF0',
            pathColor,
            textColor: '#101828',
            pathTransitionDuration: 0.5
          })}
          circleRatio={0.5}
        />
      </div>
      <p className="absolute text-2xl font-bold ml-[10px] mb-[25px]">
        {value}%
      </p>
    </div>
  )
}
