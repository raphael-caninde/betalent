<?php

namespace App\Services\Render;

use App\Models\Folder;
use App\Models\File;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RenderDriveService
{
    public function renderDriveIndex(?string $folderId = null, ?string $successMessage = null, ?string $errorMessage = null)
    {
        $user = Auth::user();
        $user_id = $user->id;

        if ($folderId) {
            $folder = Folder::where('id', $folderId)
                ->where('user_id', $user_id)
                ->with('parent')
                ->first();

            $subfolders = $folder->children()
                ->orderBy('name')
                ->get()
                ->map(fn ($folder) => [
                    'id' => $folder->id,
                    'type' => 'folder',
                    'name' => $folder->name,
                    'lastModified' => $folder->updated_at->diffForHumans(),
                    'itemCount' => $folder->children()->count() + $folder->files()->count(),
                ]);

            $files = $folder->files()
                ->orderBy('original_name')
                ->get()
                ->map(fn ($file) => [
                    'id' => $file->id,
                    'type' => 'file',
                    'name' => $file->original_name,
                    'lastModified' => $file->updated_at->diffForHumans(),
                    'fileType' => $file->file_type,
                ]);

            $items = $subfolders->concat($files)->values();
            $breadcrumb = $this->getBreadcrumb($folder);
            $currentFolder = $folder;
            $isAtRoot = false;

        } else {
            $rootFolders = Folder::where('user_id', $user_id)
                ->whereNull('parent_id')
                ->orderBy('name')
                ->get()
                ->map(fn ($folder) => [
                    'id' => $folder->id,
                    'type' => 'folder',
                    'name' => $folder->name,
                    'lastModified' => $folder->updated_at->diffForHumans(),
                    'itemCount' => $folder->children()->count() + $folder->files()->count(),
                ]);

            $rootFiles = File::where('user_id', $user_id)
                ->whereNull('folder_id')
                ->orderBy('original_name')
                ->get()
                ->map(fn ($file) => [
                    'id' => $file->id,
                    'type' => 'file',
                    'name' => $file->original_name,
                    'lastModified' => $file->updated_at->diffForHumans(),
                    'fileType' => $file->file_type,
                ]);

            $items = $rootFolders->concat($rootFiles)->values();
            $breadcrumb = [['name' => 'Raiz', 'id' => null]];
            $currentFolder = null;
            $isAtRoot = true;
        }

        return Inertia::render('Tools/Drive/Index', [
            'currentFolder' => $currentFolder,
            'items' => $items,
            'breadcrumb' => $breadcrumb,
            'isAtRoot' => $isAtRoot,
            'flash' => [
                'success' => $successMessage,
                'error' => $errorMessage,
            ]
        ]);
    }

    private function getBreadcrumb(Folder $folder): array
    {
        $breadcrumb = [];
        $current = $folder;

        while ($current) {
            array_unshift($breadcrumb, [
                'name' => $current->name,
                'id' => $current->id
            ]);
            $current = $current->parent;
        }

        array_unshift($breadcrumb, [
            'name' => 'Raiz',
            'id' => null
        ]);

        return $breadcrumb;
    }
}
