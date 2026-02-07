export const pt = {
  auth: {
    card1: {
      description: 'Otimize todas as verticais do agro',
    },
    card2: {
      description: 'Insights com base em dados',
    },
    card3: {
      description: 'Aumente a eficiência do seu negócio',
    },
    title: 'Decisões mais rápidas. Resultados maiores.',
    login: {
      title: 'Login',
      emailInput: {
        label: 'E-mail',
        placeholder: 'Insira o e-mail',
      },
      passwordInput: {
        label: 'Senha',
        placeholder: 'Insira a senha',
      },
      rememberMe: 'Lembrar-me',
      forgotPassword: 'Esqueceu a senha?',
      loginButton: 'Entrar',
      doNotHaveAccount: 'Não tem uma conta?',
      createAccount: 'Crie agora',
      accessWith: 'Ou, acesse com',
      google: 'Google',
      apple: 'Apple',
    },
    register: {
      title: 'Cadastrar',
      nameInput: {
        label: 'Nome completo',
        placeholder: 'Insira o nome',
      },
      emailInput: {
        label: 'E-mail',
        placeholder: 'Insira o e-mail',
      },
      passwordInput: {
        label: 'Senha',
        placeholder: 'Insira a senha',
      },
      registerButton: 'Cadastrar',
      acceptNewsFromTuring: 'Aceito receber novidades do Turing',
    },
    updatePassword: {
      title: 'Nova senha',
      description:
        'Crie uma nova senha que seja segura e exclusiva. Ela deve ter no mínimo 8 caracteres e ao menos uma letra maiúscula, um número e um caractere especial',
      passwordInput: {
        label: 'Senha',
        placeholder: 'Insira a senha',
        securityLevel:
          'O nível de segurança da senha escolhida é baixo. Use uma combinação de letras, números e símbolos para torná-la mais forte.',
      },
      confirmPasswordInput: {
        label: 'Confirme a nova senha',
        placeholder: 'Confirme a nova senha',
      },
      updateButton: 'Atualizar senha',
      cancelButton: 'Cancelar',
      emailSentModal: {
        title: 'E-mail enviado!',
        description:
          'Enviamos um e-mail para recuperação da sua senha. Verifique sua caixa de entrada e siga as instruções.',
        resetButton: 'Redefinir',
      },
      resetPasswordModal: {
        title: 'Redefinição de senha',
        description:
          'Insira o endereço de email associado à sua conta. Enviaremos um link para redefinição da senha.',
        emailInput: {
          label: 'E-mail',
          placeholder: 'Insira o e-mail',
        },
        sendButton: 'Enviar',
        cancelButton: 'Cancelar',
        resetPasswordWithPhone: 'Redefinir senha via número de telefone',
      },
      updatedPasswordModal: {
        title: 'Senha atualizada',
        description:
          'Sua senha foi atualizada com sucesso! Mantenha-a em segurança e não a compartilhe com ninguém.',
        loginButton: 'Entrar',
      },
    },
    validations: {
      emptyField: 'Por favor, preencha todos os campos corretamente.',
      emailInvalid: 'E-mail inválido.',
      emailDoesNotExist:
        'Desculpe, não conseguimos encontrar uma conta com esse e-mail.',
      passwordInvalid: 'A senha deve ter pelo menos 8 caracteres.',
      passwordMissingLowercase:
        'A senha deve conter pelo menos uma letra minúscula.',
      passwordMissingNumber: 'A senha deve conter pelo menos um número.',
      passwordMissingSpecialCharacter:
        'A senha deve conter pelo menos um caractere especial.',
      wrongPassword: 'Senha incorreta.',
      requiredPermission: 'Selecione uma permissão',
    },
  },
  termsAndPolicies: {
    title:
      'Estou de acordo com os <terms>{{terms}}</terms> e \n <policies>{{policies}}</policies> do Turing',
    terms: 'Termos de uso',
    and: 'e',
    policies: 'Políticas de privacidade',
    termsPageTitle: 'Termos e condições gerais de uso do aplicativo Turing',
    policiesPageTitle: 'Política de privacidade de uso do aplicativo Turing',
  },
  sidebarMainMenu: {
    operations: 'Operações',
    orders: 'Ordens',
    reports: 'Reports',
    financial: 'Financeiro',
    aiChat: 'Chat AI',
    userManagement: 'Gestão de usuários',
    profile: 'Perfil',
    settings: 'Configurações',
    logout: 'Log out',
  },
  offline: {
    title: 'Conecte-se à Internet',
    description: 'Você está off-line. Verifique sua conexão.',
    retryButton: 'Tentar novamente',
    cancelButton: 'Cancelar',
  },
  settings: {
    settingTitle: 'Configurações',
    profile: {
      title: 'Perfil',
      register: {
        nameInput: {
          label: 'Nome completo',
          placeholder: 'Insira seu nome completo',
        },
        emailInput: {
          label: 'E-mail',
          placeholder: 'email@exemplo.com',
        },
        passwordInput: {
          label: 'Senha',
          placeholder: '*******',
        },
        phoneInput: {
          label: 'Telefone',
          placeholder: '(00) 00000-0000',
        },
        changePasswordButton: 'Mudar senha',
        registerButton: 'Salvar',
      },
      validations: {
        name: 'Digite o seu nome',
        email: 'Email inválido',
        phone: 'Telefone inválido',
      },
      toastSuccess: {
        title: 'Perfil atualizado',
        description: 'Seus dados de perfil foram atualizados',
      },
      deleteAccount: {
        title: 'Excluir conta',
        description: 'Tem certeza que deseja excluir sua conta?',
        cancelButton: 'Cancelar',
        toastSuccess: {
          title: 'Conta excluída',
          description: 'Sua conta foi excluída com sucesso',
        },
      },

      changePassword: {
        title: 'Alterar senha',
        currentPassword: {
          label: 'Senha atual',
          placeholder: '*******',
        },
        newPassword: {
          label: 'Nova senha',
          placeholder: '*******',
        },
        confirmPassword: {
          label: 'Confirmar senha',
          placeholder: '*******',
        },
        submitPasswordButton: 'Salvar senha',
        cancelButton: 'Cancelar',
        validations: {
          currentPassword: 'A senha atual é obrigatória.',
          wrongPassword: 'Senha incorreta.',
          newPassword: {
            required: 'A nova senha é obrigatória.',
            min: 'A senha deve ter pelo menos 8 caracteres.',
            missingLowercase:
              'A senha deve conter pelo menos uma letra minúscula.',
            missingUppercase:
              'A senha deve conter pelo menos uma letra maiúscula.',
            missingNumber: 'A senha deve conter pelo menos um número.',
            missingSpecialCharacter:
              'A senha deve conter pelo menos um caractere especial.',
          },
          confirmPassword: {
            required: 'A confirmação de senha é obrigatória.',
            mismatch: 'As senhas não coincidem.',
          },
        },
        successModal: {
          title: 'Senha atualizada',
          description:
            'Sua senha foi atualizada com sucesso! Mantenha-a em segurança e não a compartilhe com ninguém.',
          confirmButton: 'Entendido',
        },
      },
    },
    termsAndPolicies: {
      titlePage: 'Termos',
      description: 'Leia os',
      terms: 'Termos de Uso',
      and: 'e',
      policies: 'Politica de Privacidade.',
    },
  },
  chat: {
    title: 'Chat IA',
    header: {
      title: 'Olá, ',
      subtitle: 'Pronto para transformar\nseus resultados? Vamos começar!',
    },
    askAQuestion: 'Faça uma pergunta',
    answerChatMessage: {
      messageError:
        'Ocorreu um erro ao tentar processar a mensagem. Por favor, tente novamente. Se o erro persistir, entre em contato com o suporte.',
    },
    questions: {
      question1: 'Como o Turing pode ajudar minha empresa?',
      question2: 'Quais os principais pontos de atenção do meu negócio?',
      question3: 'Gerar relatório das nossas operações',
    },
    search: 'Pesquise',
    history: 'Histórico',
    newChat: 'Novo chat',
  },
  operations: {
    title: 'Operações',
    insight: {
      title: 'Insights',
      orderButton: 'Emitir Ordem',
      issueOrder: {
        title: 'Emitir ordem',
        detailTitle: 'Ordem',
        operatorLabel: 'Atribuir operador:',
        operatorPlaceholder: 'Selecione o operador',
        observationLabel: 'Observação:',
        observationPlaceholder: 'Observação...',
        cancel: 'Cancelar',
        issueButton: 'Emitir Ordem',
        deleteEvent: 'Excluir da lista de eventos',
      },
      dropdownButton: {
        details: 'Ver detalhes',
        delete: 'Excluir da lista',
      },
      dialogDelete: {
        title: 'Excluir evento da lista',
        subtitle: 'Tem certeza que deseja excluir o evento da lista?',
        cancel: 'Cancelar',
        deleteEvent: 'Excluir evento',
        confirm: {
          title: 'Ordem Enviada',
          description: 'O operador já recebeu sua nova ordem.',
          goBack: 'Voltar para Insights',
        },
      },
    },
    charts: {
      title: 'Gráficos',
      mixBarChart: {
        title: 'Comparativo de duração de atividades por mês',
      },
      pieChart: {
        title: 'Comparativo de atividades por duração em todo o período',
      },
      areaCardChart: {
        title: 'Indicadores por equipamento',
        count: 'Contagem',
        totalDuration: 'Duração total',
        equipament: 'Equipamento',
      },
      scatterPlotChart: {
        title: 'Relação entre apontamentos e duração por atividades',
        activities: 'Atividades',
        duration: 'Duração',
      },
      lineChartContainer: {
        title: 'Evolução da duração de atividades por mês',
      },
    },
    maps: {
      title: 'Mapa',
    },
  },
  farm: {
    map: {
      productivity: 'Produtividade',
      plot: 'Talhão',
      showPlots: 'Mostrar talhões',
      productivityPlot: {
        productive: 'Produtivo',
        unproductive: 'Improdutivo',
      },
      productivityAreas: {
        productiveArea: 'Produtivos',
        unproductiveArea: 'Improdutivos',
      },
      navigationMenu: {
        zoomIn: 'Aumentar zoom',
        zoomOut: 'Diminuir zoom',
        resetCamera: 'Redefinir câmera',
      },
      error: {
        title: 'Oops!',
        description: 'Ocorreu um erro ao carregar os dados do mapa.',
      },
    },
  },
  userManagement: {
    notUsers: {
      title: 'Ainda não há\nusuários cadastrados',
      description: 'Adicione usuários e gerencie\nseus acessos.',
    },
    forms: {
      fullName: 'Nome completo',
      placeholderFullName: 'Insira o nome completo',
      email: 'E-mail',
      placeholderEmail: 'Insira o e-mail',
      rules: 'Perfil de acesso',
      placeholderRules: 'Selecione o perfil de acesso',
    },
    modalNewPerson: {
      newPeople: 'Nova pessoa',
      toast: {
        title: 'Sucesso!',
        description: 'Usuário cadastrado com sucesso.',
      },
    },
    modalEditPerson: {
      editPeople: 'Editar pessoa',
      toast: {
        title: 'Sucesso!',
        description: 'Usuário editado com sucesso.',
      },
    },
    modalDeletePerson: {
      title: 'Tem certeza que deseja\n excluir este usuário?',
      description: 'O usuário {{user}} será excluído permanentemente.',
      deleteUser: 'Excluir usuário',
      toast: {
        title: 'Sucesso!',
        description: 'O usuário foi removido com sucesso.',
      },
    },
    table: {
      columns: {
        name: 'Nome',
        email: 'E-mail',
        role: 'Função',
        actions: 'Ações',
      },
    },
    savePeople: 'Salvar pessoa',
    cancel: 'Cancelar',
    error: 'Ocorreu um erro inesperado!',
    search: 'Pesquise',
  },
  pagination: {
    firstPage: 'primera página',
    previousPage: 'página anterior',
    nextPage: 'próxima página',
    lastPage: 'última página',
  },
};

export type Translations = typeof pt;
