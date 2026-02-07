<?php

namespace App\Models;

use App\Scopes\UserScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OldSubscription extends Model
{
    use HasFactory;

    /**
     * Relação entre a assinatura e o usuário.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relação entre a assinatura e o Ferramenta.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function tool(): BelongsTo
    {
        return $this->belongsTo(Tool::class);
    }

    /**
     * Verifica se a assinatura está ativa.
     *
     * @return bool
     */
    public function isActive(): bool
    {
        return $this->expires_at > now();
    }

    protected static function booted()
    {
        static::addGlobalScope(new UserScope());
    }
}
