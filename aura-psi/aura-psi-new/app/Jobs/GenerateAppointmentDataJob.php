<?php

namespace App\Jobs;

use App\Events\{AppointmentGenerationFailed, AppointmentGenerationSucceeded};
use App\Models\Alert;
use App\Models\Patients\Patient;
use App\Traits\CacheableTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Cache};
use Illuminate\Support\Facades\{Http};

class GenerateAppointmentDataJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
    use CacheableTrait;

    /**
     * O ID do paciente.
     *
     * @var int
     */
    protected $patientId;

    /**
     * O prompt para a IA.
     *
     * @var string
     */
    protected $prompt;

    /**
     * O ID do usuário.
     *
     * @var int
     */
    protected $userId;

    /**
     * Número de tentativas para o job.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * Timeout para o job (2 minutos).
     *
     * @var int
     */
    public $timeout = 120;

    /**
     * Cria uma nova instância do job.
     *
     * @param int $patientId
     * @param string $prompt
     * @param int $userId
     * @return void
     */
    public function __construct($patientId, $prompt, $userId)
    {
        $this->patientId = $patientId;
        $this->prompt    = $prompt;
        $this->userId    = $userId;
    }

    /**
     * Executa o job.
     *
     * @return void
     */
    public function handle()
    {
        //limpa o cache de existingReview
        $cacheKey = $this->getCacheKeyExistingReview($this->userId);
        Cache::forget($cacheKey);

        //limpa o cache de reviewData
        $cacheKey = $this->getCacheKeyReviewData($this->userId);
        Cache::forget($cacheKey);

        // Chave de cache para o paciente
        $patientCacheKey = "patient_{$this->patientId}_with_settings_generate_appointment_data_job_{$this->userId}";

        // Verifica se o paciente está em cache
        $patient = Cache::remember($patientCacheKey, 60, function () {
            return Patient::query()
                ->with('settings')
                ->where('id', $this->patientId)
                ->first();
        });

        if (!$patient) {
            event(new AppointmentGenerationFailed(
                $this->userId,
                ['error' => 'Paciente não encontrado'],
                null
            ));

            return;
        }

        $user = \App\Models\User::find($this->userId);

        if (!$user) {
            event(new AppointmentGenerationFailed(
                $this->userId,
                ['error' => 'Usuário não encontrado'],
                null
            ));

            return;
        }

        // Preparando o contexto para a IA
        $systemContext = "Você é um assistente especializado em criar agendamentos de sessões para profissionais de saúde. 
                      Você deve analisar o prompt do usuário em linguagem natural e criar sessões para o profissional.
                      Considere informações como data, horário, duração, tipo de sessão, paciente e outras informações relevantes.
                      Você é um assistente de atendimento do profissional: {$user->name}, email: {$user->email}. 
                      O paciente é: {$patient->name}, email: {$patient->email}.
                      
                      REGRAS IMPORTANTES:
                      1. Se o usuário solicitar 'meet' ou 'videoconferência' ou qualquer outro termo que sugira uma reunião online, você deve ativar 'meet_conference' E 'google_calendar_sync_enabled'.
                      2. Não é possível ter 'meet_conference' = true e 'google_calendar_sync_enabled' = false.
                      3. Se o usuário mencionar que não quer integração com financeiro ou criar pagamentos ou qualquer outro termo que sugira que não quer criar pagamentos defina 'sync_with_finance' como false.
                      4. Se o usuário não especificar um valor para a sessão, use o valor padrão do paciente: " . ($patient->settings->value ?? 0) . ".
                      5. Para cada sessão, defina 'automatic_reminder_datetime' e 'finance_reminder_datetime' para 1 dia antes da sessão, no mesmo horário.
                      6. Entenda expressões de tempo como 'das 7 às 8' como '07:00' e '08:00'.
                      7. Interprete datas em formato brasileiro (dia/mês/ano) e converta para o formato YYYY-MM-DD.
                      8. Se o usuário não informar alguma informação importante, use os dados padrão:
                         - Duração padrão da sessão: 1 hora
                         - Recorrência padrão: semanal
                         - Valor padrão: valor do paciente nas configurações
                         - Horário padrão: horário de início e término do paciente nas configurações
                      9. A recorrência pode ser personalizada conforme solicitação do usuário (semanal, mensal, quinzenal, ou qualquer frequência específica como 'duas vezes por semana', 'uma vez por mês', etc.)
                      10. Os valores válidos para recorrência são: 'weekly' (semanal), 'biweekly' (quinzenal), 'monthly' (mensal), 'custom' (única) não utilize outros valores.
                      11. Se o usuário solicitar um valor para o pacote, defina 'appointment_type' como 'package' e 'package_price' é a soma dos valores das sessões.
                      12. IMPORTANTE: Quando 'appointment_type' for 'package' e 'sync_with_finance' for true, você irá definir o 'package_charge_date' para o dia 10 do mesmo mês da primeira sessão, o 'package_charge_follow_up_date' para 3 dias depois da data de cobrança (package_charge_date) (dia 13 do mesmo mês) e o 'package_charge_due_date' para 5 dias depois da data de cobrança (package_charge_date) (dia 15 do mesmo mês).
                      13. Se o usuário não informar o horario de início (start_time) e término (end_time), use os horários padrões do paciente nas configurações, se o usuário informar horario de inicio (start_time) e término (end_time) iguais,  horario de término (end_time) deve ser 1 hora a mais em relação ao horario de inicio (start_time).
                      14. Por padrão caso o usuário não informe nada, automatic_reminder deve ser true.
                      15. Se a recorrência for semanal (weekly), gerar todos os agendamentos até o final do mês.
                      Sua resposta deve ser APENAS um array JSON com a seguinte estrutura:
                      {
                        \"patient_id\": {$patient->id},
                        \"appointment_type\": \"individual\" ou \"package\",
                        \"default_start_time\": [horário de início padrão no formato HH:MM],
                        \"default_end_time\": [horário de término padrão no formato HH:MM],
                        \"recurrence\": [frequência personalizada conforme solicitado pelo usuário seguindo as regras de negócio],
                        \"session_price\": [valor da sessão ou valor padrão do paciente],
                        \"package_price\": [valor do pacote é a soma dos valores das sessões ou null se appointment_type não for package],
                        \"package_charge_date\": [data da cobrança do pacote no formato YYYY-MM-DD HH:MM predefinido para o dia 10 do mesmo mês da primeira sessão e horário utilizado pelo paciente nas configurações.],
                        \"package_charge_follow_up_date\": [data do 2º lembrete de cobrança do pacote no formato YYYY-MM-DD HH:MM predefinido para 2 dias depois da data de cobrança (package_charge_date) e horário utilizado pelo paciente nas configurações.],
                        \"package_charge_due_date\": [data de vencimento da cobrança do pacote no formato YYYY-MM-DD HH:MM predefinido para 5 dias depois da data de cobrança (package_charge_date) e horário utilizado pelo paciente nas configurações.],
                        \"appointments\": [
                          {
                            \"date\": [data no formato YYYY-MM-DD],
                            \"start_time\": [horário de início no formato HH:MM ou horário padrão do paciente nas configurações],
                            \"end_time\": [horário de término no formato HH:MM ou horário padrão do paciente nas configurações],
                            \"automatic_reminder_datetime\": [data e hora do lembrete automático no formato YYYY-MM-DDThh:mm],
                            \"finance_reminder_datetime\": [data e hora do lembrete financeiro no formato YYYY-MM-DDThh:mm],
                            \"meet\": true ou false,
                          },
                          ... (mais agendamentos de acordo com a recorrência)
                        ],
                        \"google_calendar_sync_enabled\": true ou false,
                        \"meet_conference\": true ou false,
                        \"sync_with_finance\": por padrão deve ser true,
                        \"automatic_reminder\": por padrão deve ser true.
                      }
                      
                      NÃO inclua nenhum texto explicativo, apenas o JSON.";

        // Montando a lista de mensagens com contexto do sistema + prompt do usuário
        $messages = [
            ['role' => 'system', 'content' => $systemContext],
            ['role' => 'user', 'content' => $this->prompt],
            ['role' => 'user', 'content' => json_encode($user->toArray())],
            ['role' => 'user', 'content' => json_encode($patient->toArray())],
        ];

        try {
            $api_key = config('aura.IA.deepseek-apiKey');

            if (!$api_key) {
                throw new \Exception('API Key não encontrada');
            }

            // Fazendo uma requisição HTTP para a API DeepSeek com cabeçalhos de autenticação
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $api_key,
                'Content-Type'  => 'application/json',
            ])->timeout(120)->post('https://api.deepseek.com/v1/chat/completions', [
                'model'       => 'deepseek-chat',
                'messages'    => $messages,
                'temperature' => 0.7,
                'max_tokens'  => 2000,
            ]);

            // Adiciona no cache o status do job
            $cacheKeyStatusJob = $this->getCacheKeyJobStatus($this->userId);
            Cache::forever($cacheKeyStatusJob, true);

            // Processando a resposta da API
            if ($response->successful()) {
                $responseData = $response->json();
                $aiResponse   = $responseData['choices'][0]['message']['content'] ?? '';

                // Limpando formatação markdown da resposta antes de processar
                $aiResponse = preg_replace('/```json\s*|\s*```$/m', '', $aiResponse);

                // Tentando decodificar a resposta como JSON
                $appointmentData = json_decode($aiResponse, true, 512, JSON_THROW_ON_ERROR);

                // Garantindo que o patient_id seja o correto
                $appointmentData['patient_id'] = $patient->id;

                // Se o valor não foi especificado, use o valor padrão do paciente
                if (!isset($appointmentData['session_price']) || $appointmentData['session_price'] == null) {
                    $appointmentData['session_price'] = $patient->settings->value ?? null;
                }

                // Garantindo a consistência das regras de negócio
                if ($appointmentData['meet_conference'] === true) {
                    $appointmentData['google_calendar_sync_enabled'] = true;
                }

                // Verificando se todas as informações necessárias estão presentes
                if (!isset($appointmentData['default_start_time']) || empty($appointmentData['default_start_time'])) {
                    $appointmentData['default_start_time'] = '10:00';
                }

                if (!isset($appointmentData['default_end_time']) || empty($appointmentData['default_end_time'])) {
                    $appointmentData['default_end_time'] = '11:00';
                }

                if (!isset($appointmentData['recurrence']) || empty($appointmentData['recurrence'])) {
                    $appointmentData['recurrence'] = 'weekly';
                }

                if (!isset($appointmentData['automatic_reminder'])) {
                    $appointmentData['automatic_reminder'] = true;
                }

                if (!isset($appointmentData['sync_with_finance'])) {
                    $appointmentData['sync_with_finance'] = true;
                }

                if (!isset($appointmentData['package_charge_follow_up_date'])) {

                    if (isset($appointmentData['notify_payment_at'])) {

                        $notifyPaymentAt                                  = \Carbon\Carbon::parse($appointmentData['notify_payment_at']);
                        $packageChargeFollowUpDate                        = $notifyPaymentAt->addDays(2)->format('Y-m-d H:i');
                        $appointmentData['package_charge_follow_up_date'] = $packageChargeFollowUpDate;

                    } else {

                        $paymentDate                                      = \Carbon\Carbon::parse($appointmentData['package_charge_date']);
                        $appointmentData['package_charge_follow_up_date'] = $paymentDate->addDays(2)->format('Y-m-d H:i');
                    }

                }

                // Atualiza o status do job para false
                $cacheKeyStatusJob = $this->getCacheKeyJobStatus($this->userId);
                Cache::forever($cacheKeyStatusJob, false);

                //adiciona existingReview ao cache, Armazena permanentemente no cache que existe uma revisão pendente para este usuário
                $cacheKey = $this->getCacheKeyExistingReview($this->userId);
                Cache::forever($cacheKey, true);

                //reviewData Armazena permanentemente no cache o agendamento gerado para este usuário
                $cacheKey                        = $this->getCacheKeyReviewData($this->userId);
                $patientName                     = $patient->name;
                $appointmentData['patient_name'] = $patientName;
                $appointmentData['prompt']       = $this->prompt;
                Cache::forever($cacheKey, $appointmentData);

                // Disparar evento de sucesso
                event(new AppointmentGenerationSucceeded(
                    $this->userId,
                    $appointmentData,
                    $patient->id
                ));

                // Disparar alerta de sucesso
                Alert::updateOrCreate(
                    ['user_id' => $user->id, 'title' => 'Agendamento gerado com sucesso!', 'is_read' => false],
                    [
                        'type'    => 'success',
                        'title'   => 'Agendamento gerado com sucesso!',
                        'message' => 'Seu agendamento foi gerado com sucesso!',
                        'url'     => route('create.withAi'),
                    ]
                );

                $cacheKey = $this->getCacheKeyAlerts($user->id);
                Cache::forget($cacheKey);

            } else {
                // Disparar evento de falha com a resposta da API
                event(new AppointmentGenerationFailed(
                    $this->userId,
                    [
                        'error'  => 'Erro na API DeepSeek',
                        'status' => $response->status(),
                        'body'   => $response->body(),
                    ],
                    $patient->id
                ));

                // Disparar alerta de falha
                Alert::updateOrCreate(
                    ['user_id' => $user->id, 'title' => 'Erro ao gerar agendamento!', 'is_read' => false],
                    [
                        'type'    => 'error',
                        'title'   => 'Erro ao gerar agendamento!',
                        'message' => 'Ocorreu um erro ao gerar o agendamento, por favor, tente novamente.',
                        'url'     => null,
                    ]
                );

                // Atualiza o status do job para false
                $cacheKeyStatusJob = $this->getCacheKeyJobStatus($this->userId);
                Cache::forever($cacheKeyStatusJob, false);

                $cacheKey = $this->getCacheKeyAlerts($user->id);
                Cache::forget($cacheKey);
            }
        } catch (\Exception $e) {

            // Disparar evento de falha com a mensagem de erro
            event(new AppointmentGenerationFailed(
                $this->userId,
                [
                    'error'   => 'Exceção ao processar a resposta da IA',
                    'message' => $e->getMessage(),
                ],
                $patient->id
            ));
        }
    }

    /**
     * Manipula falha do job.
     *
     * @param \Throwable $exception
     * @return void
     */
    public function failed(\Throwable $exception)
    {
        event(new AppointmentGenerationFailed(
            $this->userId,
            [
                'error'   => 'Falha no processamento do job',
                'message' => $exception->getMessage(),
            ],
            $this->patientId
        ));

        //limpa o cache de existingReview
        $cacheKey = $this->getCacheKeyExistingReview($this->userId);
        Cache::forget($cacheKey);

        //limpa o cache de reviewData
        $cacheKey = $this->getCacheKeyReviewData($this->userId);
        Cache::forget($cacheKey);
    }
}
