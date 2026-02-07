import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Body', { returnObjects: true })

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full grid-cols-5 gap-2.5">
        <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[14px] bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
          <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
            37.197
          </span>

          <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
            {t.homePageHits}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[14px] bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
          <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
            24.321
          </span>

          <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
            {t.registrations}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[14px] bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
          <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
            128
          </span>

          <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">{t.buyers}</p>
        </div>

        <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[14px] bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
          <span className="font-bold font-plus-jakarta-sans text-[#78bb00] text-base leading-tight">
            R$ 149.370.197,27
          </span>

          <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">{t.revenue}</p>
        </div>

        <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[14px] bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
          <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
            R$ 1.286,33
          </span>

          <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
            {t.averageTicket}
          </p>
        </div>

        {/* <div className='relative rounded-[14px] bg-[#121415] before:absolute before:inset-[1px] before:rounded-[14px] before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
          <div className="backdrop-blur-blur flex flex-col items-start gap-1 overflow-hidden rounded-[14px] p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)]">
            <span className="font-plus-jakarta-sans text-xl font-semibold leading-tight text-[#d6ff09]">
              5.9x
            </span>

            <p className="font-inter text-xs font-normal leading-tight text-[#b9bbc6]">
              {t.totalRoas}
            </p>
          </div>
        </div> */}
      </div>

      <div className='relative rounded-[14px] bg-[#EFF1F2]/60 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] before:absolute before:inset-[1px] before:z-[-1] before:rounded-[14px] before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_transparent,_rgba(0,_0,_0,_0.05))_border-box] before:[mask-composite:_exclude]'>
        <div className="z-[1] flex flex-col items-center gap-5 rounded-[14px] p-[30px]">
          {/* TODO: Criar o componente de Filtro */}
          <div className="flex w-full">
            <span className="font-plus-jakarta-sans font-semibold text-[#000] text-xl leading-tight">
              Filtro
            </span>
          </div>

          <div className="flex w-full flex-col gap-5">
            {/* Funnel Item */}
            <div className="flex flex-col items-start gap-2.5 overflow-hidden rounded-[18px] bg-white/80 p-10 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
              {/* Header Funnel Item */}
              <div className="z-[1] flex w-full items-center justify-between gap-[18px]">
                <div className="relative z-[1] flex gap-2 rounded-2xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-2 shadow-[0px_0px_5px_3.5px_rgba(0,0,0,0.05)] after:absolute after:inset-0 after:z-[0] after:bg-[radial-gradient(rgba(212,255,0,0.12),_transparent)]">
                  <img
                    src="{funnelImg}"
                    alt="Funnel"
                    className="h-[88px] min-h-[88px] w-[88px] min-w-[88px] rounded-lg bg-[#242424] shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.80)]"
                  />
                </div>

                <div className="flex flex-1 flex-col items-start gap-1.5">
                  {/* <span className="text-black font-plus-jakarta-sans text-xs font-semibold leading-tight">
                      💰 10K30D_OUT24
                    </span> */}

                  <span className="font-plus-jakarta-sans font-semibold text-[#1f2123] text-lg leading-tight">
                    Desafio 10K em 30 Dias (Out 2024)
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                      Funil de Desafio
                    </span>

                    <div className="flex items-center justify-center rounded-[122px] bg-[#000000]/[.02] px-1.5 py-1">
                      <span className="font-inter font-normal text-[#989ea4] text-[10px] leading-tight">
                        8 etapas
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1 rounded-[122px] border border-[#000000]/[.02] px-1.5 py-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-[#989ea4]" />

                      <span className="font-inter font-normal text-[#989ea4] text-[10px] leading-tight">
                        Inativo
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex h-full items-center gap-2 self-start">
                  <div className="flex items-center gap-4 rounded-lg p-1.5 pl-4 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02)]">
                    <span className="font-inter font-normal text-[#00aeff] text-[10px] leading-tight">
                      https://lp.thi.../10kem30dias
                    </span>

                    <div className="flex size-[22px] items-center justify-center rounded-full bg-[#000000]/[.04]">
                      <IconsAtoms.Share3 className="h-3 min-h-3 w-3 min-w-3 stroke-[#1f2123]" />
                    </div>
                  </div>
                  <div className="flex size-[22px] items-center justify-center rounded-full bg-[#000000]/[.04]">
                    <IconsAtoms.Copy className="h-3 min-h-3 w-3 min-w-3 stroke-[#1f2123]" />
                  </div>
                  <div className="flex size-[22px] items-center justify-center rounded-full bg-[#000000]/[.04]">
                    <IconsAtoms.Edit className="h-3 min-h-3 w-3 min-w-3 stroke-[#1f2123]" />
                  </div>
                  <div className="flex size-[22px] items-center justify-center rounded-full bg-[#000000]/[.04]">
                    <IconsAtoms.Dots className="h-3 min-h-3 w-3 min-w-3 stroke-[#1f2123]" />
                  </div>
                </div>
              </div>

              {/* Body Funnel Item */}
              <div className='relative w-full rounded-[14px] bg-[#EFF1F2]/60 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] before:absolute before:inset-[1px] before:z-[-1] before:rounded-[14px] before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_transparent,_rgba(0,_0,_0,_0.05))_border-box] before:[mask-composite:_exclude]'>
                <div className="z-[1] flex flex-col gap-2 rounded-[14px] bg-gradient-to-b from-[#F4F6ED] to-[#F1F2F3] p-2 pt-3">
                  <div className="grid grid-cols-5 gap-2.5">
                    <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        1.498
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.accessHomePage}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        294
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.registrations}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        5
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.buyers}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#78bb00] text-sm leading-tight">
                        R$ 1.327.234,98
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.revenue}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        R$ 15.000,00
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.averageTicket}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex items-center gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        65%
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.registrationsByViews}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        5,42%
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.buyersByRegistrations}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 overflow-hidden rounded-[12px] bg-white/80 px-6 py-3 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05)] backdrop-blur-blur">
                      <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-sm leading-tight">
                        1.06%
                      </span>

                      <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                        {t.buyersByViews}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <span className="text-center font-inter font-normal text-[#989ea4] text-xs">
              {t.noMore}
            </span>

            <Button size="small" variant="outlined" asChild className="flex items-center gap-3">
              <div>
                {t.create}

                <IconsAtoms.ArrowRight className="h-3 w-3 stroke-[#1f2123] transition-colors" />
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
