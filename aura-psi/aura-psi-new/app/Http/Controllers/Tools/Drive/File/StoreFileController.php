<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\ValidationException;

class StoreFileController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        try {
            $validated = $request->validate([
                'content' => 'required|string',
                'filename' => 'required|string|max:255',
                'folder_id' => 'nullable|exists:folders,id'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dados inválidos',
                'errors' => $e->errors()
            ], 422);
        }

        if (!empty($validated['folder_id'])) {
            $folder = Folder::where('id', $validated['folder_id'])
                ->where('user_id', $user_id)
                ->first();

            if (!$folder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pasta não encontrada ou você não tem permissão'
                ], 404);
            }
        }

        try {
            $htmlContent = $validated['content'];
            $filename = $this->sanitizeFilename($validated['filename']);

            if (!str_ends_with(strtolower($filename), '.docx')) {
                $filename .= '.docx';
            }

            $cryptContent = Crypt::encrypt($htmlContent, false);

            $path = $this->generatePath($user_id, $validated['folder_id']);

            $file = File::create([
                'user_id' => $user_id,
                'folder_id' => $validated['folder_id'] ?? null,
                'original_name' => $filename,
                'filename' => $filename,
                'path' => $path,
                'file_type' => 'text/html',
                'is_platform' => true,
                'content' => $cryptContent
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Documento criado e salvo com sucesso',
                'file' => $file
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao salvar documento: ' . $e->getMessage()
            ], 500);
        }
    }

    private function sanitizeFilename(string $filename): string
    {
        $filename = preg_replace('/[^a-zA-Z0-9\s\-\.]/', '', $filename);

        $filename = preg_replace('/\s+/', '_', trim($filename));

        return substr($filename, 0, 200);
    }

    private function generatePath(int $userId, ?string $folderId): string
    {
        $basePath = 'users/' . $userId;

        if ($folderId) {
            $folder = Folder::find($folderId);
            return $folder->path;
        }

        return $basePath;
    }
}
