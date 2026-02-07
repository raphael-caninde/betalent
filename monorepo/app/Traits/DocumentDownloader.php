<?php

namespace App\Traits;

use Filament\Notifications\Notification;
use ZipArchive;

trait DocumentDownloader
{
    public function documentsDownload($model, array $collections = [])
    {
        $mediaItems = collect();
    
        // Se nenhuma coleção for fornecida, usa as coleções padrão
        if (empty($collections)) {
            $collections = [
                'civil_status_doc',
                'cpf_rg_doc',
                'other_docs',
                'spouse_cpf_rg_doc'
            ];
        }
    
        foreach ($collections as $collection) {
            $mediaItems = $mediaItems->merge($model->getMedia($collection));
        }
    
        if ($mediaItems->isEmpty()) {
             
            Notification::make()
            ->title('Nenhum Arquivo Disponível')
            ->body('Desculpe, mas não encontramos nenhum arquivo para baixar.')
            ->danger()
            ->send();

            return;
        }

        $firstName = explode(' ', $model->name?? $model->social_reason)[0];
        $path = "app/public/{$firstName}_documents.zip";
        $zipFilePath = storage_path($path);

        $zip = new ZipArchive();
    
        if ($zip->open($zipFilePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            
            Notification::make()
            ->title('Arquivo zip')
            ->body('Erro ao criar o arquivo ZIP.')
            ->danger()
            ->send();

            return;
        }

        foreach ($mediaItems as $media) {
            $zip->addFile($media->getPath(), $media->file_name);
        }
    
        $zip->close();
    
        return response()->download($zipFilePath)->deleteFileAfterSend(true);
    }
}
