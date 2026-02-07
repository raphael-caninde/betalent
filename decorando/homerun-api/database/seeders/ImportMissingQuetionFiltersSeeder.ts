/* eslint-disable camelcase */
import Database from '@ioc:Adonis/Lucid/Database'
import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'

export default class extends BaseSeeder {
  public async run() {
    const legacyDatabase = Database.connection('legacyLocal')

    let database = await Database.transaction({
      isolationLevel: 'read uncommitted',
    })

    await legacyDatabase.rawQuery(
      "SET GLOBAL sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''));"
    )

    const legacyDisciplines = await legacyDatabase.from('disciplina')
    const legacyMatters = await legacyDatabase.from('assunto')
    const legacySubmatters = await legacyDatabase.from('sub_assunto')

    for (const legacyDiscipline of legacyDisciplines) {
      const discipline = await database.from('disciplines').where('id', legacyDiscipline.id)
      if (discipline.length === 0) {
        await database.insertQuery().table('disciplines').insert({
          id: legacyDiscipline.id,
          name: legacyDiscipline.nome,
          position: legacyDiscipline.id,
        })
      } else {
        await database
          .from('disciplines')
          .where('id', legacyDiscipline.id)
          .update({ position: legacyDiscipline.id })
      }
    }

    for (const legacyMatter of legacyMatters) {
      const matter = await database.from('matters').where('id', legacyMatter.id)
      const discipline = await database
        .from('disciplines')
        .where('id', legacyMatter.id_disciplina)
        .first()
      if (matter.length === 0 && discipline) {
        const matterPosition = await database
          .from('matters')
          .where('discipline_id', legacyMatter.id_disciplina)
          .orderBy('position', 'desc')
          .first()
        await database
          .insertQuery()
          .table('matters')
          .insert({
            id: legacyMatter.id,
            name: legacyMatter.nome,
            discipline_id: legacyMatter.id_disciplina,
            position: matterPosition ? matterPosition.position + 1 : 1,
          })
      }
    }

    database.commit()
    database = await Database.transaction({
      isolationLevel: 'read uncommitted',
    })

    for (const legacySubmatter of legacySubmatters) {
      const submatter = await database.from('sub_matters').where('id', legacySubmatter.id)
      const matter = await database.from('matters').where('id', legacySubmatter.id_assunto).first()
      if (submatter.length === 0 && matter) {
        const submatterPosition = await database
          .from('sub_matters')
          .where('matter_id', legacySubmatter.id_assunto)
          .orderBy('position', 'desc')
          .first()
        await database
          .insertQuery()
          .table('sub_matters')
          .insert({
            id: legacySubmatter.id,
            name: legacySubmatter.nome,
            matter_id: legacySubmatter.id_assunto,
            position: submatterPosition ? submatterPosition.position + 1 : 1,
          })
      }
    }

    const duplicatedSubmatters = (
      await legacyDatabase
        .from('pergunta_subassunto')
        .select('pergunta_subassunto.id_pergunta', 'pergunta_subassunto.id_subssunto')
        .groupBy('pergunta_subassunto.id_pergunta')
        .havingRaw('COUNT(pergunta_subassunto.id_pergunta) > 1')
    ).map((row) => row.id_pergunta)

    const duplicatedMatters = (
      await legacyDatabase
        .from('pergunta_assunto')
        .select('pergunta_assunto.id_pergunta')
        .groupBy('pergunta_assunto.id_pergunta')
        .havingRaw('COUNT(pergunta_assunto.id_pergunta) > 1')
    ).map((row) => row.id_pergunta)

    const duplicatedDisciplines = (
      await legacyDatabase
        .from('pergunta_disciplina')
        .select('pergunta_disciplina.id_pergunta')
        .groupBy('pergunta_disciplina.id_pergunta')
        .havingRaw('COUNT(pergunta_disciplina.id_pergunta) > 1')
    ).map((row) => row.id_pergunta)

    const legacySubmattersDuplicates = await legacyDatabase
      .from('pergunta_subassunto')
      .select('pergunta_subassunto.id_pergunta', 'pergunta_subassunto.id_subssunto')
      .whereIn('id_pergunta', duplicatedSubmatters)
      .groupBy('pergunta_subassunto.id_pergunta', 'pergunta_subassunto.id_subssunto')

    for (const legacySubmatter of legacySubmattersDuplicates) {
      const questionsSubmatters = await database
        .from('question_sub_matters')
        .where('question_id', legacySubmatter.id_pergunta)
        .where('sub_matter_id', legacySubmatter.id_subssunto)

      const submatter = await database
        .from('sub_matters')
        .where('id', legacySubmatter.id_subssunto)
        .first()

      const question = await database
        .from('questions')
        .where('id', legacySubmatter.id_pergunta)
        .first()

      if (questionsSubmatters.length === 0 && submatter && question) {
        const submatterPosition = await database
          .from('question_sub_matters')
          .where('sub_matter_id', legacySubmatter.id_subssunto)
          .orderBy('position', 'desc')
          .first()

        await database
          .insertQuery()
          .table('question_sub_matters')
          .insert({
            question_id: legacySubmatter.id_pergunta,
            sub_matter_id: legacySubmatter.id_subssunto,
            position: submatterPosition ? submatterPosition.position + 1 : 1,
          })
      }
    }

    const legacyMattersDuplicates = await legacyDatabase
      .from('pergunta_assunto')
      .select('pergunta_assunto.id_pergunta', 'pergunta_assunto.id_assunto')
      .whereIn('id_pergunta', duplicatedMatters)
      .groupBy('pergunta_assunto.id_pergunta', 'pergunta_assunto.id_assunto')

    for (const legacyMatter of legacyMattersDuplicates) {
      const submatters = (
        await database.from('sub_matters').where('matter_id', legacyMatter.id_assunto)
      ).map((row) => row.id)

      const questionsSubmatters = await database
        .from('question_sub_matters')
        .where('question_id', legacyMatter.id_pergunta)
        .whereIn('sub_matter_id', submatters)

      const question = await database
        .from('questions')
        .where('id', legacyMatter.id_pergunta)
        .first()

      if (questionsSubmatters.length === 0 && question) {
        const matter = await database.from('matters').where('id', legacyMatter.id_assunto).first()

        const submatterExist = await database
          .from('sub_matters')
          .whereLike('name', `Assunto - ${matter.name}`)
          .first()

        if (!submatterExist) {
          const submatterPosition = await database
            .from('sub_matters')
            .where('matter_id', legacyMatter.id_assunto)
            .orderBy('position', 'desc')
            .first()

          await database
            .insertQuery()
            .table('sub_matters')
            .insert({
              name: `Assunto - ${matter.name}`,
              matter_id: legacyMatter.id_assunto,
              position: submatterPosition ? submatterPosition.position + 1 : 1,
            })
        }

        const submatter = await database
          .from('sub_matters')
          .whereLike('name', `Assunto - ${matter.name}`)
          .first()

        const submatterPosition = await database
          .from('question_sub_matters')
          .where('sub_matter_id', submatter.id)
          .orderBy('position', 'desc')
          .first()

        await database
          .insertQuery()
          .table('question_sub_matters')
          .insert({
            question_id: legacyMatter.id_pergunta,
            sub_matter_id: submatter.id,
            position: submatterPosition ? submatterPosition.position + 1 : 1,
          })
      }
    }

    const legacyDisciplinesDuplicates = await legacyDatabase
      .from('pergunta_disciplina')
      .select('pergunta_disciplina.id_pergunta', 'pergunta_disciplina.id_disciplina')
      .whereIn('id_pergunta', duplicatedDisciplines)
      .groupBy('pergunta_disciplina.id_pergunta', 'pergunta_disciplina.id_disciplina')

    for (const legacyDiscipline of legacyDisciplinesDuplicates) {
      const matters = (
        await database.from('matters').where('discipline_id', legacyDiscipline.id_disciplina)
      ).map((row) => row.id)

      const submatters = (await database.from('sub_matters').whereIn('matter_id', matters)).map(
        (row) => row.id
      )

      const questionsSubmatters = await database
        .from('question_sub_matters')
        .where('question_id', legacyDiscipline.id_pergunta)
        .whereIn('sub_matter_id', submatters)

      const question = await database
        .from('questions')
        .where('id', legacyDiscipline.id_pergunta)
        .first()

      if (questionsSubmatters.length === 0 && question) {
        const discipline = await database
          .from('disciplines')
          .where('id', legacyDiscipline.id_disciplina)
          .first()

        if (discipline) {
          const submatterExist = await database
            .from('sub_matters')
            .whereLike('name', `Assunto - ${discipline.name}`)
            .first()

          if (!submatterExist) {
            const matterPosition = await database
              .from('matters')
              .where('discipline_id', legacyDiscipline.id_disciplina)
              .orderBy('position', 'desc')
              .first()

            await database
              .insertQuery()
              .table('matters')
              .insert({
                name: `Disciplina - ${discipline.name}`,
                discipline_id: legacyDiscipline.id_disciplina,
                position: matterPosition ? matterPosition.position + 1 : 1,
              })

            const matter = await database
              .from('matters')
              .whereLike('name', `Disciplina - ${discipline.name}`)
              .first()

            await database
              .insertQuery()
              .table('sub_matters')
              .insert({
                name: `Assunto - ${discipline.name}`,
                matter_id: matter.id,
                position: 1,
              })
          }
          const submatter = await database
            .from('sub_matters')
            .whereLike('name', `Assunto - ${discipline.name}`)
            .first()

          const submatterPosition = await database
            .from('question_sub_matters')
            .where('sub_matter_id', submatter.id)
            .orderBy('position', 'desc')
            .first()

          await database
            .insertQuery()
            .table('question_sub_matters')
            .insert({
              question_id: legacyDiscipline.id_pergunta,
              sub_matter_id: submatter.id,
              position: submatterPosition ? submatterPosition.position + 1 : 1,
            })
        }
      }
    }
    database.commit()
  }
}
