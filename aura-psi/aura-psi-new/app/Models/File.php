<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class File extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'user_id',
        'folder_id',
        'file_type',
        'original_name',
        'filename',
        'path',
        'is_platform',
        'content'
    ];

    protected $casts = [
        'user_id' => 'integer',
        'folder_id' => 'string',
    ];

    protected $keyType = 'string';
    public $incrementing = false;

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(Folder::class);
    }

    public function scopeInFolder($query, $folderId)
    {
        return $query->where('folder_id', $folderId);
    }

    public function getFullPath(): string
    {
        return $this->folder->getFullPath() . '/' . $this->original_name;
    }
}
