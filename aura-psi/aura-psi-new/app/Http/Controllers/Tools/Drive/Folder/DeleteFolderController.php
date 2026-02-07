<?php

namespace App\Http\Controllers\Tools\Drive\Folder;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class DeleteFolderController extends Controller
{
    public function __invoke(string $folderId): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        $folder = Folder::where('id', $folderId)
            ->where('user_id', $user_id)
            ->first();

        if (!$folder) {
            return response()->json([
                'success' => false,
                'message' => 'Pasta não encontrada ou você não tem permissão'
            ], 404);
        }

        try {
            $parentId = $folder->parent_id;

            $this->deleteAllFiles($folder);
            $folder->delete();

            return response()->json([
                'success' => true,
                'message' => 'Pasta excluída com sucesso',
                'parent_id' => $parentId
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao excluir pasta: ' . $e->getMessage()
            ], 500);
        }
    }

    private function deleteAllFiles(Folder $folder): void
    {
        foreach ($folder->files as $file) {
            if (Storage::disk('s3')->exists($file->path)) {
                Storage::disk('s3')->delete($file->path);
            }
        }

        foreach ($folder->children as $child) {
            $this->deleteAllFiles($child);
        }
    }
}
