<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Crypt;

class GetFileContentController extends Controller
{
    public function __invoke(string $fileId): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        $file = File::where('id', $fileId)
            ->where('user_id', $user_id)
            ->first();

        if (!$file) {
            return response()->json([
                'message' => 'Arquivo não encontrado ou você não tem permissão'
            ], 404);
        }

        try {
            if (!Storage::disk('s3')->exists($file->path)) {
                return response()->json([
                    'message' => 'Arquivo não encontrado no servidor'
                ], 404);
            }

            $encryptedContent = Storage::disk('s3')->get($file->path);
            $decryptedContent = Crypt::decrypt($encryptedContent);

            if ($this->isTextFile($file->file_type)) {
                return response()->json([
                    'content' => $decryptedContent,
                    'type' => 'text'
                ]);
            }

            return response()->json([
                'message' => 'Tipo de arquivo não suportado para edição',
                'type' => $file->file_type
            ], 422);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erro ao carregar conteúdo: ' . $e->getMessage()
            ], 500);
        }
    }

    private function isTextFile(string $fileType): bool
    {
        return in_array($fileType, [
            'text/plain',
            'text/html',
            'text/css',
            'text/javascript',
            'application/json'
        ]);
    }
}
