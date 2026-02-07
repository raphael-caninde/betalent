<?php

namespace App\Enums\Features\Whatsapp;

enum WhatsappMessageTemplatesEnum: string
{
    case APPOINTMENT_CONFIRMATION                               = "confirmacao_de_presenca";
    case APPOINTMENT_STARTS_IN_10MIN_DEFAULT                    = "faltam_10_minutos_para_sessao";
    case APPOINTMENT_STARTS_IN_10MIN_WITH_MEET_LINK             = "faltam_10_minutos_para_sessao_no_meet";
    
    case PATIENT_CONFIRMED_APPOINTMENT_DEFAULT                  = "paciente_confirmado_em_sessao_default";
    case PATIENT_CONFIRMED_APPOINTMENT_WITH_MEET_LINK           = "paciente_confirmado_em_sessao_no_meet";

    // Mensagens de segunda ordem - enviadas após uma interação com alguma das mensagens acima
    case PSI_NOTIFIED_ABOUT_PATIENT_CONFIRMATION                = "psicologo_avisado_sobre_sua_presenca_confirmada";
    case PSI_NOTIFIED_ABOUT_PATIENT_CONFIRMATION_WITH_MEET_LINK = "psicologo_avisado_sobre_sua_presenca_confirmada_com_meet";

    case PATIENT_WANTS_TO_RESCHEDULE                            = "paciente_quer_remarcar_sessao";
    case PSI_NOTIFIED_ABOUT_PATIENT_RESCHEDULE                  = "psicologo_avisado_sobre_remarcacao";

    case PATIENT_ARIVED                                         = "paciente_chegou";
    case PATIENT_ARIVING                                        = "paciente_esta_chegando";
    case PATIENT_ARIVING_IN                                     = "paciente_esta_chegando_em";

    case PSI_WAS_NOTIFIED_THAT_PATIENT_ARIVED                   = "psicologo_avisado_sobre_chegada_do_paciente";

    case SUPPORT_REQUEST                                        = "mensagem_suporte_solicitado";
    case SUPPORT_IS_COMING                                      = "suporte_esta_a_caminho ";
}