import { SvgPreview } from '@/core/ui/svg-preview';
import { Button, Input } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  type CategorySchema,
  categorySchema,
} from '../model/schemas/category-schema';

interface FormEventProps {
  initialData?: CategorySchema;
  onSubmit: (data: CategorySchema) => void;
  onDelete?: () => void;
}

export function FormEvent({ initialData, onSubmit, onDelete }: FormEventProps) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm<CategorySchema>({
    resolver: zodResolver(categorySchema),
    mode: 'all',
    defaultValues: {
      ...initialData,
    },
  });

  const handleFormSubmit = handleSubmit((data) => {
    onSubmit(data);
  });

  const iconValue = watch('icon');

  return (
    <form
      className="flex w-full max-w-[1000px] flex-col gap-6"
      onSubmit={handleFormSubmit}
    >
      <div className="flex flex-col gap-4 lg:flex-row">
        <Input
          isRequired
          errorMessage={errors.title?.message}
          label="Nome da categoria"
          placeholder="Insira o nome da categoria"
          variant="faded"
          labelPlacement="outside"
          {...register('title')}
          classNames={{
            input: ['placeholder:text-black-10'],
            inputWrapper: [
              'bg-primary/20',
              'border',
              'border-transparent',
              'data-[focus=true]:border-primary',
              'data-[hover=true]:border-primary/50',
            ],
          }}
        />
        <div className="flex w-full flex-col gap-4">
          <Input
            isRequired
            errorMessage={errors.icon?.message}
            label="Insira o ícone"
            placeholder="Insira o ícone"
            variant="faded"
            labelPlacement="outside"
            {...register('icon')}
            classNames={{
              input: ['placeholder:text-black-10'],
              inputWrapper: [
                'bg-primary/20',
                'border',
                'border-transparent',
                'data-[focus=true]:border-primary',
                'data-[hover=true]:border-primary/50',
              ],
            }}
          />

          {iconValue && (
            <div className="flex items-center gap-2">
              <span className="text-gray-600 text-sm">Prévia do ícone:</span>
              <SvgPreview svgString={iconValue} className="size-8" />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-5">
        {onDelete && (
          <Button
            onPress={onDelete}
            color="danger"
            size="lg"
            className="w-full"
          >
            Deletar
          </Button>
        )}

        <Button color="primary" type="submit" size="lg" className="w-full">
          {initialData ? 'Salvar alterações' : 'Criar categoria'}
        </Button>
      </div>
    </form>
  );
}
