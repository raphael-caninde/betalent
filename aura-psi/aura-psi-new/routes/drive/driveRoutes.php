<?php

use App\Http\Controllers\Tools\Drive\Access\LockDriveController;
use App\Http\Controllers\Tools\Drive\Access\LockedPageController;
use App\Http\Controllers\Tools\Drive\Access\VerifyDriveAccess;
use App\Http\Controllers\Tools\Drive\DriveIndexController;
use App\Http\Controllers\Tools\Drive\File\DeleteFileController;
use App\Http\Controllers\Tools\Drive\File\DownloadFileController;
use App\Http\Controllers\Tools\Drive\File\MoveFileController;
use App\Http\Controllers\Tools\Drive\File\RenameFileController;
use App\Http\Controllers\Tools\Drive\File\SeeFilePageController;
use App\Http\Controllers\Tools\Drive\File\StoreFileController;
use App\Http\Controllers\Tools\Drive\File\UpdateFileController;
use App\Http\Controllers\Tools\Drive\File\UploadFileController;
use App\Http\Controllers\Tools\Drive\Folder\DeleteFolderController;
use App\Http\Controllers\Tools\Drive\Folder\DownloadFolderController;
use App\Http\Controllers\Tools\Drive\Folder\ListFolderContentController;
use App\Http\Controllers\Tools\Drive\Folder\RenameFolderController;
use App\Http\Controllers\Tools\Drive\Folder\StoreFolderController;
use App\Http\Middleware\DriveAccess;
use Illuminate\Support\Facades\Route;

Route::prefix('drive')->group(function () {
    Route::prefix('unlocked')->middleware([DriveAccess::class])->group(function () {
        Route::get('/', DriveIndexController::class)->name('tool.drive.index');

        Route::prefix('file')->group(function () {
            Route::post('/store', StoreFileController::class)->name('tool.drive.store.file');
            Route::post('/upload', UploadFileController::class)->name('tool.drive.upload.file');
            Route::get('/{fileId}', SeeFilePageController::class)->name('tool.drive.get.file');
            Route::put('/move/{fileId}', MoveFileController::class)->name('tool.drive.move.file');
            Route::put('/rename/{fileId}', RenameFileController::class)->name('tool.drive.rename.file');
            Route::put('/update/{fileId}', UpdateFileController::class)->name('tool.drive.update.file');
            Route::post('/download/{fileId}', DownloadFileController::class)->name('tool.drive.download.file');
            Route::delete('/delete/{fileId}', DeleteFileController::class)->name('tool.drive.delete.file');
        });

        Route::prefix('folder')->group(function () {
            Route::get('/content/{folderId?}', ListFolderContentController::class)->name('tool.drive.folder.content');
            Route::post('/store', StoreFolderController::class)->name('tool.drive.store.folder');
            Route::put('/rename/{folderId}', RenameFolderController::class)->name('tool.drive.rename.folder');
            Route::post('/download/{folderId}', DownloadFolderController::class)->name('tool.drive.download.folder');
            Route::delete('/delete/{folderId}', DeleteFolderController::class)->name('tool.drive.delete.folder');
        });

        Route::post('/lock', LockDriveController::class)->name('tool.drive.lock');
    });

    Route::prefix('locked')->group(function () {
        Route::get('/', LockedPageController::class)->name('tool.drive.locked');
    });

    Route::post('/verify-access', VerifyDriveAccess::class)->name('tool.drive.verify.access');
});

