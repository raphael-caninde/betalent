<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Inertia\Inertia;

class SeeFilePageController extends Controller
{
    public function __invoke(Request $request, string $fileId)
    {
        $user = Auth::user();
        $user_id = $user->id;

        $file = File::where('id', $fileId)
            ->where('user_id', $user_id)
            ->with(['folder', 'user'])
            ->first();

        if (!$file) {
            abort(404, 'Arquivo não encontrado ou você não tem permissão');
        }

        $fileContent = $this->getPlatformFileContent($file);

        $fileData = [
            'id' => $file->id,
            'name' => $file->original_name,
            'type' => $file->file_type,
            'path' => $file->folder ? $file->folder->getFullPath() . '/' . $file->original_name : $file->original_name,
            'created_at' => $file->created_at->format('Y-m-d H:i:s'),
            'updated_at' => $file->updated_at->format('Y-m-d H:i:s'),
            'folder_id' => $file->folder_id,
            'folder_name' => $file->folder ? $file->folder->name : 'Raiz',
            'is_platform' => $file->is_platform,
            'is_editable' => true,
            'content' => $fileContent['content'],
            'error' => $fileContent['error'] ?? null,
        ];

        return Inertia::render('Tools/Drive/SeeFile', [
            'file' => $fileData
        ]);
    }

    private function getPlatformFileContent(File $file): array
    {
        try {
            $htmlContent = Crypt::decrypt($file->content, false);

            return [
                'content' => $htmlContent,
                'error' => null
            ];

        } catch (\Exception $e) {
            return [
                'content' => null,
                'error' => 'Erro ao carregar conteúdo: ' . $e->getMessage()
            ];
        }
    }
}
