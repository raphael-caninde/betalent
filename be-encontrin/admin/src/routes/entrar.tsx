import { identityService } from '@/app/identity/infra/identity-service';
import { TrinLogo } from '@/core/ui/icons/logo';
import { Button, Input, addToast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

export const Route = createFileRoute('/entrar')({
  component: RouteComponent,
  beforeLoad: () => {
    const token = localStorage.getItem('token');
    if (token) {
      throw redirect({
        to: '/eventos',
      });
    }
  },
});

interface Form {
  email: string;
  password: string;
}

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
});

function RouteComponent() {
  const navigate = useNavigate();
  const { mutateAsync } = useMutation({
    mutationFn: identityService.login,
  });
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<Form>({
    resolver: zodResolver(schema),
    mode: 'all',
  });

  const onSubmit = handleSubmit(async (data) => {
    try {
      await mutateAsync(data);
      navigate({ to: '/eventos' });
    } catch (error) {
      if (error instanceof AxiosError) {
        addToast({
          color: 'danger',
          severity: 'danger',
          title: 'Oops',
          description: 'Credenciais inválidas',
        });
        return;
      }
      addToast({
        color: 'danger',
        severity: 'danger',
        title: 'Oops',
        description: 'Ocorreu um erro desconhecido',
      });
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center p-4"
    >
      <div className="mb-4 flex justify-center">
        <TrinLogo className="text-primary" />
      </div>
      <div className="mb-10 text-center">
        <p className="text-gray-500">Para entrar, insira seu email e senha</p>
      </div>
      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-2">
          <label htmlFor="email">Email</label>

          <Input
            {...register('email')}
            errorMessage={errors.email?.message}
            validationBehavior="aria"
            isInvalid={!!errors.email}
          />
        </div>
        <div className="flex w-full flex-col gap-2">
          <label htmlFor="password">Senha</label>
          <Input
            {...register('password')}
            type="password"
            validationBehavior="aria"
            errorMessage={errors.password?.message}
            isInvalid={!!errors.password}
          />
        </div>
        <Button className="mt-6" color="primary" type="submit">
          Entrar
        </Button>
      </div>
    </form>
  );
}
