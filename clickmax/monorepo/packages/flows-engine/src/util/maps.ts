/**
 * Um mapa de instâncias para o estado que deve ser mesclado antes de seguir para o próximo step.
 */
export class InstancesToMergeStateMap extends Map<
  /* instanceId */ string,
  Partial<KyselyTypes.FlowsInstanceState>
> {}

/**
 * Um mapa duplo com suporte para agendar múltiplas instâncias de um step
 * com um delay específico.
 *
 * Use `0` para agendar imediatamente.
 */
export class InstancesToScheduleMap extends Map<
  /* delay */ number | Date,
  Map</* stepId */ string, /* instanceIds */ string[]>
> {
  /**
   * Retorna o ID de todas as instancias, indiferente da nextStepId
   */
  *getInstanceIds() {
    for (const step of this.values()) {
      for (const instanceIds of step.values()) {
        yield* instanceIds
      }
    }
  }

  /**
   * Adiciona instâncias para serem agendadas
   */
  setInstances(stepId: string, delay: number | Date, ...instanceIds: string[]) {
    const delayMap = this.get(delay)

    if (!delayMap) {
      this.set(delay, new Map([[stepId, instanceIds]]))
      return
    }

    const instanceToContinue = delayMap.get(stepId)

    if (!instanceToContinue) {
      delayMap.set(stepId, instanceIds)
      return
    }

    instanceToContinue.push(...instanceIds)
  }
}
