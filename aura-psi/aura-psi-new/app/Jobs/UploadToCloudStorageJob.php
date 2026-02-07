<?php

namespace App\Jobs;

use App\Models\{Finance, Package, PaymentProof};
use Aws\S3\S3Client;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{DB, Log};

class UploadToCloudStorageJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    protected $tempPath;

    protected $tempFileName;

    protected $patientName;

    protected $userName;

    protected $paymentProofId;

    /**
     * O número de tentativas que o job deve fazer.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * O tempo de espera entre as tentativas, em segundos.
     *
     * @var int
     */
    public $backoff = 80;

    /**
     * Cria uma nova instância do job.
     *
     * @param string $tempPath Caminho do arquivo temporário
     * @param string $tempFileName Nome do arquivo temporário
     * @param string $patientName Nome do paciente
     * @param string $userName Nome do usuário
     * @return void
     */
    public function __construct($tempPath, $tempFileName, $patientName, $userName, $paymentProofId)
    {
        $this->tempPath       = $tempPath;
        $this->tempFileName   = $tempFileName;
        $this->patientName    = $patientName;
        $this->userName       = $userName;
        $this->paymentProofId = $paymentProofId;
    }

    /**
     * Executa o job.
     *
     * @return void
     */
    public function handle()
    {
        try {

            Log::channel('IA')->info('Iniciando upload do arquivo para o cloud storage', [
                'temp_path'    => $this->tempPath,
                'file_name'    => $this->tempFileName,
                'patient_name' => $this->patientName,
                'user_name'    => $this->userName,
            ]);

            $s3Client = new S3Client([
                'credentials' => [
                    'key'    => env('B3_KEY'),
                    'secret' => env('B3_SECRET'),
                ],
                'endpoint'                => env('B3_ENDPOINT'),
                'region'                  => env('B3_REGION') ?? 'us-east-005',
                'version'                 => 'latest',
                'use_path_style_endpoint' => true,
            ]);

            // Definir o caminho no bucket
            $bucketPath = "comprovantes/{$this->userName}/{$this->patientName}/{$this->tempFileName}";

            // Verificar se o arquivo existe
            if (!file_exists($this->tempPath)) {
                Log::channel('IA')->error('Arquivo temporário não encontrado para upload', [
                    'temp_path' => $this->tempPath,
                ]);

                return;
            }

            // Enviar o arquivo para o bucket
            $result = $s3Client->putObject([
                'Bucket' => env('B3_BUCKET'),
                'Key'    => $bucketPath,
                'Body'   => file_get_contents($this->tempPath),
                'ACL'    => 'public-read',
            ]);

            // Construir a URL do arquivo
            $fileUrl = env('B3_BUCKET_URL') . '/' . env('B3_BUCKET') . '/' . $bucketPath;

            Log::channel('IA')->info('Arquivo enviado para o cloud storage com sucesso', [
                'result'    => $result->get('@metadata')['statusCode'],
                'file_path' => $bucketPath,
                'file_url'  => $fileUrl,
            ]);

            DB::beginTransaction();

            // Atualizar o comprovante de pagamento com a URL do arquivo
            $paymentProof               = PaymentProof::select('id', 'finance_id', 'package_id', 'document_url')->find($this->paymentProofId);
            $paymentProof->document_url = $fileUrl;
            $paymentProof->save();

            // Verificar se existe um pacote relacionado a este pagamento
            if (!is_null($paymentProof->finance_id)) {
                $finance                    = Finance::select('id', 'payment_proof_url')->where('id', $paymentProof->finance_id)->first();
                $finance->payment_proof_url = $fileUrl;
                $finance->save();
            }

            if (!is_null($paymentProof->package_id)) {
                $package                    = Package::select('id', 'payment_proof_url')->where('id', $paymentProof->package_id)->first();
                $package->payment_proof_url = $fileUrl;
                $package->save();
            }

            //log informando que os dados foram atualizados
            Log::channel('IA')->info('Dados atualizados com sucesso', [
                'payment_proof_id' => $this->paymentProofId,
                'finance_id'       => $paymentProof->finance_id,
                'package_id'       => $paymentProof->package_id,
                'file_url'         => $fileUrl,
            ]);

            // Remover o arquivo temporário após o upload bem-sucedido
            unlink($this->tempPath);
            Log::channel('IA')->debug('Arquivo temporário removido após upload', [
                'temp_path' => $this->tempPath,
            ]);

            DB::commit();

        } catch (\Exception $e) {

            DB::rollBack();

            Log::channel('IA')->error('Erro ao enviar arquivo para o cloud storage', [
                'error'     => $e->getMessage(),
                'temp_path' => $this->tempPath,
                'file_name' => $this->tempFileName,
                'trace'     => $e->getTraceAsString(),
                'region'    => env('B3_REGION'),
            ]);

            $this->notifyAdmins($e);

        }
    }

    /**
     * Lida com falhas no job.
     *
     * @param \Exception $exception
     * @return void
     */
    public function failed(\Exception $exception)
    {
        Log::channel('IA')->error('Job falhou ao enviar arquivo para o cloud storage', [
            'error'     => $exception->getMessage(),
            'temp_path' => $this->tempPath,
            'file_name' => $this->tempFileName,
            'trace'     => $exception->getTraceAsString(),
        ]);

        $this->notifyAdmins($exception);
    }

    public function notifyAdmins($exception = null, $messag = null): void
    {
        $admins = config('aura.staff');

        if (is_null($messag)) {

            $message = "⚠️ *Erro Crítico: Falha no Envio para Cloud Storage* ⚠️\n\n";
            $message .= "Usuário: {$this->userName}\n";
            $message .= "Paciente: {$this->patientName}\n";
            $message .= "Comprovante: {$this->paymentProofId}\n";
            $message .= "*Detalhes do Erro:*\n";
            $message .= "• Mensagem: {$exception->getMessage()}\n";
            $message .= "• Caminho do Arquivo: {$this->tempPath}\n";
            $message .= "• Nome do Arquivo: {$this->tempFileName}\n";
            $message .= "• Data/Hora: " . now()->format('d/m/Y H:i:s') . "\n\n";
            $message .= "Por favor, verifique os logs para mais detalhes e tome as ações necessárias.";

        } else {
            $message = $messag;
        }

        foreach ($admins as $admin) {
            SendUserNotificationJob::dispatch($admin['phone'], $message);
        }
    }
}
