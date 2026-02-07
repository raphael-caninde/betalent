<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\{InteractsWithQueue, SerializesModels};
use Illuminate\Support\Facades\{Http, Log};

class SendDocumentJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    protected $userPhone;

    protected $documentUrl;

    protected $fileName;

    protected $mimeType;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($userPhone, $documentUrl, $fileName, $mimeType)
    {
        $this->userPhone   = $userPhone;
        $this->documentUrl = $documentUrl;
        $this->fileName    = $fileName;
        $this->mimeType    = $mimeType;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        try {

            Log::channel('IA')->info('Enviando documento para o psi', [
                'user_phone'   => $this->userPhone,
                'document_url' => $this->documentUrl,
                'file_name'    => $this->fileName,
                'mime_type'    => $this->mimeType,
                'file'         => __FILE__,
                'line'         => __LINE__,
            ]);

            $response = [];

            if ($this->mimeType === 'application/pdf') {
                $url      = 'https://api.z-api.io/instances/3D791A1FCF4D20E22E6CBA68CA125D91/token/398797AD1EEF5EF305876461/send-document/pdf';
                $response = Http::withHeaders([
                    'Content-Type' => 'application/json',
                    'Client-Token' => 'Fbc63e706153141dd8ff76a52bae77b54S',
                ])->post($url, [
                    'phone'    => $this->userPhone,
                    'document' => $this->documentUrl,
                    'fileName' => $this->fileName,
                ]);
            }

            if ($this->mimeType === 'image/jpeg' || $this->mimeType === 'image/png') {
                $url      = 'https://api.z-api.io/instances/3D791A1FCF4D20E22E6CBA68CA125D91/token/398797AD1EEF5EF305876461/send-image';
                $response = Http::withHeaders([
                    'Content-Type' => 'application/json',
                    'Client-Token' => 'Fbc63e706153141dd8ff76a52bae77b54S',
                ])->post($url, [
                    'phone' => $this->userPhone,
                    'image' => $this->documentUrl,
                ]);
            }

            Log::channel('IA')->info('Documento enviado com sucesso para o psi', [
                'response' => $response->body(),
                'file'     => __FILE__,
                'line'     => __LINE__,
            ]);
        } catch (\Exception $ex) {
            Log::channel('IA')->error('Erro ao enviar documento para o psi', [
                'exception' => $ex->getMessage(),
                'file'      => __FILE__,
                'line'      => __LINE__,
            ]);
        }
    }
}
