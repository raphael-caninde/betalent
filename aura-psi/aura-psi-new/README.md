<!-- REGRA DE NEGÓCIOS -->
- **Processamento de Cobranças de Pacotes**
  - Pacotes com data de pagamento até o dia 15 consideram todas as sessões não canceladas
  - Pacotes com data de pagamento após o dia 15 consideram apenas sessões não canceladas com presença confirmada
  - Se existirem contatos marcados como responsáveis pelo pagamento, a cobrança é enviada para eles
  - Se não existirem contatos responsáveis, a cobrança é enviada para o usuário principal
  - Notificações de cobrança incluem: nome do paciente, datas das sessões e valor total
  - Em caso de falha no envio da notificação, um alerta é enviado para os administradores
  - Os profissionais recebem mensagem de acompanhamento sobre as cobranças enviadas
  - Cobranças manuais geram mensagem de confirmação para o usuário


  22/04/2025 00:44

  Não estamos mais levando em consideração o campo charge_due_date na tabela de finances para enviar a cobrança.
  Criamos um follow-up com a data de charge_due_date para ficar responsável pelo envio.



  {
  "isStatusReply": false,
  "chatLid": "175750246314168@lid",
  "connectedPhone": "554391105540",
  "waitingMessage": false,
  "isEdit": false,
  "isGroup": false,
  "isNewsletter": false,
  "instanceId": "3D791A1FCF4D20E22E6CBA68CA125D91",
  "messageId": "3A595A6776E611777CCE",
  "phone": "5519993097202",
  "fromMe": false,
  "momment": 1745269174314,
  "status": "RECEIVED",
  "chatName": "João Victor",
  "senderPhoto": null,
  "senderName": "João Victor",
  "referenceMessageId": "3EB0FEAD17357C0EF1FB48",
  "messageExpirationSeconds": 0,
  "forwarded": false,
  "type": "ReceivedCallback",
  "fromApi": false,
  "buttonReply": {
    "buttonId": "2168",
    "message": "Confirmar",
    "referenceMessageId": "3EB0FEAD17357C0EF1FB48"
  }
  }

 O sistema permite que apenas novos usuários (criados nos últimos 7 dias) possam iniciar um período de trial. 
Adicionamos um método isEligibleForTrial() ao SubscriptionController que verifica se o usuário foi criado nos últimos 7 dias.
Modificamos o método checkout() para adicionar o período de trial (7 dias) apenas se o usuário for elegível.
Atualizamos o componente Vue para:
Receber a propriedade is_eligible_for_trial
Exibir uma mensagem específica para usuários que não são elegíveis para o período de trial
Mostrar as opções de planos apenas para usuários elegíveis ao trial ou que já estão em período de trial
Com estas alterações, o sistema agora:
Identifica se um usuário é novo (criado nos últimos 7 dias)
Permite o período de trial apenas para novos usuários
Mostra mensagens diferentes dependendo da elegibilidade do usuário
Usuários antigos serão direcionados diretamente para a assinatura paga sem período de trial
Você pode ajustar o período de elegibilidade alterando o número de dias (atualmente 7) no método isEligibleForTrial() de acordo com suas necessidades.


# Running Reverb with Laravel Sail

To set up and run Reverb within your Laravel Sail environment, please follow these steps:

1. **Configure Environment Variables**  
   Ensure that you have a valid `.env` file configured for Reverb. This file should include all necessary environment variables, including the desired port (e.g., `REVERB_PORT=6001`).

2. **Start the Reverb Server**  
   Use the following command to start the Reverb server within Sail, replacing `{PORT_FROM_YOUR_ENV}` with the port specified in your `.env` file:

   ```
   sail artisan reverb:start --host="0.0.0.0" --port={PORT_FROM_YOUR_ENV} --debug
   ```

> **Note:**  
> - The `--host="0.0.0.0"` option ensures the server is accessible from outside the container.  
> - The `--debug` flag enables verbose output for easier troubleshooting.

If you encounter any issues, please verify your environment configuration and consult the official Laravel Reverb documentation for additional guidance.
