import type { EditorKyselyDb } from '@clickmax/models/editor'

export class ContentVersionService {
  constructor(private editorDb: EditorKyselyDb) {}

  async listVersions(pageId: string) {
    const content = await this.editorDb
      .selectFrom('Pages')
      .innerJoin('Contents', 'Pages.contentId', 'Contents.id')
      .select(['Contents.id'])
      .where('Pages.id', '=', pageId)
      .executeTakeFirstOrThrow()

    return await this.editorDb
      .selectFrom('ContentVersions')
      .selectAll()
      .where('contentId', '=', content.id)
      .orderBy('createdAt', 'desc')
      .execute()
  }

  async getVersion(versionId: string) {
    return await this.editorDb
      .selectFrom('ContentVersions')
      .selectAll()
      .where('id', '=', versionId)
      .executeTakeFirstOrThrow()
  }

  async changeContentVersion(versionId: string, pageId: string) {
    // Buscar ID do conteúdo associado à página
    const { id: contentId } = await this.editorDb
      .selectFrom('Pages')
      .innerJoin('Contents', 'Pages.contentId', 'Contents.id')
      .select(['Contents.id'])
      .where('Pages.id', '=', pageId)
      .executeTakeFirstOrThrow()

    // Buscar modelo da versão a ser restaurada
    const { model } = await this.editorDb
      .selectFrom('ContentVersions')
      .select(['model'])
      .where('id', '=', versionId)
      .where('contentId', '=', contentId)
      .executeTakeFirstOrThrow()

    // Buscar todas as versões ordenadas da mais antiga para a mais recente
    const versions = await this.editorDb
      .selectFrom('ContentVersions')
      .select(['id'])
      .where('contentId', '=', contentId)
      .orderBy('createdAt', 'asc')
      .execute()

    // Se houver mais de 9 versões, deletar as mais antigas para manter no máximo 10
    const excess = versions.length - 9
    if (excess > 0) {
      const toDelete = versions.slice(0, excess).map((v) => v.id)
      await this.editorDb.deleteFrom('ContentVersions').where('id', 'in', toDelete).execute()
    }

    // Inserir nova versão com o modelo restaurado
    await this.editorDb
      .insertInto('ContentVersions')
      .values({
        contentId,
        model,
      })
      .executeTakeFirstOrThrow()

    // Atualizar a pagina com o modelo restaurado
    await this.editorDb
      .updateTable('Contents')
      .set({
        model,
      })
      .where('id', '=', contentId)
      .executeTakeFirstOrThrow()
    return true
  }

  async deleteVersion(versionId: string) {
    const version = await this.editorDb
      .selectFrom('ContentVersions')
      .select('contentId')
      .where('id', '=', versionId)
      .executeTakeFirstOrThrow()

    await this.editorDb
      .deleteFrom('ContentVersions')
      .where('contentId', '=', version.contentId)
      .where('id', '=', versionId)
      .executeTakeFirstOrThrow()

    return true
  }
}
