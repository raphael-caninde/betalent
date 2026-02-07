<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class UpdateFileController extends Controller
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
            if ($request->hasFile('file')) {
                $validated = $request->validate([
                    'file' => 'required|file|max:10240',
                    'folder_id' => 'nullable|exists:folders,id'
                ]);
                return $this->updateTraditionalFile($file, $request, $validated);
            } else {
                $validated = $request->validate([
                    'file' => 'required|string',
                    'folder_id' => 'nullable|exists:folders,id'
                ]);
                return $this->updatePlatformFile($file, $validated);
            }

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dados inválidos',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao atualizar arquivo: ' . $e->getMessage()
            ], 500);
        }
    }

    private function updateTraditionalFile(File $file, Request $request, array $validated): JsonResponse
    {
        try {
            if (!empty($validated['folder_id'])) {
                $folder = Folder::where('id', $validated['folder_id'])
                    ->where('user_id', $file->user_id)
                    ->first();

                if (!$folder) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Pasta não encontrada ou você não tem permissão'
                    ], 404);
                }
            }

            if (Storage::disk('s3')->exists($file->path)) {
                Storage::disk('s3')->delete($file->path);
            }

            $uploadedFile = $request->file('file');
            $originalName = $uploadedFile->getClientOriginalName();
            $fileType = $uploadedFile->getMimeType();
            $encryptedFilename = Str::uuid() . '.encrypted';

            $fileContent = file_get_contents($uploadedFile->getRealPath());
            $base64Content = base64_encode($fileContent);
            $encryptedContent = Crypt::encrypt($base64Content);

            $userPath = 'users/' . $file->user_id;
            if (!empty($validated['folder_id'])) {
                $folder = Folder::find($validated['folder_id']);
                $s3Path = $folder->path . '/' . $encryptedFilename;
            } else {
                $s3Path = $userPath . '/' . $encryptedFilename;
            }

            Storage::disk('s3')->put($s3Path, $encryptedContent);

            $file->update([
                'folder_id' => $validated['folder_id'] ?? $file->folder_id,
                'original_name' => $originalName,
                'filename' => $encryptedFilename,
                'path' => $s3Path,
                'file_type' => $fileType,
                'is_platform' => false,
                'content' => null
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Arquivo atualizado com sucesso',
                'file' => $file->fresh()
            ]);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao atualizar arquivo: ' . $e->getMessage());
        }
    }

    private function updatePlatformFile(File $file, array $validated): JsonResponse
    {
        try {
            if (!empty($validated['folder_id'])) {
                $folder = Folder::where('id', $validated['folder_id'])
                    ->where('user_id', $file->user_id)
                    ->first();

                if (!$folder) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Pasta não encontrada ou você não tem permissão'
                    ], 404);
                }
            }

            $htmlContent = $validated['file'];
            $encryptedContent = Crypt::encrypt($htmlContent, false);

            $newPath = $this->generatePath($file->user_id, $validated['folder_id']);

            $file->update([
                'folder_id' => $validated['folder_id'] ?? $file->folder_id,
                'content' => $encryptedContent,
                'path' => $newPath,
                'is_platform' => true
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Documento atualizado com sucesso',
                'file' => $file->fresh()
            ]);

        } catch (\Exception $e) {
            throw new \Exception('Erro ao atualizar arquivo: ' . $e->getMessage());
        }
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
