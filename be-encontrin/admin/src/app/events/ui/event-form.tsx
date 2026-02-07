import { useListCategories } from '@/app/categories/model/queries/use-list-categories';
import { statesBrazil } from '@/core/constants/states-brazil';
import { SvgPreview } from '@/core/ui/svg-preview';
import {
  Button,
  Checkbox,
  DatePicker,
  Image,
  Input,
  Select,
  SelectItem,
  Textarea,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  type CalendarDateTime,
  type ZonedDateTime,
  fromDate,
  getLocalTimeZone,
  now,
} from '@internationalized/date';
import { I18nProvider } from '@react-aria/i18n';
import { UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { type EventSchema, eventSchema } from '../model/schemas/eventSchemas';

interface EventFormProps {
  initialData?: EventSchema;
  onSubmit: (data: EventSchema) => void;
  onDelete?: () => void;
}

export function EventForm({ onSubmit, initialData, onDelete }: EventFormProps) {
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isImageRemoved, setIsImageRemoved] = useState(false);

  const defaultDate = now(getLocalTimeZone());

  const initialStartDate: ZonedDateTime = initialData?.startDate
    ? fromDate(new Date(initialData.startDate), getLocalTimeZone())
    : defaultDate;

  const initialEndDate: ZonedDateTime = initialData?.endDate
    ? fromDate(new Date(initialData.endDate), getLocalTimeZone())
    : defaultDate;

  const { data } = useListCategories({});
  const categories = data?.data ?? [];

  const {
    register,
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<EventSchema>({
    resolver: zodResolver(eventSchema),
    mode: 'all',
    defaultValues: {
      ...initialData,
      startDate: initialStartDate,
      endDate: initialEndDate,
      isActive: initialData?.isActive ?? false,
      isFeatured: initialData?.isFeatured ?? false,
    },
  });

  const handleFormSubmit = handleSubmit((data) => {
    const timeZone = getLocalTimeZone();
    const start = (data.startDate as CalendarDateTime)
      .toDate(timeZone)
      .toISOString();
    const end = (data.endDate as CalendarDateTime)
      .toDate(timeZone)
      .toISOString();

    const payload = {
      ...data,
      startDate: start,
      endDate: end,
    };

    onSubmit(payload);
  });

  const imageSrc =
    !isImageRemoved && imagePreview
      ? imagePreview
      : !isImageRemoved &&
          typeof initialData?.image === 'string' &&
          !selectedFileName
        ? initialData.image
        : undefined;

  return (
    <form
      className="flex w-full max-w-[1000px] flex-col gap-6"
      onSubmit={handleFormSubmit}
    >
      <div className="flex">
        <div>
          {imageSrc && (
            <div className="mb-2 pr-4">
              <Image
                src={imageSrc}
                alt="Imagem do evento"
                className="size-64 rounded-md object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1 font-medium text-black-0 text-sm">
            Imagem do evento (máx. 3MB)
            <span className="text-danger">*</span>
          </span>

          <label
            htmlFor="image-upload"
            className="flex w-fit cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-white transition hover:bg-primary/90"
          >
            <UploadCloud className="h-5 w-5" />
            <span>Inserir imagem</span>
          </label>

          <Controller
            control={control}
            name="image"
            defaultValue={[]}
            render={({ field }) => (
              <>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFileName(file.name);
                      setImagePreview(URL.createObjectURL(file));
                      setIsImageRemoved(false);
                      field.onChange([file]);
                    } else {
                      setSelectedFileName(null);
                      setImagePreview(null);
                      field.onChange([]);
                    }
                  }}
                />

                {(imagePreview ||
                  (typeof initialData?.image === 'string' &&
                    !selectedFileName)) && (
                  <div className="flex flex-col gap-2">
                    {selectedFileName && (
                      <span className="truncate text-black-60 text-sm">
                        {selectedFileName}
                      </span>
                    )}

                    <Button
                      type="button"
                      onPressEnd={() => {
                        setSelectedFileName(null);
                        setImagePreview(null);
                        setIsImageRemoved(true);
                        field.onChange([]);
                      }}
                      className="text-danger text-sm"
                    >
                      Remover imagem
                    </Button>
                  </div>
                )}
              </>
            )}
          />

          {errors.image && (
            <p className="text-danger text-sm">
              {errors.image.message as string}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Input
          isRequired
          errorMessage={errors.title?.message}
          label="Nome do evento"
          placeholder="Insira o nome do evento"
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

        <Input
          type="number"
          isRequired
          label="Limite"
          placeholder="Número máximo de participantes"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.limit?.message}
          {...register('limit', { valueAsNumber: true })}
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
      </div>

      <I18nProvider locale="pt-BR">
        <div className="flex flex-col gap-4 lg:flex-row">
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="Início do evento"
                isRequired
                errorMessage={errors.startDate?.message?.toString()}
                hideTimeZone
                granularity="minute"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                variant="faded"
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
            )}
          />

          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="Término do evento"
                isRequired
                hideTimeZone
                granularity="minute"
                errorMessage={errors.endDate?.message?.toString()}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                variant="faded"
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
            )}
          />
        </div>
      </I18nProvider>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Input
          label="Link"
          placeholder="Insira o link do evento (opcional)"
          labelPlacement="outside"
          variant="faded"
          errorMessage={errors.link?.message}
          {...register('link')}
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

        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select
              isRequired
              label="Categoria"
              labelPlacement="outside"
              placeholder="Selecione uma categoria"
              variant="faded"
              classNames={{
                trigger: [
                  'bg-primary/20',
                  'border',
                  'border-transparent',
                  'data-[focus=true]:border-primary',
                  'data-[hover=true]:border-primary/50',
                ],
              }}
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0];
                field.onChange(selected);
              }}
              aria-label="lista de categorias"
            >
              {categories.map((category) => (
                <SelectItem
                  key={category.id}
                  endContent={
                    <SvgPreview svgString={category.icon} className="size-8" />
                  }
                >
                  {category.title}
                </SelectItem>
              ))}
            </Select>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          isRequired
          label="CEP"
          placeholder="Insira o CEP"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.postalCode?.message}
          {...register('postalCode')}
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
        <Input
          isRequired
          label="Endereço"
          placeholder="Insira o endereço"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.address?.message}
          {...register('address')}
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

        <Input
          isRequired
          label="Cidade"
          placeholder="Insira a cidade"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.city?.message}
          {...register('city')}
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
        <Input
          isRequired
          label="Bairro"
          placeholder="Insira o bairro"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.neighborhood?.message}
          {...register('neighborhood')}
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

        <Input
          isRequired
          label="País"
          placeholder="Insira o país"
          variant="faded"
          labelPlacement="outside"
          errorMessage={errors.country?.message}
          {...register('country')}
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

        <Controller
          name="state"
          control={control}
          render={({ field }) => (
            <Select
              label="Estado"
              isRequired
              labelPlacement="outside"
              variant="faded"
              placeholder="Selecione um estado"
              aria-label="Lista de estados"
              classNames={{
                trigger: [
                  'bg-primary/20',
                  'border',
                  'border-transparent',
                  'data-[focus=true]:border-primary',
                  'data-[hover=true]:border-primary/50',
                ],
              }}
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(key) => {
                const selected = Array.from(key)[0];
                field.onChange(selected);
              }}
              errorMessage={errors.state?.message}
            >
              {statesBrazil.map((state) => (
                <SelectItem key={state}>{state}</SelectItem>
              ))}
            </Select>
          )}
        />
      </div>

      <div className="w-full">
        <Textarea
          isRequired
          errorMessage={errors.description?.message}
          placeholder="Insira a descrição do evento"
          label="Descrição"
          labelPlacement="outside"
          variant="faded"
          minRows={4}
          maxRows={4}
          {...register('description')}
          classNames={{
            input: ['placeholder:text-black-10 resize-y'],
            inputWrapper: [
              'bg-primary/20',
              'border',
              'border-transparent',
              'data-[focus=true]:border-primary',
              'data-[hover=true]:border-primary/50',
            ],
          }}
        />
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Input
          isRequired
          type="number"
          label="Latitude"
          variant="faded"
          placeholder="Insira a latitude"
          labelPlacement="outside"
          errorMessage={errors.latitude?.message}
          {...register('latitude', { valueAsNumber: true })}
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
        <Input
          isRequired
          type="number"
          label="Longitude"
          variant="faded"
          placeholder="Insira a longitude"
          labelPlacement="outside"
          errorMessage={errors.longitude?.message}
          {...register('longitude', { valueAsNumber: true })}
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
      </div>

      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center">
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <Checkbox isSelected={field.value} onChange={field.onChange}>
              Ativar evento
            </Checkbox>
          )}
        />

        <Controller
          name="isFeatured"
          control={control}
          render={({ field }) => (
            <Checkbox isSelected={field.value} onChange={field.onChange}>
              Destacar evento
            </Checkbox>
          )}
        />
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
          {initialData ? 'Salvar alterações' : 'Criar evento'}
        </Button>
      </div>
    </form>
  );
}
