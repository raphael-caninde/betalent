import { Button, InputField, Label } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { useAdminLogin } from '@/entities/login/user-login-query'
import { openRegisterUserModal } from '@/features/lib/open-clients-actions-modal'
import LoginSchema from '@/schemas/login'
import LayoutContainer from '@/shared/ui/layout-container'

type LoginFormData = z.infer<typeof LoginSchema>

function AccessPage() {
  const { mutateAsync, isPending } = useAdminLogin()

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    await mutateAsync({ email: data.email })
  })

  return (
    <LayoutContainer
      title="Acesso"
      description="Acesse o sistema como outro usuário ou cadastre novos usuários"
      buttonChildren={
        <Button onClick={() => void openRegisterUserModal()}>Cadastrar Usuário</Button>
      }
    >
      <section className="flex items-start justify-center">
        <form
          onSubmit={onSubmit}
          className="flex w-full max-w-md flex-col gap-5 rounded-lg bg-white p-8 shadow"
        >
          <div className="flex flex-col gap-1">
            <Label htmlFor="email">Email</Label>
            <InputField
              id="email"
              type="text"
              placeholder="Email do usuário"
              {...register('email')}
              error={!!errors?.email}
            />
          </div>

          <Button
            type="submit"
            className="min-w-full"
            isLoading={isPending}
            disabled={isPending || !watch('email') || !!errors.email}
          >
            Entrar
          </Button>
        </form>
      </section>
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/access/')({
  component: AccessPage,
})
