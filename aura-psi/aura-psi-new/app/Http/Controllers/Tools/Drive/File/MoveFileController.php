<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class MoveFileController extends Controller
{
    public function __invoke(Request $request, string $fileId): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        $file = File::where('id', $fileId)
            ->where('user_id', $user_id)
            ->first();

        if (!$file) {
            return response()->json([
                'success' => false,
                'message' => 'Arquivo não encontrado ou você não tem permissão'
            ], 404);
        }

        try {
            $validated = $request->validate([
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
            $targetFolder = Folder::where('id', $validated['folder_id'])
                ->where('user_id', $user_id)
                ->first();

            if (!$targetFolder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pasta de destino não encontrada ou você não tem permissão'
                ], 404);
            }
        }

        try {
            if ($file->is_platform) {
                return $this->movePlatformFile($file, $validated['folder_id']);
            } else {
                return $this->moveTraditionalFile($file, $validated['folder_id'], $user_id);
            }

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao mover arquivo: ' . $e->getMessage()
            ], 500);
        }
    }

    private function movePlatformFile(File $file, ?string $folderId): JsonResponse
    {
        try {
            $newPath = $this->generatePlatformPath($file->user_id, $folderId);

            if ($file->folder_id === $folderId) {
                return response()->json([
                    'success' => true,
                    'message' => 'Arquivo já está na pasta de destino',
                    'file' => $file
                ]);
            }

            $file->update([
                'folder_id' => $folderId,
                'path' => $newPath,
            ]);

            $message = $folderId
                ? 'Arquivo da plataforma movido para a pasta com sucesso'
                : 'Arquivo da plataforma movido para a raiz com sucesso';

            return response()->json([
                'success' => true,
                'message' => $message,
                'file' => $file->fresh()
            ]);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao mover arquivo da plataforma: ' . $e->getMessage());
        }
    }

    private function moveTraditionalFile(File $file, ?string $folderId, int $userId): JsonResponse
    {
        try {
            $oldS3Path = $file->path;
            $newS3Path = $this->generateS3Path($userId, $folderId, $file->filename);

            if ($oldS3Path === $newS3Path) {
                return response()->json([
                    'success' => true,
                    'message' => 'Arquivo já está na pasta de destino',
                    'file' => $file
                ]);
            }

            if (Storage::disk('s3')->exists($oldS3Path)) {
                $fileContent = Storage::disk('s3')->get($oldS3Path);
                Storage::disk('s3')->put($newS3Path, $fileContent);
                Storage::disk('s3')->delete($oldS3Path);
            }

            $file->update([
                'folder_id' => $folderId,
                'path' => $newS3Path,
            ]);

            $message = $folderId
                ? 'Arquivo tradicional movido para a pasta com sucesso'
                : 'Arquivo tradicional movido para a raiz com sucesso';

            return response()->json([
                'success' => true,
                'message' => $message,
                'file' => $file->fresh()
            ]);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao mover arquivo tradicional: ' . $e->getMessage());
        }
    }

    private function generatePlatformPath(int $userId, ?string $folderId): string
    {
        $userPath = 'users/' . $userId;

        if ($folderId) {
            $folder = Folder::find($folderId);
            return $folder->path ?? $userPath;
        }

        return $userPath;
    }

    private function generateS3Path(int $userId, ?string $folderId, string $filename): string
    {
        $userPath = 'users/' . $userId;

        if ($folderId) {
            $folder = Folder::find($folderId);
            return $folder->path . '/' . $filename;
        }

        return $userPath . '/' . $filename;
    }
}
