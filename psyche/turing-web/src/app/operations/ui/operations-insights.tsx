import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Button } from '@/core/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/core/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu';
import { Alert } from '@/core/ui/icons/notification/alert';
import { Critical } from '@/core/ui/icons/notification/critical';
import { Opportunity } from '@/core/ui/icons/notification/opportunity';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from '@/core/ui/select';
import { TitlePage } from '@/core/ui/title-page';
import { RiArrowLeftSLine, RiCloseFill, RiMore2Fill } from '@remixicon/react';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type Severity = 'critical' | 'alert' | 'opportunity';

type Notification = {
  id: string;
  severity: Severity;
  title: string;
  description: string;
};

const notifications: Notification[] = [
  {
    id: '1',
    severity: 'critical',
    title: 'Tempo produtivo baixo por apontamentos inconsistentes',
    description:
      'Corrigir processo em campo para reduzir ou eliminar apontamentos inconsistentes ou com erros. Apenas 31,7% do tempo operacional é produtivo, com 27,6% classificado como "Indeterminado"',
  },
  {
    id: '2',
    severity: 'opportunity',
    title: 'Pico de eficiência noturno por possível oportunidade climática',
    description:
      'Verificar se operações noturnas sofrem menos interrupções por fatores como clima e outros. Operações às 21h atingem 5,41 ha/h, 75% acima da média geral. Reorganizar escalas para este horário podem gerar ganho +3,2 ha/h nas próximas 4 semanas.',
  },
  {
    id: '3',
    severity: 'alert',
    title: 'Baixo rendimento JD 7230J',
    description:
      'Trator JD 7230J opera a 0,56 ha/h, muito abaixo da média de plantio (3,12 ha/h). Excesso de manobras detectado via telemetria. Recomendado redistribuir tarefas para reduzir manobras, o que pode gerar +40% produtividade.',
  },
  {
    id: '4',
    severity: 'opportunity',
    title: 'Ajuste de velocidade aumentará área diária processada',
    description:
      'Velocidade entre 10-15 km/h gera 6,05 ha/h, mas só 15% das operações ocorrem nesta faixa. Calibrar equipamentos para esta velocidade ideal pode gerar impacto de +22% na área processada diariamente.',
  },
  {
    id: '5',
    severity: 'critical',
    title: 'Excesso de registros inconsistentes à zero hora',
    description:
      '21,7% das operações (25.195 horas) concentradas no horário 0h. Provável erro sistemático de registro. Atualizar sistema GPS com sincronização automática. Urgente para análises por turno.',
  },
  {
    id: '6',
    severity: 'alert',
    title: 'Deslocamentos improdutivos por classificação incorreta',
    description:
      '"DESLOCAMENTO DE AREA - HR": 76 hectares em 2.728 horas. Classificação incorreta. Reclassificar operações e otimizar percursos. Ganho estimado: 1.350 horas produtivas (+4.200 ha/safra).',
  },
  {
    id: '7',
    severity: 'critical',
    title: 'Excesso de gasto de tempo com atividades logísticas',
    description:
      'Atividades "LOGISTICA/OPERACIONAL" consomem 24,1% do tempo com apenas 5,6% da área trabalhada. Implementar otimização de rotas entre talhões pode reduzir em 30% o tempo logístico (2.420 horas recuperadas).',
  },
  {
    id: '8',
    severity: 'opportunity',
    title: 'Possibilidade de reduzir paradas não programadas',
    description:
      '7,56% do tempo total em manutenção corretiva. Implementar análise preditiva baseada em RPM e temperatura do motor pode gerar redução de 40% nas paradas não programadas (1.011 horas recuperadas).',
  },
  {
    id: '9',
    severity: 'alert',
    title: 'Recalibrar sensores que registram área trabalhada',
    description:
      '93,8% das operações têm RTK ativo, mas só 10,6% registram área trabalhada. Recalibrar sensores de implemento. Benefício: +85% na precisão de medição e intervenções em tempo real.',
  },
  {
    id: '10',
    severity: 'alert',
    title: 'Melhorar apontamentos junto a operadores',
    description:
      'Equipamento 10180: 50% como "Indeterminado". Equipamento 20050: 84% como produtivo. Padronizar treinamento e implementar bonificação por qualidade de apontamento pode reduzir registros indeterminados em 75% em 30 dias.',
  },
];

const SEVERITY_ICONS = {
  critical: Critical,
  alert: Alert,
  opportunity: Opportunity,
};

export function OperationsInsights() {
  const [notificationsState, setNotificationsState] =
    useState<Notification[]>(notifications);
  const [isOpenDeleteInsight, setIsOpenDeleteInsight] = useState<string | null>(
    null,
  );
  const [isOpenDetails, setIsOpenDetails] = useState<string | null>(null);
  const [isOpenConfirmationOrder, setIsOpenConfirmationOrder] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);

  const { t } = useTranslation();

  function handleConfirmDeleteNotification() {
    if (typeof isOpenDeleteInsight === 'string') {
      handleDeleteNotification(isOpenDeleteInsight);
    }
    setIsOpenDeleteInsight(null);
  }

  function handleDeleteNotification(id: string) {
    setNotificationsState((prev) =>
      prev.filter((notification) => notification.id !== id),
    );
  }

  return (
    <>
      <div className="scrollbar col flex max-h-[calc(100vh-15rem)] flex-col items-start justify-start gap-4 overflow-y-scroll pr-8">
        {notificationsState.map(({ id, severity, description, title }) => {
          const Icon = SEVERITY_ICONS[severity];

          return (
            <div
              key={id}
              className="col flex h-36 w-full items-center gap-4 rounded-2xl bg-neutral-400/20 px-6 py-8"
            >
              <div className="col-auto flex items-center">
                <Icon />
              </div>
              <div className="col">
                <h2 className="font-semibold text-xl leading-8">
                  <span>{title}</span>
                </h2>
                <p className="text-sm">{description}</p>
              </div>
              <div className="col-auto flex h-10 gap-2">
                <Dialog>
                  <DialogTrigger
                    variant="primary"
                    className="h-10 rounded-lg px-6 font-semibold text-sm"
                  >
                    {t('operations.insight.orderButton')}
                  </DialogTrigger>
                  <DialogContent className="max-w-[910px] bg-neutral-950 px-10">
                    <div className="mb-6 flex items-center justify-between">
                      <DialogTitle className="mb-0 ">
                        {t('operations.insight.issueOrder.title')}
                      </DialogTitle>
                      <DialogClose className="border-none p-0">
                        <RiCloseFill size={36} />
                      </DialogClose>
                    </div>
                    <form className="flex flex-col gap-4">
                      <div className="flex w-full flex-col gap-2">
                        <Label>
                          {t('operations.insight.issueOrder.operatorLabel')}
                        </Label>
                        <Select
                          value={selectedOperator ?? ''}
                          onValueChange={setSelectedOperator}
                        >
                          <SelectTrigger className="w-full">
                            {selectedOperator ||
                              t(
                                'operations.insight.issueOrder.operatorPlaceholder',
                              )}
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="Operador 1">
                                Operador 1
                              </SelectItem>
                              <SelectItem value="Operador 2">
                                Operador 2
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex w-full flex-col gap-2">
                        <Label>
                          {t('operations.insight.issueOrder.observationLabel')}
                        </Label>
                        <textarea
                          placeholder={t(
                            'operations.insight.issueOrder.observationPlaceholder',
                          )}
                          className="min-h-32 rounded-2xl border border-neutral-700 bg-neutral-800 p-3 placeholder:text-neutral-400"
                        />
                      </div>
                      <div className="flex w-full justify-end gap-4 text-end">
                        <DialogClose
                          type="button"
                          className="h-10 min-w-22 rounded-lg"
                        >
                          {t('operations.insight.issueOrder.cancel')}
                        </DialogClose>
                        <DialogClose
                          type="button"
                          variant="primary"
                          className="h-10 min-w-22 rounded-lg"
                          onClick={() => setIsOpenConfirmationOrder(true)}
                        >
                          {t('operations.insight.issueOrder.issueButton')}
                        </DialogClose>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" className="w-10 rounded-lg">
                      <RiMore2Fill size={16} />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    className="w-32 min-w-20 rounded-2xl bg-neutral-950"
                    align="end"
                  >
                    <DropdownMenuItem
                      className="rounded-xl"
                      onClick={() => setIsOpenDetails(id)}
                    >
                      {t('operations.insight.dropdownButton.details')}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className=" border-neutral-450" />
                    <DropdownMenuItem
                      className="rounded-xl"
                      onClick={() => setIsOpenDeleteInsight(id)}
                    >
                      {t('operations.insight.dropdownButton.delete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          );
        })}
      </div>

      <ModalInsights open={!!isOpenDeleteInsight} className="max-w-[600px]">
        <TitlePage className="mb-4 font-semibold text-3xl leading-10">
          {t('operations.insight.dialogDelete.title')}
        </TitlePage>
        <p className="mb-6 font-jakarta text-neutral-300 text-sm leading-6">
          {t('operations.insight.dialogDelete.subtitle')}
        </p>
        <div className="flex h-10 w-full gap-4">
          <Button
            variant="secondary"
            className="h-10 w-full rounded-lg"
            onClick={() => setIsOpenDeleteInsight(null)}
          >
            {t('operations.insight.dialogDelete.cancel')}
          </Button>
          <Button
            className="h-10 w-full rounded-lg"
            onClick={handleConfirmDeleteNotification}
          >
            {t('operations.insight.dialogDelete.deleteEvent')}
          </Button>
        </div>
      </ModalInsights>

      <ModalInsights open={isOpenDetails} className="bg-neutral-800">
        <div className="mb-4 flex w-full items-center justify-between">
          <TitlePage className=" flex items-center gap-4 text-left font-semibold text-3xl leading-10">
            <button
              type="button"
              className="cursor-pointer"
              onClick={() => setIsOpenDetails(null)}
            >
              <RiArrowLeftSLine />
            </button>{' '}
            {t('operations.insight.issueOrder.detailTitle')}
          </TitlePage>
        </div>
        <div className="flex w-full justify-end pb-2 text-sm underline">
          <button
            className="cursor-pointer"
            type="button"
            onClick={() => {
              setIsOpenDeleteInsight(isOpenDetails);
              setIsOpenDetails(null);
            }}
          >
            {t('operations.insight.issueOrder.deleteEvent')}
          </button>
        </div>

        {isOpenDetails &&
          notifications
            .filter(({ id }) => id === isOpenDetails)
            .map(({ id, title, description }) => {
              return (
                <div
                  key={id}
                  className="mb-4 flex w-full flex-col gap-4 text-left"
                >
                  <h2 className="font-semibold text-xl leading-8">
                    <span>{title}</span>
                  </h2>
                  <p className="text-sm">{description}</p>
                </div>
              );
            })}
        <form className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-col gap-2">
            <Label>{t('operations.insight.issueOrder.operatorLabel')}</Label>
            <Select
              value={selectedOperator ?? ''}
              onValueChange={setSelectedOperator}
            >
              <SelectTrigger className="w-full">
                {selectedOperator ||
                  t('operations.insight.issueOrder.operatorPlaceholder')}
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Operador 1">Operador 1</SelectItem>
                  <SelectItem value="Operador 2">Operador 2</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-full flex-col gap-2">
            <Label>{t('operations.insight.issueOrder.observationLabel')}</Label>
            <textarea
              placeholder={t(
                'operations.insight.issueOrder.observationPlaceholder',
              )}
              className="min-h-32 rounded-2xl border border-neutral-700 bg-neutral-800 p-3 placeholder:text-neutral-400"
            />
          </div>
          <div className="flex h-10 justify-end gap-4">
            <Button
              type="button"
              variant="secondary"
              className="h-10 rounded-lg"
              onClick={() => setIsOpenDetails(null)}
            >
              {t('operations.insight.issueOrder.cancel')}
            </Button>
            <Button
              type="button"
              className="h-10 rounded-lg"
              onClick={() => {
                setIsOpenDetails(null);
                setIsOpenConfirmationOrder(true);
              }}
            >
              {t('operations.insight.issueOrder.issueButton')}
            </Button>
          </div>
        </form>
      </ModalInsights>

      <ModalInsights open={isOpenConfirmationOrder} className="max-w-[600px]">
        <TitlePage className="mb-4 font-semibold text-3xl leading-10">
          {t('operations.insight.dialogDelete.confirm.title')}
        </TitlePage>
        <p className="mb-6 font-jakarta text-neutral-300 text-sm leading-6">
          {t('operations.insight.dialogDelete.confirm.description')}
        </p>
        <div className="flex h-10 w-full gap-4">
          <Button
            className="h-10 w-full rounded-lg"
            onClick={() => setIsOpenConfirmationOrder(false)}
          >
            {t('operations.insight.dialogDelete.confirm.goBack')}
          </Button>
        </div>
      </ModalInsights>
    </>
  );
}

function ModalInsights({
  open,
  className,
  children,
}: React.ComponentProps<'div'> & { open: string | null | boolean }) {
  return (
    <>
      <div
        className={cx(
          'fixed inset-0 z-10 bg-neutral-1000 opacity-50',
          open ? '' : 'hidden',
        )}
      />
      <div
        className={cx(
          'fixed inset-0 z-20 flex items-center justify-center ',
          open ? '' : 'hidden',
        )}
      >
        <div
          className={cx(
            'z-50 flex max-h-[672px] min-h-60 w-4/5 min-w-[600px] max-w-[910px] flex-col items-center justify-center rounded-2xl border border-neutral-500 bg-neutral-1000 px-6 py-10 text-center shadow-2xl',
            className,
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}
