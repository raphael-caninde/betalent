<?php

namespace App\Http\Controllers\Tools\Drive\Folder;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class RenameFolderController extends Controller
{
    public function __invoke(Request $request, string $folderId): JsonResponse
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
            $validated = $request->validate([
                'name' => 'required|string|max:255|regex:/^[a-zA-Z0-9\s\-_\.]+$/'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dados inválidos',
                'errors' => $e->errors()
            ], 422);
        }

        $existingFolder = Folder::where('user_id', $user_id)
            ->where('parent_id', $folder->parent_id)
            ->where('name', $validated['name'])
            ->where('id', '!=', $folder->id)
            ->first();

        if ($existingFolder) {
            return response()->json([
                'success' => false,
                'message' => 'Já existe uma pasta com este nome nesta localização'
            ], 409);
        }

        $folder->update(['name' => $validated['name']]);
        $folder->updatePath();

        return response()->json([
            'success' => true,
            'message' => 'Pasta renomeada com sucesso',
            'folder' => $folder
        ]);
    }
}
