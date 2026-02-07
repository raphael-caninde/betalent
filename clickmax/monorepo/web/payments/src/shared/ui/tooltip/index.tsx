import * as TooltipRadix from '@radix-ui/react-tooltip'

type TooltipProps = {
  open?: boolean
  text: string
  children: React.ReactNode
}

export const Tooltip = ({ open, text, children }: TooltipProps) => (
  <TooltipRadix.Provider>
    <TooltipRadix.Root disableHoverableContent open={open}>
      <TooltipRadix.Trigger asChild>{children}</TooltipRadix.Trigger>
      <TooltipRadix.Portal>
        <TooltipRadix.Content className="rounded bg-gray-900 px-3 py-2">
          <p className="font-bold font-manrope text-white text-xs leading-4">{text}</p>
          <TooltipRadix.Arrow className="fill-gray-900" />
        </TooltipRadix.Content>
      </TooltipRadix.Portal>
    </TooltipRadix.Root>
  </TooltipRadix.Provider>
)
