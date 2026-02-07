<?php

namespace App\Jobs;

use App\Models\Property;
use App\Models\RealEstateAgency;
use App\Services\Autentique\DocumentSignService;
use App\Services\PdfGenerator\TermoPdfService;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendPendingNotificationJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     *
     */
    protected   $realEstateAgency;
    protected $pdfService;
    protected $documentSignService;
    protected  $trailSimulatorService;

    public function __construct(RealEstateAgency $realEstateAgency)
    {
        $this->realEstateAgency = $realEstateAgency;
        $this->pdfService = app(TermoPdfService::class);
        $this->documentSignService = app(DocumentSignService::class);
        $this->trailSimulatorService = app(TrailSimulatorServiceContract::class);
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $cnpj_company = $this->realEstateAgency->company->cnpj;
        $name_company = $this->realEstateAgency->company->social_reason;
        $phone_company = $this->realEstateAgency->company->phone;
        $email_company = $this->realEstateAgency->company->email;
        $address_company = $this->realEstateAgency->company->full_address;
        $marital_status_company = $this->realEstateAgency->company->marital_status->getLabel(); 

        $unit_number = $this->realEstateAgency->unit_number; 
        $square_meter = $this->realEstateAgency->square_meter;
        $floor = $this->realEstateAgency->floor;
        $bedroom_number = $this->realEstateAgency->bedroom_number;
        $parking_number = $this->realEstateAgency->parking_number;
        $suites_number = $this->realEstateAgency->suites_number;
        $registration_number = $this->realEstateAgency->registration_number;
        $water_register = $this->realEstateAgency->water_register;
        $solar_position = $this->realEstateAgency->solar_position;
        $property_value = $this->realEstateAgency->value;

        $instalments = 24 ;

        $projected_sale_value = $this->trailSimulatorService->calculatePropertyValueProjected($this->realEstateAgency->property->value, $instalments);
        $average_monthly_value = $this->trailSimulatorService->calculateInstallmentValue($projected_sale_value, 0, $instalments);
        $amount_received_trail = $this->trailSimulatorService->valueToBePayedOnTrail($projected_sale_value);
       
        $amount_received_balance = $average_monthly_value * $instalments ;
        // Formatar 
        $average_monthly_value = number_format($average_monthly_value, 2, ',', '.');
        $amount_received_trail = number_format($amount_received_trail, 2, ',', '.');
        $amount_received_balance = number_format($amount_received_balance, 2, ',', '.');

        $dados = [
            'termsTitle' => 'TERMO DE AGENCIAMENTO DE IMÓVEL',
            'infoOwner' => "$name_company, com CNPJ/CPF: $cnpj_company, $marital_status_company, endereço: $address_company, contato: $phone_company, email: $email_company",
            'infoTrail' => "",
            'infoProperty' => "Numero da unidade: $unit_number<br> Andar: $floor<br>Área privativa: 
            $square_meter m²<br>Dormitórios: $bedroom_number<br> Suítes: $suites_number<br> Vagas de garagem: 
            $parking_number<br> Iscrição IPTU: $registration_number<br>Iscrição e concessionária de água e esgoto: 
            $water_register<br> Posição solar: $solar_position ",
            'currentPropertyValue' => number_format($property_value, 2,',', '.'),
            'saleValue' => number_format($projected_sale_value,  2,',', '.'),
            'adjustment' => '0.42',
            'amountReceivedTrail' => $amount_received_trail,
            'amountReceivedBalance' => $amount_received_balance,
            'averageMonthlyValue' => $average_monthly_value,
        ];

        $response =  $this->pdfService->generateTermoPdf($dados); 

        if ($response['status'] === 'success') {
            $signers = [
                    "signers" => [
                        [
                            "email" => $email_company,
                            "positions" => [
                                ["x" => "10", "y" => "20", "z" => "30"],
                                ["x" => "15", "y" => "25", "z" => "35"]
                            ]
                        ]
                    ]
                ];

        try {
            $documentAttributes = $this->documentSignService->createDocumentAttributes($signers);
            $this->documentSignService->createDocument($documentAttributes);
        } catch (\Exception $e) {
            Log::error('Failed to create document: ' . $e->getMessage());
            throw $e;
        }
        
        } else {
            Log::error($response['message']);
        }
    }
}


