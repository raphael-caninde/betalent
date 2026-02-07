import * as fs from 'fs'
import * as XLSX from 'xlsx'
import { randomUUID } from 'node:crypto'
XLSX.set_fs(fs)

export default function(scope) {
  return async function usersReportsBuilder(usersData) {
    try {
      const version0 = '1.0.0'
      const version1 = '1.0.1'
      const version2 = '1.0.2'
      const headersV0 = [
        'id',
        'nome',
        'email',
        'telefone',
        'último acesso',
        'Qual é o seu nível de experiência com marketing digital?',
        'Qual tipo de produto ou serviço você vai cadastrar no Clickmax agora?',
        'Qual é o nicho ou segmento do seu produto ou serviço?',
        'Em que estágio seu projeto ou produto está no momento?',
      ]
      const headersV1 = [
        'id',
        'nome',
        'email',
        'telefone',
        'último acesso',
        'Você já tem um produto para vender?',
        'O que você vende ou ainda deseja vender online? (Você pode escolher mais de uma opção)',
        'Quanto você já faturou com Marketing digital até hoje?',
        'Para vender seus produtos online (pensando em todos os processos: De construir a página até automatizar mensagens de e-mail que você envia aos seus clientes) quais plataformas você utiliza?',
        'Das plataformas que você escolheu anteriormente qual você considera melhor? E por que? (você pode falar sobre mais de uma plataforma)',
        'Quais as funcionalidades você considera indispensáveis dentro de uma plataforma quando se trata de vender um produto online? (Você pode selecionar mais de uma opção)',
        'Qual seu custo mensal médio com Softwares e aplicativos ? (Chatgpt, Hotmart, Wix, Hosgator etc...)',
        'Pensando na sua experiência com plataformas de vendas (Hotmart, Kiwify e outras), quais as suas maiores dificuldades dentro delas?',
        'Qual a sua idade?',
      ]
      const headersV2 = [
        'id',
        'nome',
        'email',
        'telefone',
        'último acesso',
        'Você já tem um produto para vender?',
        'O que você vende ou ainda deseja vender online? (Você pode escolher mais de uma opção)',
        'Quanto você já faturou com Marketing digital até hoje?',
        'Que ferramentas você já usou?',
        'O que você mais precisa agora?',
      ]
      const userRowsV0 = []
      const userRowsV1 = []
      const userRowsV2 = []

      for (const user of usersData) {
        if (user.kyc?.version === version0) {
          const simplifiedKycV0 = await scope.utils.simplifyKyc(version0)
          const translatedKyc = await scope.utils.kycTranslator(
            user.kyc,
            simplifiedKycV0,
          )
          userRowsV0.push({
            user: user.id,
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phone: user.phone,
            lastAccess: user.lastAccess,
            ...translatedKyc,
          })
        }
        if (user.kyc?.version === version1) {
          const simplifiedKycV1 = await scope.utils.simplifyKyc(version1)
          const translatedKyc = await scope.utils.kycTranslator(
            user.kyc,
            simplifiedKycV1,
          )
          userRowsV1.push({
            user: user.id,
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phone: user.phone,
            lastAccess: user.lastAccess,
            ...translatedKyc,
          })
        }
        if (user.kyc?.version === version2) {
          const simplifiedKycV2 = await scope.utils.simplifyKyc(version2)
          const translatedKyc = await scope.utils.kycTranslator(
            user.kyc,
            simplifiedKycV2,
          )
          userRowsV2.push({
            user: user.id,
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phone: user.phone,
            lastAccess: user.lastAccess,
            ...translatedKyc,
          })
        }
      }
      const worksheet1 = XLSX.utils.json_to_sheet(userRowsV0)
      const worksheet2 = XLSX.utils.json_to_sheet(userRowsV1)
      const worksheet3 = XLSX.utils.json_to_sheet(userRowsV2)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet1, 'KYC 1.0.0')
      XLSX.utils.book_append_sheet(workbook, worksheet2, 'KYC 1.0.1')
      XLSX.utils.book_append_sheet(workbook, worksheet3, 'KYC 1.0.2')
      XLSX.utils.sheet_add_aoa(worksheet1, [headersV0], { origin: 'A1' })
      XLSX.utils.sheet_add_aoa(worksheet2, [headersV1], { origin: 'A1' })
      XLSX.utils.sheet_add_aoa(worksheet3, [headersV2], { origin: 'A1' })

      const outputDir = './reports'
      const filePath = `${outputDir}/report${randomUUID()}.xlsx`
      XLSX.writeFile(workbook, filePath, { compression: true })

      return userRowsV0
    } catch (error) {
      scope.error(error, 'Error building users report')
      throw error
    }
  }
}
