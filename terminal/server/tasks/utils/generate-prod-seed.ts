import { RoleEnum } from '~/server/types/enums/role.enum'
import { hotServiceQuestionsData } from '../data/hot-service-question'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { coldServiceQuestionsData } from '../data/cold-service-Question'
import { confinedSpaceServiceQuestionsData } from '../data/confined-space-service-question'

export async function generateProdSeed() {
  const db = useDb()
  try {
    await db.transaction().execute(async (trx) => {
      const workspace = await trx
        .insertInto('workspaces')
        .values([{ name: 'Terminal', slug: 'terminal' }])
        .onConflict((oc) => oc.column('slug').doNothing())
        .returning(['id'])
        .executeTakeFirstOrThrow()

      const companies = await trx
        .insertInto('companies')
        .values([
          {
            name: 'Empresa A',
            cnpj: '00.000.000/0001-00',
            phone: '(11) 1111-1111',
            email: 'contato@empresa-a.com',
            description: 'Empresa A de exemplo para desenvolvimento.',
            workspaceId: workspace.id,
          },
          {
            name: 'Empresa B',
            cnpj: '00.000.000/0002-00',
            phone: '(22) 2222-2222',
            email: 'contato@empresa-b.com',
            description: 'Empresa B de exemplo para desenvolvimento.',
            workspaceId: workspace.id,
          },
          {
            name: 'Empresa C',
            cnpj: '00.000.000/0003-00',
            phone: '(33) 3333-3333',
            email: 'contato@empresa-c.com',
            description: 'Empresa C de exemplo para desenvolvimento.',
            workspaceId: workspace.id,
          },
          {
            name: 'GOLD',
            phone: '53999622001',
            email: 'vlbvaz@gmail.com',
            workspaceId: workspace.id,
            description: 'Eletromecânica',
          },
          {
            name: 'ROSETEC',
            workspaceId: workspace.id,
          },
          {
            name: 'Gocil',
            workspaceId: workspace.id,
          },
          {
            name: 'LP Andaime',
            workspaceId: workspace.id,
          },
          {
            name: 'M. Santos',
            workspaceId: workspace.id,
          },
          {
            name: 'Vanim',
            workspaceId: workspace.id,
          },
          {
            name: 'Granel RG',
            workspaceId: workspace.id,
          },
        ])
        .onConflict((oc) => oc.column('cnpj').doNothing())
        .returning(['id', 'name'])
        .execute()

      const granelCompany = companies.find((company) => company.name === 'Granel RG')

      await trx
        .insertInto('roles')
        .values([
          { name: RoleEnum.MAINTENANCE },
          { name: RoleEnum.OPERATIONAL },
          { name: RoleEnum.SECURITY_LEADER },
          { name: RoleEnum.SECURITY_TST },
          { name: RoleEnum.COORDINATION },
          { name: RoleEnum.ADMINISTRATOR },
          { name: RoleEnum.MANAGER },
        ])
        .onConflict((oc) => oc.column('name').doNothing())
        .execute()

      const [adminRole] = await trx.selectFrom('roles').selectAll().where('name', '=', RoleEnum.ADMINISTRATOR).execute()

      const email = 'admin@odfjellterminals.com.br'
      const password = '123456aB!'
      const name = 'Admin User'

      const [employee] = await trx
        .insertInto('employees')
        .values([
          {
            name,
            email,
            registration: 'admin-geral',
            companyId: granelCompany?.id,
            jobTitle: 'Administrador Geral',
            workspaceId: workspace.id,
          },
        ])
        .onConflict((oc) => oc.column('email').doNothing())
        .returning(['id'])
        .execute()

      try {
        const { user } = await auth.api.signUpEmail({
          body: {
            name,
            email,
            password,
          },
        })

        await trx
          .updateTable('users')
          .set({
            employeeId: employee.id,
            roleId: adminRole.id,
          })
          .where('id', '=', user.id)
          .execute()

        await trx
          .insertInto('workspaceMembers')
          .values({
            userId: user.id,
            workspaceId: workspace.id,
            role: 'OWNER',
          })
          .onConflict((oc) => oc.columns(['userId', 'workspaceId']).doNothing())
          .execute()
      } catch (err) {
        if (!(err instanceof Error && err.message.includes('User already exists'))) {
          throw err
        }
      }

      // Inserir usuáriosystem

      await trx
        .insertInto('employees')
        .values([
          {
            id: crypto.randomUUID(),
            name: 'system',
            email: 'system@terminal.localhost',
            registration: 'system',
            companyId: granelCompany?.id,
            jobTitle: 'System',
            deletedAt: new Date(), // delete logico para não aparecer na listagem
          },
        ])
        .onConflict((oc) => oc.column('email').doNothing())
        .execute()

      await trx
        .insertInto('activities')
        .values([
          { name: 'Planejada Interna', expireTime: 72 },
          { name: 'Planejada Externa', expireTime: 120 },
          { name: 'Equipamento de Segurança', expireTime: 72 },
          { name: 'Corretiva', expireTime: 0 },
          { name: 'Atividade Antecipada', expireTime: 0 },
        ])
        .onConflict((oc) => oc.column('name').doNothing())
        .execute()

      await trx
        .insertInto('steps')
        .values([
          { name: 'Etapa 1', description: 'Manutenção', order: 1 }, // não tem dueDay, pois é a primeira etapa
          { name: 'Etapa 2', description: 'Operacional', order: 2, dueDay: 'quarta-feira' },
          { name: 'Etapa 3', description: 'Segurança-Líder', order: 3, dueDay: 'quinta-feira' },
          { name: 'Etapa 4', description: 'Coordenação/Gerência', order: 4, dueDay: 'sexta-feira' },
          { name: 'Etapa 5', description: 'Segurança–TST', order: 5 }, // não tem dueDay, pois  é a etapa de execução
        ])
        .onConflict((oc) => oc.column('name').doNothing())
        .execute()

      const employeesData = [
        {
          name: 'Antonio Carlos Noba de Souza',
          email: 'antonio.noba@odfjellterminals.com.br',
          registration: '3071',
          companyId: granelCompany?.id,
          jobTitle: 'Supervisor de Segurança do Trabalho e Meio Ambiente',
          workspaceId: workspace.id,
        },
        {
          name: 'RAGNER LUIS CONCEIÇÃO MACEDO',
          email: 'ragner.macedo@odfjellterminals.com.br',
          registration: '5142',
          jobTitle: 'SUPERVISOR DE MANUTENÇÃO',
          workspaceId: workspace.id,
        },
        {
          name: 'TEDI RABELLO DOS SANTOS',
          email: 'tedi.rabello@odfjellterminals.com.br',
          registration: '4912',
          companyId: granelCompany?.id,
          jobTitle: 'PLANEJADOR DE MANUTENÇÃO',
          workspaceId: workspace.id,
        },
        {
          name: 'PAULO RENATO DE ARAUJO LEMOS',
          email: 'paulo.lemos@odfjellterminals.com.br',
          registration: '3065',
          companyId: granelCompany?.id,
          jobTitle: 'MECÂNICO COORDENADOR EQUIPE III',
          workspaceId: workspace.id,
        },
        {
          name: 'UBIRAJARA DE OLIVEIRA JUNIOR',
          email: 'ubirajara.oliveira@odfjellterminals.com.br',
          registration: '3808',
          companyId: granelCompany?.id,
          jobTitle: 'ELETRICISTA COORDENADOR EQUIPE III',
          workspaceId: workspace.id,
        },
        {
          name: 'FABIO RAMOS FARIAS',
          email: 'fabio.farias@odfjellterminals.com.br',
          registration: '4254',
          companyId: granelCompany?.id,
          jobTitle: 'TÉCNICO SEGURANÇA DO TRABALHO III',
          workspaceId: workspace.id,
        },
        {
          name: 'EZEQUEL DE AZAMBUJA FRONER',
          email: 'ezequiel.froner@odfjellterminals.com.br',
          registration: '5131',
          companyId: granelCompany?.id,
          jobTitle: 'TÉCNICO SEGURANÇA DO TRABALHO I',
          workspaceId: workspace.id,
        },
        {
          name: 'RONALDO MARTINS LEMOS',
          email: 'ronaldo.lemos@odfjellterminals.com.br',
          registration: '5144',
          companyId: granelCompany?.id,
          jobTitle: 'TÉCNICO SEGURANÇA DO TRABALHO II',
          workspaceId: workspace.id,
        },
      ]

      await trx
        .insertInto('employees')
        .values(employeesData)
        .onConflict((oc) => oc.column('email').doNothing())
        .returning(['id', 'email'])
        .execute()

      const areas = await trx
        .insertInto('areas')
        .values([
          {
            name: 'TQ-0001',
            workspaceId: workspace.id,
            latitude: '0.6316259752148712',
            longitude: '0.06366822726745064',
          },
          {
            name: 'TQ-0002',
            workspaceId: workspace.id,
            latitude: '0.7357839325670525',
            longitude: '0.06366822726745064',
          },
          {
            name: 'TQ-0003',
            workspaceId: workspace.id,
            latitude: '0.838744672018634',
            longitude: '0.06530080468010839',
          },
          {
            name: 'TQ-0004',
            workspaceId: workspace.id,
            latitude: '0.5947298960706131',
            longitude: '0.228558545945884',
          },
          {
            name: 'TQ-0005',
            workspaceId: workspace.id,
            latitude: '0.6555703332268669',
            longitude: '0.23182370077119951',
          },
          {
            name: 'TQ-0008',
            workspaceId: workspace.id,
            latitude: '0.720981952510113',
            longitude: '0.2840661779762477',
          },
          {
            name: 'TQ-0007',
            workspaceId: workspace.id,
            latitude: '0.5957094381968776',
            longitude: '0.2840661779762477',
          },
          {
            name: 'TQ-0006',
            workspaceId: workspace.id,
            latitude: '0.7202200998592553',
            longitude: '0.23019112335854175',
          },
          {
            name: 'TQ-0010',
            workspaceId: workspace.id,
            latitude: '0.5897233486938787',
            longitude: '0.3640624711964778',
          },
          {
            name: 'TQ-0011',
            workspaceId: workspace.id,
            latitude: '0.6304287573142714',
            longitude: '0.36569504860913554',
          },
          {
            name: 'TQ-0012',
            workspaceId: workspace.id,
            latitude: '0.6742904543867214',
            longitude: '0.36569504860913554',
          },
          {
            name: 'Pátio de Bombas II',
            workspaceId: workspace.id,
            latitude: '0.5385694937713468',
            longitude: '0.26447524902435465',
          },
        ])
        .onConflict((oc) => oc.columns(['name', 'workspaceId']).doNothing())
        .returning(['id'])
        .execute()

      await trx
        .insertInto('confinedSpaces')
        .values([
          { name: 'Tanque - BACIA 01', tag: 'TQ-0001', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 01', tag: 'TQ-0002', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 01', tag: 'TQ-0003', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0004', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0005', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0006', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0007', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0008', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 02', tag: 'TQ-0009', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0010', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0011', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0012', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0013', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0014', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0015', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 03', tag: 'TQ-0016', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0017', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0018', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0019', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0020', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0021', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0022', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0023', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 04', tag: 'TQ-0024', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 05', tag: 'TQ-0025', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 05', tag: 'TQ-0026', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 05', tag: 'TQ-0027', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 05', tag: 'TQ-0028', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 06', tag: 'TQ-0029', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 06', tag: 'TQ-0030', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 06', tag: 'TQ-0031', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 06', tag: 'TQ-0032', workspaceId: workspace.id },
          { name: 'Poço - BACIA DE UTILIDADES', tag: 'UTQ-0001', workspaceId: workspace.id },
          { name: 'Tanque - BACIA DE UTILIDADES', tag: 'UTQ-0003', workspaceId: workspace.id },
          { name: 'Tanque - BACIA DE UTILIDADES', tag: 'UTQ-0004', workspaceId: workspace.id },
          { name: 'Tanque - BACIA DE UTILIDADES', tag: 'UTQ-0005', workspaceId: workspace.id },
          { name: 'Tanque - BACIA DE UTILIDADES', tag: 'UTQ-0006', workspaceId: workspace.id },
          { name: 'Tanque - AO LADO DAS BOMBAS DE INCÊNDIO', tag: 'UTQ-0007', workspaceId: workspace.id },
          { name: 'Tanque - AO LADO/ SUBESTAÇÃO DE ENTRADA', tag: 'UTQ-0008', workspaceId: workspace.id },
          { name: 'Tanque - ENTRE A BACIA VI E FUNDOS LAGOA', tag: 'UTQ-0010', workspaceId: workspace.id },
          { name: 'Galeria - BR 392', tag: 'GALERIA 1', workspaceId: workspace.id },
          { name: 'Galeria - RUA ENTRE AMONIASUL E TRANSPETRO', tag: 'GALERIA 2', workspaceId: workspace.id },
          { name: 'Galeria - ENTRE O PB 05 E PB 07', tag: 'GALERIA 3', workspaceId: workspace.id },
          { name: 'Galeria - ENTRE O PB 06 E LATERAL SEDAI', tag: 'GALERIA 4', workspaceId: workspace.id },
          { name: 'Balança - EM FRENTE AO PREDIO ADM E BACIA 02', tag: 'GALERIA 5', workspaceId: workspace.id },
          { name: 'Tanque - BACIA DE UTILIDADES', tag: 'UTQ-0002', workspaceId: workspace.id },
          {
            name: "Caixa d'água - AO LADO DO DEPÓSITO TEMPORÁRIO DE RESÍDUOS",
            tag: 'CDA-0004',
            workspaceId: workspace.id,
          },
          { name: 'Galeria - ABAIXO DA PLATAFORMA III', tag: 'GALERIA 6', workspaceId: workspace.id },
          { name: 'Sistema de Controle de Vapores - FUNDOS TERMINAL', tag: 'COMBUSTOR', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 07', tag: 'TQ-0033', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 07', tag: 'TQ-0034', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 07', tag: 'TQ-0035', workspaceId: workspace.id },
          { name: 'Poço - LATERAL BACIA VII', tag: 'UTQ-0026', workspaceId: workspace.id },
          { name: "Caixa d'água - PRÉDIO ADM", tag: 'CDA-0002', workspaceId: workspace.id },
          { name: "Caixa d'água - PRÉDIO ADM", tag: 'CDA-0003', workspaceId: workspace.id },
          { name: "Caixa d'água - LATERAL PB I", tag: 'CDA-0006', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0036', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0037', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0038', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0039', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0040', workspaceId: workspace.id },
          { name: 'Tanque - BACIA 08', tag: 'TQ-0041', workspaceId: workspace.id },
          { name: 'Tanque - UTILIDADES', tag: 'VERIFICAR', workspaceId: workspace.id },
        ])
        .execute()

      // Insert questions for "Trabalho Serviço a Quente"
      await trx
        .insertInto('questions')
        .values(
          hotServiceQuestionsData.map((q) => ({
            question: q.question,
            sectionType: q.sectionType,
            servicesType: ServiceTypeEnum.A_QUENTE,
            actionHandler: q.actionHandler || null,
            hasManualEntry: q.hasManualEntry || false,
          })),
        )
        .execute()

      // Insert questions for "Trabalho Serviço a Frio"
      await trx
        .insertInto('questions')
        .values(
          coldServiceQuestionsData.map((q) => ({
            question: q.question,
            sectionType: q.sectionType,
            servicesType: ServiceTypeEnum.A_FRIO,
            actionHandler: q.actionHandler || null,
            hasManualEntry: q.hasManualEntry || false,
          })),
        )
        .execute()

      // Insert questions for "Permissão de espaço confinado"
      await trx
        .insertInto('questions')
        .values(
          confinedSpaceServiceQuestionsData.map((q) => ({
            question: q.question,
            sectionType: q.sectionType,
            servicesType: ServiceTypeEnum.ESPACO_CONFINADO,
            actionHandler: q.actionHandler || null,
            hasManualEntry: q.hasManualEntry || false,
          })),
        )
        .execute()

      return { result: { message: 'Seeds created successfully' } }
    })
    return { result: { message: 'Seeds created successfully' } }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
