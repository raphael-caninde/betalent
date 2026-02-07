import { computed, type Ref } from 'vue'
import type { ServiceOrder } from '~/types/service-order'

export function usePermissions(
  role: Ref<string>,
  serviceOrderData: Ref<ServiceOrder | null>,
  isLoadingUser: Ref<boolean>,
  isFinishedService: Ref<boolean>,
) {
  // Mapeamento que define quais perfis podem atuar em cada etapa
  const stepToRoleMap: Record<string, string[]> = {
    'Etapa 1': ['MAINTENANCE'],
    'Etapa 2': ['OPERATIONAL'],
    'Etapa 3': ['SECURITY_LEADER'],
    'Etapa 4': ['COORDINATION', 'MANAGER'], // Lógica especial para Nível 1/2 e Nível 3
    'Etapa 5': ['SECURITY_TST'],
  }

  // Retorna o nome da etapa atual da Ordem de Serviço
  const currentStepName = computed(() => {
    if (!serviceOrderData.value?.serviceOrderSteps) return null
    const currentStep = serviceOrderData.value.serviceOrderSteps.find((step) => step.isCurrent)
    return currentStep?.step.name ?? null
  })

  // Retorna o nível de criticidade e o status da Ordem de Serviço
  const criticalLevel = computed(() => serviceOrderData.value?.criticalLevel || null)
  const serviceOrderStatus = computed(() => serviceOrderData.value?.status || null)

  // Verifica se o usuário é Administrador
  const isAdministrator = computed(() => role.value === 'ADMINISTRATOR')

  // Verifica se o perfil do usuário corresponde à etapa atual
  const isCurrentUserStep = computed(() => {
    if (!currentStepName.value) return false
    const authorizedRoles = stepToRoleMap[currentStepName.value] || []
    return authorizedRoles.includes(role.value)
  })

  const canPerformAnyAction = computed(() => !isLoadingUser.value && !isFinishedService.value)

  const isCreating = computed(() => !currentStepName.value)
  const isMaintenanceDuringCreationOrStep1 = computed(
    () => role.value === 'MAINTENANCE' && (isCreating.value || currentStepName.value === 'Etapa 1'),
  )
  const isMaintenanceInStep1 = computed(() => role.value === 'MAINTENANCE' && currentStepName.value === 'Etapa 1')
  const isOperationalInStep2 = computed(() => role.value === 'OPERATIONAL' && currentStepName.value === 'Etapa 2')
  const isSecurityLeaderInStep3 = computed(
    () => role.value === 'SECURITY_LEADER' && currentStepName.value === 'Etapa 3',
  )
  const isSecurityTstInStep5 = computed(() => role.value === 'SECURITY_TST' && currentStepName.value === 'Etapa 5')

  // Permissões de edição por seção

  // Permite editar o cabeçalho inicial (campos 1 ao 8) apenas para Manutenção na Etapa 1 ou Administrador
  const canEditInitialHeader = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isMaintenanceDuringCreationOrStep1.value
  })

  // Permite editar descrição e ferramentas (campos 9 e 9.1) para Manutenção/Admin na criação ou Etapa 1, ou Líder de Segurança na Etapa 3
  const canEditDescriptionAndTools = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isMaintenanceDuringCreationOrStep1.value || isSecurityLeaderInStep3.value
  })

  // Permite editar avaliação do equipamento/ambiente (campo 10) apenas para Operacional na Etapa 2 ou Administrador
  const canEditEquipmentEvaluation = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isOperationalInStep2.value
  })

  // Permite editar anexos da operação (campo 11) para Operacional na Etapa 2, Líder de Segurança na Etapa 3 ou Administrador
  const canEditOperationAttachments = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isOperationalInStep2.value || isSecurityLeaderInStep3.value
  })

  // Permite editar anexos a serem utilizados (campo 12) para Manutenção na Etapa 1, Líder de Segurança na Etapa 3 ou Administrador
  const canEditMaintenanceAttachments = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isMaintenanceInStep1.value || isSecurityLeaderInStep3.value
  })

  // Permite editar verificações de segurança (campos 13 a 16) apenas para Segurança TST na Etapa 5 ou Administrador
  const canEditSecurityChecks = computed(() => {
    if (!canPerformAnyAction.value) return false
    const isAllowedByRoleAndStep = isAdministrator.value || isSecurityTstInStep5.value
    const isStatusValid =
      serviceOrderStatus.value !== 'AGUARDANDO ANEXO DE DEVOLUÇÃO' && serviceOrderStatus.value !== 'EM ANDAMENTO'
    return isAllowedByRoleAndStep && isStatusValid
  })

  // Permite editar declaração dos emitentes (campo 17) para Manutenção na Etapa 1, Segurança TST na Etapa 5 ou Administrador
  const canEditEmitterDeclaration = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isMaintenanceInStep1.value || isSecurityTstInStep5.value
  })

  // Permite editar revalidação (campo 18) apenas para Segurança TST e se o status permitir, ou Administrador
  const canEditRevalidation = computed(() => {
    if (!canPerformAnyAction.value || !serviceOrderStatus.value) return false
    const isApproved = !['REPROVADO', 'SUSPENSA', 'EM ANDAMENTO', 'AGUARDANDO APROVAÇÃO'].includes(
      serviceOrderStatus.value,
    )
    return isAdministrator.value || (isApproved && role.value === 'SECURITY_TST')
  })

  // Permite editar baixa/encerramento da PT (campo 19) apenas para Segurança TST na Etapa 5 ou Administrador
  const canEditServiceClosure = computed(() => {
    if (!canPerformAnyAction.value) return false
    const isSecurityTstAllowed = isSecurityTstInStep5.value && serviceOrderStatus.value === 'EM ANDAMENTO'
    return isAdministrator.value || isSecurityTstAllowed
  })

  // Permite editar conhecimento das áreas (campo 20) apenas para Segurança TST na Etapa 5 ou Administrador
  const canEditAreaKnowledge = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isSecurityTstInStep5.value
  })

  // Permite editar executantes envolvidos (campo 21) para Manutenção na Etapa 1, Segurança TST na Etapa 5 ou Administrador
  const canEditExecutants = computed(() => {
    if (!canPerformAnyAction.value) return false
    const isAllowedByRoleAndStep = isAdministrator.value || isMaintenanceInStep1.value || isSecurityTstInStep5.value
    const isStatusValid =
      serviceOrderStatus.value !== 'EM ANDAMENTO' && serviceOrderStatus.value !== 'AGUARDANDO ANEXO DE DEVOLUÇÃO'
    return isAllowedByRoleAndStep && isStatusValid
  })

  //Permite coletar assinatura dos funcionarios participantes apenas na Etapa 5, pelo Segurança TST ou Administrador
  const canSignExecutants = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isSecurityTstInStep5.value
  })

  // Permite adicionar observações (campo 22) para qualquer usuário na sua etapa ou Administrador
  const canAddObservations = computed(() => {
    if (!canPerformAnyAction.value) return false
    return isAdministrator.value || isCurrentUserStep.value
  })

  // Permite editar a devolução de equipamentos para Manutenção na Etapa 5 ou Administrador
  const canEditEquipmentReturn = computed(() => {
    if (!canPerformAnyAction.value) return false
    const isMaintenanceAndPendingReturn =
      role.value === 'MAINTENANCE' && serviceOrderStatus.value === 'AGUARDANDO ANEXO DE DEVOLUÇÃO'
    return isAdministrator.value || isMaintenanceAndPendingReturn
  })

  // Permissão para ações como salvar e aprovar

  // Permite salvar alterações e aprovar (avançar etapa) conforme perfil e etapa
  const canSaveChangesAndApprove = computed(() => {
    if (!canPerformAnyAction.value) return false
    if (serviceOrderStatus.value === 'PRECISA DE REVALIDAÇÃO') return true
    if (isAdministrator.value) return true

    const stepName = currentStepName.value

    switch (stepName) {
      case 'Etapa 1':
        return role.value === 'MAINTENANCE'
      case 'Etapa 2':
        return role.value === 'OPERATIONAL'
      case 'Etapa 3':
        return role.value === 'SECURITY_LEADER'
      case 'Etapa 4': {
        const level = criticalLevel.value || ''
        const isCoordination = role.value === 'COORDINATION' && (level.includes('NÍVEL 1') || level.includes('NÍVEL 2'))
        const isManager = role.value === 'MANAGER' && level.includes('NÍVEL 3')
        return isCoordination || isManager
      }
      case 'Etapa 5':
        return role.value === 'SECURITY_TST'
      default:
        return false
    }
  })

  return {
    isAdministrator,
    canEditInitialHeader,
    canEditDescriptionAndTools,
    canEditEquipmentEvaluation,
    canEditOperationAttachments,
    canEditMaintenanceAttachments,
    canEditSecurityChecks,
    canEditEmitterDeclaration,
    canEditRevalidation,
    canEditServiceClosure,
    canEditAreaKnowledge,
    canEditExecutants,
    canAddObservations,
    canSaveChangesAndApprove,
    canEditEquipmentReturn,
    canSignExecutants,
  }
}

// Função auxiliar para permissões do Anexo C
export function usePermissionsAnexoC(role: Ref<string>, isLoadingUser: Ref<boolean>) {
  const isSecurityTst = computed(() => {
    if (isLoadingUser.value) return false
    return ['SECURITY_TST', 'ADMINISTRATOR'].includes(role.value)
  })

  const isOperacional = computed(() => {
    if (isLoadingUser.value) return false
    return ['OPERATIONAL', 'ADMINISTRATOR'].includes(role.value)
  })

  return {
    isSecurityTst,
    isOperacional,
  }
}
