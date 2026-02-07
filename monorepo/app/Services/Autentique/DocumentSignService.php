<?php

namespace App\Services\Autentique;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use vinicinbgs\Autentique\Documents;
use vinicinbgs\Autentique\Utils\Api;

class DocumentSignService
{
    private $document;

    public function __construct()
    {

        $token =  config('autentique.api_token');
        $apiUrl = config('autentique.url');
        $devMode = config('autentique.dev_mode');

        if (!$token) {
            throw new \Exception('AUTENTIQUE_API_TOKEN não está definido no .env');
        }

        $this->document = new Documents($token);

        $apiInstance = new Api($apiUrl, 300);

        $this->document->setApi($apiInstance);

        $this->document->setSandbox($devMode === true || $devMode === 'true' ? 'true' : 'false');
    }

    public function createDocument($attributes)
    {
        return $this->document->create($attributes);
    }

    public function listAllDocuments($page = 1)
    {
        return $this->document->listAll($page);
    }

    public function listDocumentById($documentId)
    {
        return $this->document->listById($documentId);
    }

    public function createDocumentAttributes($data)
    {
        try {

            $validatedData = Validator::make($data, [
                'signers' => 'required|array|min:1',
                'signers.*.email' => 'required|email',
                'signers.*.positions' => 'required|array',
                'signers.*.positions.*.x' => 'required|numeric',
                'signers.*.positions.*.y' => 'required|numeric',
                'signers.*.positions.*.z' => 'required|numeric',
            ]);

            if ($validatedData->fails()) {
                throw new \Exception('validation error' . json_encode($validatedData->errors()));
            }

            $documentAttributes = [
                "document" => [
                    "name" => "TERMO DE AGENCIAMENTO DE IMÓVEL",
                ],
                "signers" => [],
                "file" => base_path('storage/autentique/termo.pdf'),
            ];

            foreach ($validatedData->validated()['signers'] as $signer) {
                $documentAttributes['signers'][] = [
                    "email" => $signer['email'],
                    "action" => "SIGN",
                    "positions" => $signer['positions']
                ];
            }

            return $documentAttributes;

        } catch (\Exception $e) {
            Log::error('Erro no controller: ' . $e->getMessage());
            throw $e;
        }
    }

}
