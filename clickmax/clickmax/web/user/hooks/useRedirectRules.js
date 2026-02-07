'use client'

import { currentVersion } from '@clickmax/config/kyc'
import { globalActions } from '@/store'

// REGRAS GERAIS DE REDIRECT APÓS O LOGIN DO USUÁRIO. (Ordem de prioridade)
// * Foi definido provisóriamente a abertura de um modal de alerta quando for realizado o login. (20/12/2024)
// First rule: Todo usuário fará o questionário do KYC na versão atual. A verificação dessa regra ocorrerá tanto ao fazer login quanto no acesso a /welcome.
// Second rule: Se o usuário tiver o plano "OUTSIDER", deverá verificar se possuí seller cadastrado para:
//   I.  Caso tenha seller cadastrado, será redirecionado para a dashboard do projeto de Afiliado.
//   II. Caso não tenha seller cadastrado, será redirecionado para a tela de cadastro do seller ("/seller").
// Third Rule: Se o usuário for isMifge e possuir projeto de Afiliado será direcionado para a seção "Seja Nosso Sócio" ("/partner").
// Fourth Rule: Os demais casos serão sempre encaminhados para /Welcome.

export default async function useRedirectRules (profile) {
  // whatsapp habiltiado novamente, contudo convém manter provisoriamente o código até estar estável. 24/01/2025
  // const isModalAlertContactHidden = sessionStorage.getItem('hideModalAlertContact')

  // if (!isModalAlertContactHidden && isModalAlertContactHidden !== 'true') {
  //   globalActions.modal.open({ id: Modals.ALERT_CONTACT_MODAL })
  // }

  if (
    !profile?.user?.kyc?.version ||
    profile?.user?.kyc?.version !== currentVersion
  ) {
    return '/kyc'
  }

  try {
    const { response: projectResponse } = await globalActions.project.show({
      projectSlug: profile?.user?.uxAssociatesProject,
    })
    const { response: sellerResponse } = await globalActions.seller.getSeller()

    if (
      profile.access?.features?.plan_type === 'outsider' &&
      projectResponse?.id
    ) {
      if (Object.keys(sellerResponse || {}).length) {
        return `/projects/${profile?.user?.uxAssociatesProject}/edit/dashboard`
      } else {
        return '/seller'
      }
    }

    if (profile?.user?.isMifge && projectResponse?.id) {
      return '/partner'
    }

    return '/welcome'
  } catch (error) {
    return '/welcome'
  }
}
