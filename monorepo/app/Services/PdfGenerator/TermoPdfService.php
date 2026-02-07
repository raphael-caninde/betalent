<?php

namespace App\Services\PdfGenerator;

use Barryvdh\DomPDF\Facade\Pdf;

class TermoPdfService
{
    public function generateTermoPdf(array $dados)
    {
        $templatePath = resource_path('templates/termo.html');
        $termsTemplate = file_get_contents($templatePath);

        try {

            $termsFilled = str_replace(
                [
                    '{{termsTitle}}',
                    '{{infoOwner}}',
                    '{{infoTrail}}',
                    '{{infoProperty}}',
                    '{{currentPropertyValue}}',
                    '{{saleValue}}',
                    '{{adjustment}}',
                    '{{amountReceivedTrail}}',
                    '{{amountReceivedBalance}}',
                    '{{averageMonthlyValue}}',
                    '{{currentDate}}'
                ],
                [
                    $dados['termsTitle'] ?? 'TERMO DE AGENCIAMENTO DE IMÓVEL',
                    $dados['infoOwner'] ?? '',
                    $dados['infoTrail'] ?? '',
                    $dados['infoProperty'] ?? '',
                    $dados['currentPropertyValue'] ?? '0,00',
                    $dados['saleValue'] ?? '0,00',
                    $dados['adjustment'] ?? '0,00',
                    $dados['amountReceivedTrail'] ?? '0,00',
                    $dados['amountReceivedBalance'] ?? '0,00',
                    $dados['averageMonthlyValue'] ?? '0,00',
                    date('d/m/Y')
                ],
                $termsTemplate
            );

            $pdf = Pdf::loadHTML($termsFilled);

            $path = base_path('storage/autentique/');
            $pdf->save($path . 'termo.pdf');

            return ['status' => 'success', 'message' => 'PDF gerado com sucesso'];
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => 'Erro ao gerar PDF: ' . $e->getMessage()];
        }

    }


}
