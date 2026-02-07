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

class UploadFileController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        try {
            $validated = $request->validate([
                'files' => 'required|array',
                'files.*' => 'file|max:10240',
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

        $uploadedFiles = [];
        $errors = [];

        foreach ($request->file('files') as $uploadedFile) {
            try {
                $originalName = $uploadedFile->getClientOriginalName();
                $fileType = $uploadedFile->getMimeType();
                $encryptedFilename = Str::uuid() . '.encrypted';

                $fileContent = file_get_contents($uploadedFile->getRealPath());
                $base64Content = base64_encode($fileContent);
                $encryptedContent = Crypt::encrypt($base64Content);

                $userPath = 'users/' . $user_id;
                if (!empty($validated['folder_id'])) {
                    $folder = Folder::find($validated['folder_id']);
                    $s3Path = $folder->path . '/' . $encryptedFilename;
                } else {
                    $s3Path = $userPath . '/' . $encryptedFilename;
                }

                Storage::disk('s3')->put($s3Path, $encryptedContent);

                $file = File::create([
                    'user_id' => $user_id,
                    'folder_id' => $validated['folder_id'] ?? null,
                    'original_name' => $originalName,
                    'filename' => $encryptedFilename,
                    'path' => $s3Path,
                    'file_type' => $fileType,
                    'is_platform' => false,
                ]);

                $uploadedFiles[] = $file;

            } catch (\Exception $e) {
                $errors[] = [
                    'file' => $uploadedFile->getClientOriginalName(),
                    'error' => $e->getMessage()
                ];
            }
        }

        $successMessage = null;
        $errorMessage = null;

        if (count($uploadedFiles) > 0) {
            $successMessage = count($uploadedFiles) === 1
                ? 'Arquivo enviado com sucesso'
                : count($uploadedFiles) . ' arquivos enviados com sucesso';
        }

        if (count($errors) > 0) {
            $errorMessage = 'Alguns arquivos não puderam ser enviados: ' .
                implode(', ', array_column($errors, 'file'));
        }

        $responseData = [
            'success' => count($uploadedFiles) > 0,
            'message' => $successMessage ?: $errorMessage,
            'uploaded_files' => $uploadedFiles,
            'folder_id' => $validated['folder_id'] ?? null
        ];

        if (count($errors) > 0) {
            $responseData['errors'] = $errors;
        }

        return response()->json($responseData, count($uploadedFiles) > 0 ? 201 : 400);
    }
}
