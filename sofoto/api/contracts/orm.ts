declare module '@ioc:Adonis/Lucid/Orm' {
  interface ModelQueryBuilderContract<Model extends LucidModel, Result = InstanceType<Model>> {
    /**
     * Return the first matching row or throw a NotFoundException, use only in __controllers__.
     * Outside of a controller, prefer `.findOrFail()`.
     */
    firstOrNotFound(): Promise<Result>
    inactivate(column?: string): Promise<void>
    activate(column?: string): Promise<void>
  }
}
