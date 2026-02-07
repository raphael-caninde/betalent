<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Folder extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'name',
        'user_id',
        'parent_id',
        'path'
    ];

    protected $casts = [
        'user_id' => 'integer',
        'parent_id' => 'string',
    ];

    protected $keyType = 'string';
    public $incrementing = false;

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Folder::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Folder::class, 'parent_id');
    }

    public function files(): HasMany
    {
        return $this->hasMany(File::class);
    }

    public function getFullPath(): string
    {
        if ($this->parent) {
            return $this->parent->getFullPath() . '/' . $this->name;
        }

        return $this->name;
    }

    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeRoot($query)
    {
        return $query->whereNull('parent_id');
    }

    public function isChildOf(Folder $folder): bool
    {
        if ($this->parent_id === $folder->id) {
            return true;
        }

        if ($this->parent) {
            return $this->parent->isChildOf($folder);
        }

        return false;
    }

    public function isRoot(): bool
    {
        return is_null($this->parent_id);
    }

    public function getTotalFilesCount(): int
    {
        $count = $this->files()->count();

        foreach ($this->children as $child) {
            $count += $child->getTotalFilesCount();
        }

        return $count;
    }

    public function updatePath(): void
    {
        $this->path = $this->generateS3Path();
        $this->save();


        foreach ($this->children as $child) {
            $child->updatePath();
        }
    }

    private function generateS3Path(): string
    {
        $userPath = 'users/' . $this->user_id;
        $fullPath = $userPath . '/' . $this->getFullPath();

        return $fullPath;
    }
}
