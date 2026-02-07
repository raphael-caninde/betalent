<?php

namespace App\Http\Controllers\Tools\Drive\Folder;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Crypt;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use ZipArchive;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Shared\Html;

class DownloadFolderController extends Controller
{
    public function __invoke(string $folderId): Response|BinaryFileResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        $folder = Folder::where('id', $folderId)
            ->where('user_id', $user_id)
            ->first();

        if (!$folder) {
            return response('Pasta não encontrada ou você não tem permissão', 404);
        }

        try {
            $zipFileName = 'pasta_' . $folder->name . '_' . time() . '.zip';
            $zipPath = storage_path('app/temp/' . $zipFileName);

            if (!file_exists(dirname($zipPath))) {
                mkdir(dirname($zipPath), 0755, true);
            }

            $zip = new ZipArchive;
            if ($zip->open($zipPath, ZipArchive::CREATE) !== TRUE) {
                return response('Erro ao criar arquivo ZIP', 500);
            }

            $this->addFolderToZip($zip, $folder, '');

            $zip->close();

            return response()->download($zipPath, $folder->name . '.zip')->deleteFileAfterSend();

        } catch (\Exception $e) {
            return response('Erro ao processar download: ' . $e->getMessage(), 500);
        }
    }

    private function addFolderToZip(ZipArchive $zip, Folder $folder, string $parentPath): void
    {
        $currentPath = $parentPath . $folder->name . '/';
        $zip->addEmptyDir($currentPath);

        foreach ($folder->files as $file) {
            try {
                if ($file->is_platform) {
                    $this->addPlatformFileToZip($zip, $file, $currentPath);
                } else {
                    $this->addTraditionalFileToZip($zip, $file, $currentPath);
                }

            } catch (\Exception $e) {
                $zip->addFromString($currentPath . 'ERRO_' . $file->original_name . '.txt',
                    'Erro ao processar arquivo: ' . $e->getMessage());
            }
        }

        foreach ($folder->children as $childFolder) {
            $this->addFolderToZip($zip, $childFolder, $currentPath);
        }
    }

    private function addPlatformFileToZip(ZipArchive $zip, $file, string $currentPath): void
    {
        try {
            $htmlContent = Crypt::decrypt($file->content, false);

            $docxContent = $this->convertHtmlToDocx($htmlContent, $file->original_name);

            $filename = pathinfo($file->original_name, PATHINFO_FILENAME) . '.docx';

            $zip->addFromString($currentPath . $filename, $docxContent);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao processar arquivo da plataforma: ' . $e->getMessage());
        }
    }

    private function addTraditionalFileToZip(ZipArchive $zip, $file, string $currentPath): void
    {
        try {
            $encryptedContent = Storage::disk('s3')->get($file->path);

            if (empty($encryptedContent)) {
                $zip->addFromString($currentPath . 'ERRO_' . $file->original_name . '.txt',
                    'Arquivo vazio no S3');
                return;
            }

            $base64Content = Crypt::decrypt($encryptedContent);
            $originalContent = base64_decode($base64Content, true);

            if ($originalContent === false) {
                $zip->addFromString($currentPath . 'ERRO_' . $file->original_name . '.txt',
                    'Erro ao decodificar base64');
                return;
            }

            $zip->addFromString($currentPath . $file->original_name, $originalContent);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao processar arquivo: ' . $e->getMessage());
        }
    }

    private function convertHtmlToDocx(string $htmlContent, string $originalFilename): string
    {
        try {
            $phpWord = new PhpWord();
            $section = $phpWord->addSection();

            Html::addHtml($section, $htmlContent);

            $tempFile = tempnam(sys_get_temp_dir(), 'docx_');
            $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
            $objWriter->save($tempFile);

            $content = file_get_contents($tempFile);
            unlink($tempFile);

            return $content;

        } catch (\Exception $e) {
            return $this->createErrorDocx($originalFilename, $e->getMessage());
        }
    }

    private function createErrorDocx(string $originalFilename, string $error): string
    {
        try {
            $phpWord = new PhpWord();
            $section = $phpWord->addSection();

            $section->addTitle('Erro na Conversão', 1);
            $section->addText('Não foi possível converter o arquivo: ' . $originalFilename);
            $section->addText('Erro: ' . $error);

            $tempFile = tempnam(sys_get_temp_dir(), 'error_docx_');
            $objWriter = IOFactory::createWriter($phpWord, 'Word2007');
            $objWriter->save($tempFile);

            $content = file_get_contents($tempFile);
            unlink($tempFile);

            return $content;

        } catch (\Exception $e) {
            return '';
        }
    }
}
