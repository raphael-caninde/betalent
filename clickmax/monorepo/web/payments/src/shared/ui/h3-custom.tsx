import { LabelStyleFormatter } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'

export const H3Custom = ({ children }: { children: React.ReactNode }) => {
  const { configs } = useConfigs()

  const labelStyles = LabelStyleFormatter({ configs })

  return (
    <h3
      className="font-inter font-normal text-[#09090B] text-base leading-[21px]"
      style={labelStyles}
    >
      {children}
    </h3>
  )
}
