import { LabelStyleFormatter } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'

export const SubtitleCustom = ({ children }: { children: React.ReactNode }) => {
  const { configs } = useConfigs()

  const labelStyles = LabelStyleFormatter({ configs })

  return (
    <h2
      className="font-inter font-normal text-[#09090B] text-xl leading-[21px]"
      style={labelStyles}
    >
      {children}
    </h2>
  )
}
