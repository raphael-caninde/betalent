<?php

namespace App\Http\Controllers\Tools\Drive\File;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class RenameFileController extends Controller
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
                'name' => 'required|string|max:255'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dados inválidos',
                'errors' => $e->errors()
            ], 422);
        }

        $existingFile = File::where('user_id', $user_id)
            ->where('folder_id', $file->folder_id)
            ->where('original_name', $validated['name'])
            ->where('id', '!=', $file->id)
            ->first();

        if ($existingFile) {
            return response()->json([
                'success' => false,
                'message' => 'Já existe um arquivo com este nome nesta localização'
            ], 409);
        }

        $file->update(['original_name' => $validated['name']]);

        return response()->json([
            'success' => true,
            'message' => 'Arquivo renomeado com sucesso',
            'file' => $file->fresh()
        ]);
    }
}
