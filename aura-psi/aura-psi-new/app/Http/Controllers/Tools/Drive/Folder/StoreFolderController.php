<?php

namespace App\Http\Controllers\Tools\Drive\Folder;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class StoreFolderController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = Auth::user();
        $user_id = $user->id;

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255|regex:/^[a-zA-Z0-9\s\-_\.]+$/',
                'parent_id' => 'nullable|exists:folders,id'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dados inválidos',
                'errors' => $e->errors()
            ], 422);
        }

        if (!empty($validated['parent_id'])) {
            $parentFolder = Folder::where('id', $validated['parent_id'])
                ->where('user_id', $user_id)
                ->first();

            if (!$parentFolder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pasta pai não encontrada ou sem permissão'
                ], 404);
            }
        }

        $existingFolder = Folder::where('user_id', $user_id)
            ->where('parent_id', $validated['parent_id'])
            ->where('name', $validated['name'])
            ->first();

        if ($existingFolder) {
            return response()->json([
                'success' => false,
                'message' => 'Já existe uma pasta com este nome'
            ], 409);
        }

        $folder = Folder::create([
            'name' => $validated['name'],
            'parent_id' => $validated['parent_id'] ?? null,
            'user_id' => $user_id,
        ]);

        $folder->updatePath();

        return response()->json([
            'success' => true,
            'message' => 'Pasta criada com sucesso',
            'folder' => $folder
        ]);
    }
}
