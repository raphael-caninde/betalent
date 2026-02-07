import * as Popover from '@radix-ui/react-popover'
import { useState } from 'react'
import { HexAlphaColorPicker, HexColorInput } from 'react-colorful'
import { cn } from '@/shared/lib/classnames'
import { getColorAlpha, setColorAlpha, toHex8 } from '@/shared/lib/color-helpers'
import { Input, inputClassNames } from '@/shared/ui/input'
import * as Tabs from '@/shared/ui/tabs'
import './style.css'

interface CustomColorProps {
  value?: string
  onValueChange: (value: string) => void
  side?: 'top' | 'bottom' | 'left' | 'right'
  sideOffset?: number
  styleGuideColors: Array<string>
}

const tabs = [
  { value: 'custom', label: 'Custom' },
  { value: 'style-guide', label: 'Styleguide' },
]

export function EditorColorPicker({
  onValueChange,
  value,
  side = 'bottom',
  sideOffset = 5,
  styleGuideColors,
}: CustomColorProps) {
  const [selectedTab, setSelectedTab] = useState('custom')

  const color = value ? toHex8(value) : ''
  const alpha = value ? `${Math.round(getColorAlpha(value) * 100)}` : ''

  return (
    <div className="flex items-center rounded-2xl border border-[#E8EBF1] bg-white px-[13px]">
      <Popover.Root>
        <Popover.Trigger asChild>
          {value === 'rgba(0, 0, 0, )' || value === '' ? (
            <button className="h-[16px] w-[16px] rounded-full border border-[#E8EBF1]" />
          ) : (
            <button
              className="h-[16px] w-[16px] rounded-full border border-[#E8EBF1]"
              style={{ background: color }}
            />
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-50 my-[10px] w-[288px] rounded-2xl border border-gray-200 border-solid bg-white data-[state=open]:data-[side=bottom]:animate-slideUpAndFade data-[state=open]:data-[side=left]:animate-slideRightAndFade data-[state=open]:data-[side=right]:animate-slideLeftAndFade data-[state=open]:data-[side=top]:animate-slideDownAndFade"
            side={side}
            sideOffset={sideOffset}
          >
            <div>
              <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
                <Tabs.List
                  selectedValue={selectedTab}
                  borderId="settings"
                  className="mt-2 p-0 px-4 pt-4"
                >
                  {tabs.map(({ label, value: itemValue }, index) => (
                    <Tabs.Trigger
                      key={itemValue}
                      value={itemValue}
                      active={itemValue === selectedTab}
                      index={index}
                      className="w-full p-0 pb-2"
                    >
                      {label}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>

                <Tabs.Content value="custom">
                  <div className="px-4 pb-4">
                    <div className="cm-color-picker">
                      <HexAlphaColorPicker color={color} onChange={onValueChange} />
                    </div>

                    <div className="mt-5 flex flex-row gap-4">
                      <HexColorInput
                        className={cn(inputClassNames, 'w-full rounded-2xl')}
                        color={color}
                        onChange={onValueChange}
                        placeholder="#HEX"
                      />

                      <Input
                        value={alpha}
                        className="w-[88px] rounded-2xl"
                        type="number"
                        max={100}
                        min={0}
                        step={1}
                        onChange={(event) => {
                          const newColor = setColorAlpha(
                            color,
                            Number.parseFloat(event.target.value) / 100,
                          )

                          onValueChange(toHex8(newColor))
                        }}
                        placeholder="%"
                      />
                    </div>
                  </div>
                </Tabs.Content>

                <Tabs.Content value="style-guide">
                  <div className="mt-4 flex flex-wrap gap-2 px-4 pb-4">
                    {styleGuideColors.map((currentColor, index) => (
                      <button
                        key={index}
                        className="p h-[42px] w-[57px] min-w-[57px] flex-1 rounded-lg border border-gray-20 border-solid bg-primary-200"
                        onClick={() => {
                          onValueChange(currentColor)
                        }}
                        style={{ background: currentColor }}
                      />
                    ))}
                  </div>
                </Tabs.Content>
              </Tabs.Root>
            </div>

            {/* <div className='border-1 mt-6 border-t border-solid border-gray-200 p-4 pt-6'>
							<h4 className='text-base-black leading-trim text-edge-cap font-manrope text-xs font-semibold uppercase leading-tight '>
								usado recentemente
							</h4>

							<div className='mt-4 flex flex-wrap gap-2'>
								{colorMock.map((currentColor, index) => (
									<button
										key={index}
										className='p h-[36px] w-[36px] rounded-full border border-solid border-gray-200 bg-primary-200'
										onClick={() => {
											onValueChange(currentColor)
										}}
										style={{ background: currentColor }}
									/>
								))}
							</div>
						</div> */}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <HexColorInput
        placeholder="Insira um hex"
        className="ml-2 border-none px-0 py-3 font-semibold text-black-base text-xs focus-visible:outline-none"
        onChange={onValueChange}
        color={color}
      />
    </div>
  )
}
