'use client'

import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { globalActions, /* globalStore */ } from '@/store'
// import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
// import { useSnapshot } from 'valtio'
import { ElevioModal, /* TemplatePageCard */ } from '@/components/molecules'
import { CreatePageDrawer } from '../../TemplatePageDetails'
import { ElevioCategories, Modals } from '@/constants'
import Preview from '../Preview'
import TemplatePageList from '../../TemplatePageList'
import Link from 'next/link'

export default function Body () {
  const router = useRouter()
  const { projectSlug } = useParams()

  /* const {
    page: { listTemplates }
  } = useSnapshot(globalStore) */

  const templatePagesT = useTranslations('TemplatePages')
  const pagesRecreateT = useTranslations('Pages.Recreate')

  function handleSelectTemplate (templateId) {
    router.push(`/projects/${projectSlug}/pages/templates/${templateId}`)
  }

  function handlePreviewTemplate (page) {
    globalActions.modal.open({ id: Modals.PAGE_PREVIEW, info: page })
  }

  /* useEffect(() => {
    globalActions.page.listTemplates()
  }, []) */

  // const templates = listTemplates.data

  return (
    <div className='flex flex-col items-center self-stretch gap-12 w-full pt-12'>
      { /* TODO: Implementar quando o usuário tiver respondido perguntas sobre preferencias/nicho. Sugerir templates com base nisso. */}

      {/* <div className='flex flex-col items-center gap-10 rounded-2xl w-full py-6'>
        <h2 className='text-black-base leading-[140%] -tracking-[0.48px] text-2xl font-semibold text-start w-full flex'>
          {templatePagesT('Body.suggestionsSectionTitle')}
        </h2>

        <ul className='flex gap-5 w-full'>
          {suggestionsCards.map(template => (
            <TemplatePageCard
              key={template.id}
              title={template.name}
              category={template.type}
              description={template.description}
              isPack={template.isMainPackPage}
              images={[template.imageUrl, template.packImage]}
              mainColor={template.hex}
              isPremium={template.category === 'premium'}
              isSpecial={template.isSpecial}
              onSelect={() => handleSelectTemplate(template.id)}
              onPreview={handlePreviewTemplate}
            />
          ))}
        </ul>
      </div> */}

      {/* <hr className='w-full h-[1px] bg-gray-300' /> */}

      <TemplatePageList
        showPageCreatorCard
        showOnlyMainPackPages={false}
        showPackImages={false}
        showPageTypeFilters
        onSelect={handleSelectTemplate}
        onSelectKey="id"
        onPreview={handlePreviewTemplate}
      />

      <div className='flex flex-col items-start w-full rounded-2xl py-6 px-8 m-12 gap-[10px] bg-gray-100'>
        <div className='flex self-stretch justify-between py-[35px] px-12 rounded-2xl bg-white'>
          <div className='flex flex-col items-start justify-between max-w-[812px] gap-[27px]'>
            <div className='flex items-center justify-center shrink-0 w-[74px] h-[27px] rounded-2xl bg-[#B3FF53]'>
              <span className='font-semibold text-[9px] leading-[140%] tracking-[0.36px] text-[#20009E] uppercase'>
                {templatePagesT('Body.Questionnaire.tag')}
              </span>
            </div>

            <p className='flex self-stretch font-semibold text-[22px] leading-[140%] -tracking-[0.44px] text-gray-900'>
              {templatePagesT('Body.Questionnaire.title')}
            </p>

            <p className='flex w-full font-semibold text-base leading-[140%] -tracking-[0.08px] text-gray-500'>
              {templatePagesT('Body.Questionnaire.description')}
            </p>

            <Link
              href="https://bilhon.typeform.com/to/J0UH5GgY"
              target="_blank"
              rel="noopener noreferrer"
              className='flex items-center justify-center gap-2 min-w-[164px] max-w-[164px] h-10 py-4 px-6 rounded-[32px] bg-primary-800'
            >
              <span className='text-white text-center text-[13px] font-semibold leading-[120%]'>
                {templatePagesT('Body.Questionnaire.button')}
              </span>
            </Link>
          </div>

          <Image
            src={'/images/template/questionnaire.png'}
            alt={templatePagesT('Body.Questionnaire.imageAlt')}
            width={226}
            height={198}
            quality={100}
            priority
            className="flex w-[226px] h-[198px] object-cover"
          />
        </div>
      </div>

      <ElevioModal
        category={pagesRecreateT('help')}
        categoryId={ElevioCategories.PAGE}
      />

      <Preview />

      <CreatePageDrawer />
    </div>
  )
}
