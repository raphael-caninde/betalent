<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Crypt;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Shared\Html;

class DownloadFileController extends Controller
{
    public function __invoke(string $fileId): Response|BinaryFileResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        $file = File::where('id', $fileId)
            ->where('user_id', $user_id)
            ->first();

        if (!$file) {
            return response('Arquivo não encontrado ou você não tem permissão', 404);
        }

        try {
            if ($file->is_platform) {
                return $this->downloadPlatformFile($file);
            } else {
                return $this->downloadTraditionalFile($file);
            }

        } catch (\Exception $e) {
            return response('Erro ao processar download: ' . $e->getMessage(), 500);
        }
    }

    private function downloadPlatformFile(File $file): BinaryFileResponse
    {
        try {
            $htmlContent = Crypt::decrypt($file->content, false);

            $baseName = pathinfo($file->original_name, PATHINFO_FILENAME);

            $docxContent = $this->convertHtmlToDocx($htmlContent, $file->original_name);

            $downloadFilename = $baseName . '.docx';

            $tempPath = storage_path('app/temp/' . uniqid() . '_' . $downloadFilename);


            if (!file_exists(dirname($tempPath))) {
                mkdir(dirname($tempPath), 0755, true);
            }

            file_put_contents($tempPath, $docxContent);

            return response()
                ->download($tempPath, $downloadFilename, [
                    'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'Content-Disposition' => 'attachment; filename="' . $downloadFilename . '"',
                    'Accept-Ranges' => 'bytes',
                    'Cache-Control' => 'no-cache'
                ])
                ->deleteFileAfterSend();

        } catch (\Exception $e) {
            throw new \Exception('Erro ao processar arquivo da plataforma: ' . $e->getMessage());
        }
    }

    private function downloadTraditionalFile(File $file): BinaryFileResponse
    {
        try {
            if (!Storage::disk('s3')->exists($file->path)) {
                throw new \Exception('Arquivo não encontrado no servidor');
            }

            $encryptedContent = Storage::disk('s3')->get($file->path);
            $base64Content = Crypt::decrypt($encryptedContent);
            $originalContent = base64_decode($base64Content, true);

            if ($originalContent === false) {
                throw new \Exception('Erro ao decodificar arquivo');
            }

            $tempPath = storage_path('app/temp/' . uniqid() . '_' . $file->filename);

            if (!file_exists(dirname($tempPath))) {
                mkdir(dirname($tempPath), 0755, true);
            }

            file_put_contents($tempPath, $originalContent);

            return response()
                ->download($tempPath, $file->original_name)
                ->deleteFileAfterSend();

        } catch (\Exception $e) {
            throw new \Exception('Erro ao processar arquivo tradicional: ' . $e->getMessage());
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
            throw new \Exception('Falha crítica na conversão: ' . $e->getMessage());
        }
    }
}
