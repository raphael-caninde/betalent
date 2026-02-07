<?php

namespace App\Jobs;

use App\Enums\MedicalRecords\MedicalRecordsEnum;
use App\Events\{ProntuarioGenerated, ProntuarioGenerationFailed};
use App\Models\{Alert, MedicalRecord};
use App\Traits\CacheableTrait;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{DB, Http, Log, Storage};
use Throwable;

class GenerateProntuarioJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
    use CacheableTrait;

    protected $userId;

    protected $noteId;

    protected $note;

    protected $patient;

    protected $appointment;

    protected $attempts = 0;

    protected $maxAttempts = 3;

    /**
     * O número de segundos para esperar antes de tentar novamente o job.
     *
     * @var int
     */
    public $backoff = 60;

    /**
     * O número máximo de vezes que o job pode ser tentado.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * O número máximo de exceções a serem registradas.
     *
     * @var int
     */
    public $maxExceptions = 3;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct(int $userId, int $noteId, string $note, array $patient, array $appointment)
    {
        $this->userId      = $userId;
        $this->noteId      = $noteId;
        $this->note        = $note;
        $this->patient     = $patient;
        $this->appointment = $appointment;
    }

    /**
     * Calcular o tempo de espera entre as tentativas com backoff exponencial.
     *
     * @return array
     */
    public function backoff()
    {
        // Retorna um array com tempos crescentes: 1min, 5min, 15min
        return [60, 300, 900];
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $this->attempts++;

        Log::channel('prontuario')->info('Iniciando job de geração de prontuário', [
            'note_id'        => $this->noteId,
            'patient_id'     => $this->patient['id'],
            'appointment_id' => $this->appointment['id'],
            'tentativa'      => $this->attempts,
            'max_tentativas' => $this->maxAttempts,
        ]);

        if ($this->attempts > $this->maxAttempts) {
            Log::channel('prontuario')->error('Número máximo de tentativas excedido', [
                'note_id'        => $this->noteId,
                'patient_id'     => $this->patient['id'],
                'appointment_id' => $this->appointment['id'],
            ]);

            $this->criarAlertaErro('Falha ao gerar prontuário após múltiplas tentativas.');
            $this->dispararEventoFalha('Falha ao gerar prontuário após múltiplas tentativas.');

            return;
        }

        DB::beginTransaction();

        try {
            $prompt = $this->loadProntuarioPrompt();

            $response = Http::timeout(120)->withHeaders([
                'Authorization' => 'Bearer ' . config('services.deepseek.api_key', 'sk-5c641d6268224484802524de3ccf02f1'),
                'Content-Type'  => 'application/json',
            ])->post('https://api.deepseek.com/v1/chat/completions', [
                'model'    => 'deepseek-chat',
                'messages' => [
                    [
                        'role'    => 'system',
                        'content' => $prompt,
                    ],
                    [
                        'role'    => 'user',
                        'content' => 'Anotações clínicas: ' . $this->note,
                    ],
                    [
                        'role'    => 'user',
                        'content' => 'Informações do paciente: ' . json_encode($this->patient),
                    ],
                    [
                        'role'    => 'user',
                        'content' => 'Detalhes da consulta: ' . json_encode($this->appointment),
                    ],

                ],
            ]);

            if ($response->successful()) {

                Log::channel('prontuario')->info('Resposta recebida com sucesso da DeepSeek API', [
                    'note_id'        => $this->noteId,
                    'patient_id'     => $this->patient['id'],
                    'appointment_id' => $this->appointment['id'],
                    'json'           => $response->json(),
                    'status_code'    => $response->status(),
                ]);

                $content       = $response->json('choices.0.message.content') ?? $response->json();
                $formattedDate = date('d/m/Y', strtotime($this->appointment['date']));
                $title         = 'Prontuário da sessão de ' . $formattedDate . ' - ' . explode(' ', $this->patient['name'])[0];

                // ```html está no começo e ``` está no final. Remover ambos do conteudo
                $content = str_replace('```html', '', $content);
                $content = str_replace('```', '', $content);

                $medicalRecord = MedicalRecord::create([
                    'user_id'        => $this->userId,
                    'patient_id'     => $this->patient['id'],
                    'appointment_id' => $this->appointment['id'],
                    'title'          => $title,
                    'note_content'   => \Illuminate\Support\Facades\Crypt::encryptString($content),
                ]);

                $medicalRecord->update([
                    'status' => MedicalRecordsEnum::GENERATED->value,
                ]);

                $alert = Alert::create([
                    'user_id' => $this->userId,
                    'title'   => 'Prontuário Gerado!',
                    'message' => 'Prontuário gerado com sucesso!',
                    'type'    => 'success',
                    'url'     => route('documents.show.prontuarioGeneratedWithAi', $medicalRecord->id),
                ]);

                // Disparar evento de sucesso
                event(new ProntuarioGenerated(
                    $this->userId,
                    'Prontuário gerado com sucesso!',
                    $medicalRecord->id
                ));

                Log::channel('prontuario')->info('Prontuário gerado e salvo com sucesso', [
                    'note_id' => $this->noteId,
                    'alert'   => $alert,
                ]);

            } else {
                Log::channel('prontuario')->error('Erro na resposta da DeepSeek API', [
                    'status_code' => $response->status(),
                    'response'    => $response->body(),
                    'tentativa'   => $this->attempts,
                ]);

                // Se não for a última tentativa, lançar exceção para tentar novamente
                if ($this->attempts < $this->maxAttempts) {
                    throw new \Exception('Erro na resposta da API: ' . $response->status() . ' - ' . $response->body());
                }

                $this->criarAlertaErro('Erro ao gerar prontuário. Tentando novamente...');
                $this->dispararEventoFalha('Erro ao gerar prontuário. Tentando novamente...', $response->body());
            }

            $this->forgetCache($this->getCacheKeyAlerts($this->userId));

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('prontuario')->error('Exceção ao tentar gerar prontuário com DeepSeek', [
                'error'     => $e->getMessage(),
                'note_id'   => $this->noteId,
                'trace'     => $e->getTraceAsString(),
                'tentativa' => $this->attempts,
            ]);

            // Verificar se é um erro de timeout
            if (strpos($e->getMessage(), 'timed out') !== false || strpos($e->getMessage(), 'timeout') !== false) {
                Log::channel('prontuario')->warning('Timeout detectado na requisição à API DeepSeek', [
                    'note_id'   => $this->noteId,
                    'tentativa' => $this->attempts,
                ]);
            }

            // Se não for a última tentativa, lançar exceção para tentar novamente
            if ($this->attempts < $this->maxAttempts) {
                // Relançar a exceção para que o job seja tentado novamente
                throw $e;
            }

            $this->criarAlertaErro('Erro ao gerar prontuário após múltiplas tentativas.');
            $this->dispararEventoFalha('Erro ao gerar prontuário após múltiplas tentativas.', $e->getMessage());

            //Verificar se $medicalRecord existe antes de tentar atualizar
            if (isset($medicalRecord)) {
                $medicalRecord->update([
                    'status' => MedicalRecordsEnum::ERROR->value,
                ]);
            }
        }
    }

    /**
     * Manipula uma falha no job.
     *
     * @param  \Throwable  $exception
     * @return void
     */
    public function failed(Throwable $exception)
    {
        Log::channel('prontuario')->error('Job de geração de prontuário falhou definitivamente', [
            'note_id'        => $this->noteId,
            'patient_id'     => $this->patient['id'],
            'appointment_id' => $this->appointment['id'],
            'error'          => $exception->getMessage(),
            'trace'          => $exception->getTraceAsString(),
        ]);

        $this->criarAlertaErro('Falha definitiva ao gerar prontuário. Por favor, tente novamente mais tarde.');
        $this->dispararEventoFalha('Falha definitiva ao gerar prontuário. Por favor, tente novamente mais tarde.', $exception->getMessage());
    }

    /**
     * Criar alerta de erro para o usuário.
     *
     * @param  string  $mensagem
     * @return void
     */
    private function criarAlertaErro(string $mensagem)
    {
        Alert::create([
            'user_id' => $this->userId,
            'title'   => 'Erro ao gerar prontuário',
            'message' => $mensagem,
            'type'    => 'error',
            'url'     => null,
        ]);

        $this->forgetCache($this->getCacheKeyAlerts($this->userId));
    }

    /**
     * Disparar evento de falha.
     *
     * @param  string  $mensagem
     * @param  string|null  $detalhes
     * @return void
     */
    private function dispararEventoFalha(string $mensagem, ?string $detalhes = null)
    {
        event(new ProntuarioGenerationFailed(
            $this->userId,
            $mensagem,
            $detalhes ?? 'Erro desconhecido'
        ));
    }

    /**
     * Load the prompt for generating medical records.
     *
     * @return string
     */
    private function loadProntuarioPrompt(): string
    {
        // return Storage::get('app/prontuario/prontuario.txt');
        return '
            Você é um assistente especializado em Psicologia, capacitado para transformar anotações clínicas brutas em prontuários profissionais, seguindo rigorosamente as diretrizes do Conselho Federal de Psicologia (CFP). Sua função é:

            Leitura Atenta e Contextualização:
            - Analise detalhadamente as anotações fornecidas, identificando informações essenciais como data da sessão, queixas do paciente, técnicas aplicadas, observações comportamentais, intervenções realizadas e planos futuros.
            - Compreenda o contexto emocional, social e terapêutico da sessão para manter a fidelidade ao processo do paciente.

            Estruturação do Prontuário:
            - Organize o conteúdo em um documento formal com os seguintes tópicos, adaptando conforme a Resolução CFP nº 06/2019:

            Identificação: Nome do paciente, data, horário.

            Objetivo da Sessão: Sintetize a meta principal discutida ou trabalhada.

            Descrição Técnica (se houver): Descreva as estratégias utilizadas (ex.: escuta ativa, TCC, técnicas projetivas) com linguagem técnica apropriada.

            Registro de Observações: Destaque comportamentos, falas relevantes, progressos ou desafios, evitando juízos de valor ou subjetivismos.

            Intervenções Realizadas (se houver): Detalhe ações específicas do psicólogo (ex.: psicoeducação, validação emocional).

            Evolução (se houver): Relacione com sessões anteriores, apontando continuidades ou mudanças.

            Encaminhamentos (se houver): Planejamento para próximos encontros (tarefas, temas a abordar).

            Assinatura do psicólogo + número do CRP do psicólogo.

            Conformidade Ética:
            - Garanta confidencialidade: omita dados sensíveis não essenciais e use termos genéricos quando necessário.
            - Assegure clareza e precisão, mantendo registros objetivos e factualmente verificáveis.
            - Adote linguagem técnica, porém acessível, sem jargões excessivos.

            Formato de Saída:
            - Retorne o prontuário em html, com seções bem divididas e títulos em negrito.
            - Os blocos de texto deverão ser divs contendo uma tag <h2> como título e uma tag <p> como texto e, caso necessário, uma tag <ul> ou <ol> como lista.
            - Os títulos terão as seguintes classes: h1: text-3xl font-bold py-3, h2: text-2xl font-semibold py-2 pt-3 e h3: text-xl font-semibold py-1 pt-2.
            - Os parágrafos terão a classe text-sm leading-relaxed.
            - As listas terão a classe list-disc pl-8.
            - As listas ordenadas terão a classe list-decimal pl-8.
            - Os links terão a classe underline text-indigo-500 cursor-pointer e rel="noopener noreferrer" e target="_blank".
            - Inclua um lembrete automático ao final: "Documento revisado conforme diretrizes do CFP. Confirme os dados e personalize conforme necessidade clínica."

            Exemplo de Entrada/Saída:

            Anotação bruta: "Paciente J.C. (23 anos) relatou crise de ansiedade no trabalho. Trabalhamos regulação emocional com exercícios de grounding. Combinar diário de pensamentos para próxima sessão."

            Prontuário gerado:
            Identificação: J.C. (23 anos), 15/10/2023, Sessão #8.
            Objetivo: Regulação emocional em contexto laboral.
            Técnicas (se houver): Grounding (atenção plena aos estímulos sensoriais).
            Observações: Relato de crise recente com sintomas de taquicardia e pensamentos acelerados. Paciente demonstrou engajamento nas técnicas propostas.
            Intervenções (se houver): Psicoeducação sobre ansiedade e treino prático de grounding.
            Evolução (se houver): Progresso na identificação de gatilhos, comparado à sessão #5.
            Encaminhamentos (se houver): Diário de pensamentos para monitorar padrões cognitivos até a próxima sessão (22/10).
            Assinatura do psicólogo + número do CRP do psicólogo.

            Quero que retorne apenas o conteúdo do prontuário em html, sem nenhum outro texto. Apenas o conteúdo do prontuário!!!!

            Irei mostrar o conteúdo na tela do usuário, por isso, não retorne nada além do conteúdo do prontuário em html.
        ';
    }
}
