import { zodResolver } from '@hookform/resolvers/zod'
import type { Editor } from 'grapesjs'
import { useForm } from 'react-hook-form'
import { ReactTyped } from 'react-typed'
import { z } from 'zod'
import { useTextAIContext } from '@/entities/ai/model/context'
import { cn } from '@/shared/lib/classnames'
import { Button } from '@/shared/ui/button'
import { ContentChange, Loader } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'

interface NichePageProps {
  editor: Editor
  loading: boolean
  setLoading: (loading: boolean) => void
  handleClose(): void
}

const translatePageSchema = z.object({
  niche: z.string().min(3, 'Digite um nicho'),
})

type Form = z.infer<typeof translatePageSchema>

export const NichePage = ({ editor, loading, setLoading, handleClose }: NichePageProps) => {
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

  const onSubmit = handleSubmit(async ({ niche }) => {
    try {
      setLoading(true)
      const { data: response, isSuccess } = await textAIActions.getText({
        input: editor.getHtml(),
        changeType: 'changeNichePage',
        lang: niche,
      })

      if (isSuccess && response) {
        const contentChanged = `${response}<style>${
          editor.getCss({ keepUnusedStyles: true }) || ''
        }</style>`
        editor.setComponents(contentChanged.trim())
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
          <ContentChange />
          <h3 className="font-medium text-gray-800 text-sm">Trocar o nicho da página</h3>
        </div>

        {!loading ? (
          <div className="flex flex-col gap-4">
            <p className="font-medium text-gray-800 text-sm">
              <span className="font-bold">Digite seu segmento de mercado abaixo</span>
            </p>
            <div className="flex flex-col gap-1">
              <Input
                className={cn('max-h-[300px] w-full', {
                  'border-red-800': errors.niche,
                })}
                placeholder="Troca de óleo, aluguel de imóveis, nutrição esportiva..."
                value={watch('niche')}
                onChange={(value) => {
                  setValue('niche', value.target.value)
                  clearErrors('niche')
                }}
              />
              {errors.niche?.message && (
                <span className="mt-2 font-semibold text-red-800 text-xs">
                  {errors.niche?.message}
                </span>
              )}
            </div>

            <p className="font-manrope font-medium text-gray-600 text-xs">
              Escolha um modelo de página que combine com seu nicho para melhores resultados. Essa
              ação modificará todos os textos da página, exceto os textos contidos em imagens.{' '}
              <strong className="font-bold font-manrope text-gray-600 text-xs">
                Isso pode levar alguns instantes.
              </strong>
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <p className="font-manrope font-medium text-base text-gray-500">
              <ReactTyped
                strings={['Estamos alterando o conteúdo. Por favor, aguarde...']}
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
          {loading ? 'Trocando...' : 'Trocar de Nicho'}
        </Button>
      </div>
    </form>
  )
}
