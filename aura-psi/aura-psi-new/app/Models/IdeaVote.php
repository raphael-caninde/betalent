<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class IdeaVote extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'feedback_suggestion_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function idea()
    {
        return $this->belongsTo(FeedbacksAndSuggestion::class, 'feedback_suggestion_id');
    }
}
