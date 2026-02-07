/* eslint-disable multiline-ternary */
'use client'

import { changelogData } from '@/constants'
import { cn } from '@/utils/classnames'
import { SectionBox } from '@clickmax/ui'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

export default function Changelog ({ locale }) {
  const t = useTranslations('Changelog')

  return (
    <section className="w-full flex flex-wrap gap-y-8">
      {changelogData[locale].previousUpdate.map((item, index) => (
        <SectionBox.Assembled
          key={index}
          title={item.date}
          rootClassName="px-6 my-8 bg-white rounded-2xl [&>div>h2]:sticky [&>div>h2]:top-5 [&>div>h2]:pb-24"
        >
          <div className="w-full max-w-[808px] mr-[103px] pb-24">
            {item.pictureUrl && (
              <div
                className={cn(
                  'w-full rounded-lg  mb-10 flex justify-center items-center py-[52px]'
                )}
                style={{ background: item.pictureBg }}
              >
                <Image
                  src={item.pictureUrl}
                  width={603}
                  height={370}
                  className="object-cover rounded-lg border-4 border-gray-400 shadow-image-shadow"
                />
              </div>
            )}
            <div className="flex flex-col gap-10">
              <div className="w-full">
                <h3 className="text-black-base text-[32px] font-semibold -tracking-[2%] pb-8 leading-[38.4px]">
                  {item.updates[0].title}
                </h3>
                <p className="text-base font-medium leading-6 text-gray-900">
                  {item.updates[0].description}{' '}
                  {item.updates[0].action && item.updates[0].action}
                </p>
              </div>
              {item.updates.some(update => update.type !== 'fix') && (
                <div className="w-full">
                  <h3 className="text-black-base text-[32px] font-semibold -tracking-[2%] pb-8 leading-[38.4px]">
                    {t('other')}
                  </h3>
                  <ul className="list-disc pl-7 flex flex-col gap-6">
                    {item.updates
                      .filter(update => update.type !== 'fix')
                      .map((update, index) => {
                        return (
                          index !== 0 && (
                            <li
                              key={index}
                              className="text-base font-medium leading-6 text-gray-900"
                            >
                              <h4 className="text-lg font-bold text-gray-900 leading-6">
                                {update?.title}
                              </h4>
                              <ul className="list-disc pl-5">
                                {update?.description?.split(';').length > 1 ? (
                                  update?.description
                                    ?.split(';')
                                    ?.map((desc, i, arr) => (
                                      <li key={i}>
                                        {desc.trim()}
                                        {i === arr.length - 1 ? '' : '.'}
                                      </li>
                                    ))
                                ) : (
                                  <p>{update?.description}</p>
                                )}
                              </ul>
                            </li>
                          )
                        )
                      })}
                  </ul>
                </div>
              )}
              {item.updates.some(update => update.type === 'fix') && (
                <div className="w-full">
                  <h3 className="text-black-base text-[32px] font-semibold -tracking-[2%] pb-8 leading-[38.4px]">
                    {t('fixes')}
                  </h3>
                  <ul className="list-disc pl-7 flex flex-col gap-6">
                    {item.updates
                      .filter(update => update.type === 'fix')

                      .map((update, index) => (
                        <li
                          key={index}
                          className="text-base font-medium leading-6 text-gray-900"
                        >
                          {update.description}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </SectionBox.Assembled>
      ))}
    </section>
  )
}
