<?php

namespace App\Http\Controllers\Tools\Drive;

use App\Http\Controllers\Controller;
use App\Models\Folder;
use App\Models\File;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DriveIndexController extends Controller
{
    public function __invoke()
    {
        $user = Auth::user();
        $user_id = $user->id;

        $rootFolders = Folder::where('user_id', $user_id)
            ->whereNull('parent_id')
            ->orderBy('name')
            ->get()
            ->map(function ($folder) {
                return [
                    'id' => $folder->id,
                    'type' => 'folder',
                    'name' => $folder->name,
                    'lastModified' => $folder->updated_at->diffForHumans(),
                    'created_at' => $folder->created_at,
                    'updated_at' => $folder->updated_at,
                    'itemCount' => $folder->children()->count() + $folder->files()->count(),
                ];
            });

        $rootFiles = File::where('user_id', $user_id)
            ->whereNull('folder_id')
            ->orderBy('original_name')
            ->get()
            ->map(function ($file) {
                return [
                    'id' => $file->id,
                    'type' => 'file',
                    'name' => $file->original_name,
                    'lastModified' => $file->updated_at->diffForHumans(),
                    'fileType' => $file->file_type,
                    'created_at' => $file->created_at,
                    'updated_at' => $file->updated_at,
                    'is_platform' => $file->is_platform
                ];
            });

        $items = $rootFolders->concat($rootFiles)->values();

        return Inertia::render('Tools/Drive/Index', [
            'currentFolder' => null,
            'items' => $items,
            'breadcrumb' => [['name' => 'Raiz', 'id' => null]],
            'isAtRoot' => true,
        ]);
    }
}
