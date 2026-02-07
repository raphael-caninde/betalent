import { SectionBox } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { changelogData } from '@/constants/changelog-data'
import useLocale from '@/hook/use-locale'
import { cn } from '@/shared/lib/classnames'

export default function Changelog() {
  const { t: translations } = useTranslation()
  const t = translations('Changelog', { returnObjects: true })

  const { locale } = useLocale()

  return (
    <section className="flex w-full max-w-[1920px] flex-wrap gap-y-8">
      {changelogData[locale.slice(0, 2)]?.previousUpdate?.map((item) => (
        <SectionBox.Assembled
          key={item.data}
          title={item.date}
          rootClassName="px-6 my-8 bg-white rounded-2xl [&>div>h2]:sticky [&>div>h2]:top-5 [&>div>h2]:pb-24 !h-fit"
        >
          <div className="mr-[103px] w-full max-w-[808px] pb-24">
            {item?.pictureUrl && (
              <div
                className={cn('mb-10 flex w-full items-center justify-center rounded-lg py-[52px]')}
                style={{ background: item?.pictureBg }}
              >
                <img
                  src={item?.pictureUrl}
                  width={603}
                  height={370}
                  alt="changelog"
                  className="rounded-lg border-4 border-gray-400 object-cover shadow-image-shadow"
                />
              </div>
            )}
            <div className="flex flex-col gap-10">
              <div className="w-full">
                <h3 className="-tracking-[2%] pb-8 font-semibold text-[32px] text-black-base leading-[38.4px]">
                  {item.updates[0]?.title}
                </h3>
                <p className="font-medium text-base text-gray-900 leading-6">
                  {item.updates[0]?.description}{' '}
                  {item.updates[0]?.action && item.updates[0]?.action}
                </p>
              </div>
              {item.updates.some((update) => update.type !== 'fix') && (
                <div className="w-full">
                  <h3 className="-tracking-[2%] pb-8 font-semibold text-[32px] text-black-base leading-[38.4px]">
                    {t.other}
                  </h3>
                  <ul className="flex list-disc flex-col gap-6 pl-7">
                    {item.updates
                      .filter((update) => update.type !== 'fix')
                      .map((update, index) => {
                        return (
                          index !== 0 && (
                            <li
                              key={update.id}
                              className="font-medium text-base text-gray-900 leading-6"
                            >
                              {update.description}
                            </li>
                          )
                        )
                      })}
                  </ul>
                </div>
              )}
              {item.updates.some((update) => update.type === 'fix') && (
                <div className="w-full">
                  <h3 className="-tracking-[2%] pb-8 font-semibold text-[32px] text-black-base leading-[38.4px]">
                    {t.fixes}
                  </h3>
                  <ul className="flex list-disc flex-col gap-6 pl-7">
                    {item.updates
                      .filter((update) => update.type === 'fix')

                      .map((update) => (
                        <li
                          key={update.id}
                          className="font-medium text-base text-gray-900 leading-6"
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
