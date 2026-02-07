<?php

namespace App\Services\AgencyTermService;

use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use PhpOffice\PhpWord\TemplateProcessor;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Writer\HTML;

class AgencyTermService
{
    public function generateTerm(array $dados)
    {
        $templatePath = resource_path('templates/termo-base.docx');

        if (!file_exists($templatePath)) {
            return ['status' => 'error', 'message' => 'Template não encontrado: ' . $templatePath];
        }

        try {
            $templateProcessor = new TemplateProcessor($templatePath);

            $templateProcessor->setValue('sellerName', $dados['seller']['nome'] ?? '');
            $templateProcessor->setValue('sellerMaritalStatus', $dados['seller']['estado_civil'] ?? '');
            $templateProcessor->setValue('sellerRg', $dados['seller']['rg'] ?? '');
            $templateProcessor->setValue('sellerCpf', $dados['seller']['cpf'] ?? '');
            $templateProcessor->setValue('sellerAddress', $dados['seller']['address'] ?? '');
            $templateProcessor->setValue('sellerProfession', $dados['seller']['profession'] ?? '');
            $templateProcessor->setValue('sellerPhone', $dados['seller']['phone'] ?? '');
            $templateProcessor->setValue('sellerEmail', $dados['seller']['email'] ?? '');

            $templateProcessor->setValue('enterpriseName', $dados['enterprise']['name'] ?? '');
            $templateProcessor->setValue('propertyName', $dados['property']['name'] ?? '');
            $templateProcessor->setValue('propertyAddress', $dados['property']['address'] ?? '');

            $templateProcessor->setValue('propertyValue', $dados['currentPropertyValue'] ?? '0,00');
            $templateProcessor->setValue('propertyProjectedValue', $dados['saleValue'] ?? '0,00');
            $templateProcessor->setValue('averageMonthlyValue', $dados['averageMonthlyValue'] ?? '0,00');
            $templateProcessor->setValue('amountReceivedBalance', $dados['amountReceivedBalance'] ?? '0,00');
            $templateProcessor->setValue('date', Carbon::now()->format('d/m/Y'));
            $templateProcessor->setValue('brokerName', $dados['broker']['name']);
            $templateProcessor->setValue('brokerCpf', $dados['broker']['cpf']);

            $tempDocxPath = storage_path('app/temp/termo_filled.docx');

            if (!file_exists(dirname($tempDocxPath))) {
                mkdir(dirname($tempDocxPath), 0755, true);
            }

            $templateProcessor->saveAs($tempDocxPath);

            $phpWord = IOFactory::load($tempDocxPath);
            $htmlWriter = new HTML($phpWord);
            $htmlContent = $htmlWriter->getContent();

            $pdf = Pdf::loadHTML($htmlContent);
            $pdf->setPaper('a4', 'portrait');
            $pdfPath = base_path('storage/autentique/');

            if (!file_exists($pdfPath)) {
                mkdir($pdfPath, 0755, true);
            }

            $fullPdfPath = $pdfPath . 'termo.pdf';
            $pdf->save($fullPdfPath);

            @unlink($tempDocxPath);

            return ['status' => 'success', 'message' => 'PDF gerado com sucesso', 'path' => $fullPdfPath];

        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => 'Erro ao gerar PDF: ' . $e->getMessage()];
        }
    }
}
