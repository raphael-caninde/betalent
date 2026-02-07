import { zodResolver } from '@hookform/resolvers/zod'
import type { Editor } from 'grapesjs'
import { useForm } from 'react-hook-form'
import { ReactTyped } from 'react-typed'
import { z } from 'zod'
import { useTextAIContext } from '@/entities/ai/model/context'
import { languageOptions } from '@/shared/constants/language-options'
import { cn } from '@/shared/lib/classnames'
import { Button } from '@/shared/ui/button'
import { Loader, Translate } from '@/shared/ui/icons'
import { Select } from '@/shared/ui/select'

interface TranslatePageProps {
  editor: Editor
  loading: boolean
  setLoading: (loading: boolean) => void
  handleClose(): void
}

const translatePageSchema = z.object({
  language: z.string({ required_error: 'Selecione um idioma' }),
})

type Form = z.infer<typeof translatePageSchema>

export const TranslatePage = ({ editor, loading, setLoading, handleClose }: TranslatePageProps) => {
  const { actions: textAIActions } = useTextAIContext()

  const {
    setValue,
    handleSubmit,
    reset,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(translatePageSchema),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async ({ language }) => {
    try {
      setLoading(true)
      const { data: response, isSuccess } = await textAIActions.getText({
        input: editor.getHtml(),
        changeType: 'translatePage',
        lang: language,
      })

      if (isSuccess && response) {
        const contentTranslated = `${response}<style>${
          editor.getCss({ keepUnusedStyles: true }) || ''
        }</style>`
        editor.Css.clear()
        editor.setComponents(contentTranslated.trim())
        setLoading(false)
        reset()
        handleClose()
      }
      setLoading(false)
    } catch (_e) {
      setLoading(false)
    }
  })

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="w-full flex-col p-6">
      <div className="flex flex-col gap-8 rounded-t-3xl bg-[#F8F9FA] p-4">
        <div className="flex gap-2">
          <Translate />
          <h3 className="font-medium text-gray-800 text-sm">Traduzir</h3>
        </div>

        {!loading ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Select
                className={cn('max-h-[300px] w-full', {
                  'border-red-800': errors.language,
                })}
                options={languageOptions}
                placeholder="Selecionar idioma"
                value={watch('language')}
                onValueChange={(value) => {
                  setValue('language', value)
                  clearErrors('language')
                }}
              />
              {errors.language?.message && (
                <span className="mt-2 font-semibold text-red-800 text-xs">
                  {errors.language?.message}
                </span>
              )}
            </div>

            <p className="font-manrope font-medium text-gray-600 text-xs">
              Esta ação irá modificar todos os textos da página, exceto os textos contidos em
              imagens.
              <strong className="font-bold font-manrope text-gray-600 text-xs">
                Isso pode levar alguns instantes.
              </strong>
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <p className="font-manrope font-medium text-base text-gray-500">
              <ReactTyped
                strings={['Estamos traduzindo o conteúdo. Por favor, aguarde...']}
                typeSpeed={40}
              />
            </p>

            <Loader className="animate-spin text-primary-700" />
          </div>
        )}
      </div>
      <div className="flex justify-end rounded-b-3xl border-t border-t-gray-200 bg-[#F8F9FA] p-4">
        <Button
          color="primary"
          variant="solid"
          className="flex h-[40px] max-w-[162px] items-center justify-center gap-2 font-manrope font-semibold text-[13px] leading-[15.6px]"
          disabled={loading}
          type="submit"
        >
          {loading ? 'Traduzindo...' : 'Traduzir conteúdo'}
        </Button>
      </div>
    </form>
  )
}
