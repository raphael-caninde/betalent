import { Button, Icons, Input, Label } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import ReactInputVerificationCode from 'react-input-verification-code'
import { useGetTokenMutation } from '@/entities/auth/model/use-get-token-mutation'
import { useValidateTokenMutation } from '@/entities/auth/model/use-validate-token-mutation'
import LoginSchema from '@/schemas/login'
import { ModalPrivacy } from '@/widgets/footer/ui/modal-privacy'
import { ModalTermsOfAgreement } from '@/widgets/footer/ui/modal-terms-of-agreement'

export function LoginForm() {
  const navigate = useNavigate()

  const [token, setToken] = useState<string>()
  const [sendEmail, setSendEmail] = useState(false)
  const [isEmailInvalid, setIsEmailInvalid] = useState(false)
  const [isCodeInvalid, setIsCodeInvalid] = useState(false)

  const { mutateAsync: getToken, isPending: isPendingGetToken } = useGetTokenMutation()

  const { mutateAsync: validateToken, isPending: isPendingValidateToken } =
    useValidateTokenMutation()

  const {
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LoginSchema),
    mode: 'all',
  })

  const sendToken = handleSubmit(async ({ email }) => {
    try {
      await getToken({ email })
      setSendEmail(true)
      return
    } catch (_error) {
      setIsEmailInvalid(true)
    }
  })

  const verifyToken = async () => {
    if (token) {
      try {
        await validateToken({
          email: watch('email'),
          token: Number.parseInt(token, 10),
        })

        void navigate({ to: '/dashboard' })
        return
      } catch (_error) {
        setIsCodeInvalid(true)
      }
    }
  }

  const [modalOpened, setModalOpened] = useState<'terms' | 'policy' | null>(null)

  const handleCloseModal = () => setModalOpened(null)

  return !sendEmail ? (
    <form
      onSubmit={(e) => void sendToken(e)}
      className="flex w-full max-w-[528px] flex-col justify-between gap-8"
    >
      <p className="px-10 text-center font-normal text-[#3A3D41] text-xs">
        Para acessar suas compras, informe seu email cadastrado e enviaremos para você um token de
        acesso por email.
      </p>
      <div className="flex w-full flex-col gap-10">
        <div className="flex w-full flex-col gap-2">
          <div className="flex w-full flex-wrap gap-4">
            <Label className="font-manrope font-semibold text-sm" htmlFor="email">
              E-mail
            </Label>
            <Input.Field
              type="email"
              placeholder="seunome@email.com"
              error={'email' in errors}
              {...register('email')}
            />
          </div>
          {isEmailInvalid && (
            <p className="pl-4 font-semibold text-red-500 text-xs">E-mail não encontrado</p>
          )}
        </div>
      </div>
      <Button
        isLoading={isPendingGetToken}
        variant="solid"
        className="flex min-w-full justify-center py-4"
        disabled={watch('email') === undefined || watch('email') === '' || isPendingGetToken}
      >
        Enviar token de acesso
      </Button>
      <p className="px-24 text-center font-normal text-[#697077] text-xs">
        Ao fazer o login, você concorda com nossos{' '}
        <button
          type="button"
          className="cursor-pointer underline"
          onClick={() => setModalOpened('terms')}
        >
          Termos de Uso
        </button>{' '}
        e{' '}
        <button
          type="button"
          className="cursor-pointer underline"
          onClick={() => setModalOpened('policy')}
        >
          Política de Privacidade
        </button>
        .
      </p>
      <ModalTermsOfAgreement open={modalOpened === 'terms'} handleClose={handleCloseModal} />
      <ModalPrivacy open={modalOpened === 'policy'} handleClose={handleCloseModal} />
    </form>
  ) : (
    <div className="flex w-full max-w-[528px] flex-col justify-between gap-8">
      <div className="flex w-full flex-col gap-10">
        <p className="text-center font-normal text-[#3A3D41] text-sm">
          Insira abaixo o token que enviamos para o seu email: <span>{watch('email')}</span>
        </p>
        <div className="verification-code flex w-full flex-col justify-center gap-4">
          <ReactInputVerificationCode length={6} onChange={(v) => setToken(v.replace(/\D/g, ''))} />
          {isCodeInvalid && <p className="font-semibold text-red-500 text-xs">Código inválido</p>}
        </div>
      </div>
      <Button
        type="button"
        onClick={() => void verifyToken()}
        isLoading={isPendingValidateToken}
        variant="solid"
        className="flex min-w-full justify-center py-4"
        disabled={token?.length !== 6 || isPendingValidateToken}
      >
        Acessar minhas compras
      </Button>
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 text-[#989EA4]"
        onClick={() => setSendEmail(false)}
      >
        <Icons.DescendentArrow className="rotate-[135deg]" /> voltar
      </button>
    </div>
  )
}
