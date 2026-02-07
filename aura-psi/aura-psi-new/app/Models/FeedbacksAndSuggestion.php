<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeedbacksAndSuggestion extends Model
{
    /** @use HasFactory<\Database\Factories\FeedbacksAndSuggestionFactory> */
    use HasFactory;

    protected $fillable = [
        'title',
        'type',
        'category',
        'description',
        'type_message',
        'author',
        'date',
        'is_approved',
        'winner',
        'how_to_use',
    ];

    protected $casts = [
        'date'        => 'datetime',
        'is_approved' => 'boolean',
        'winner'      => 'boolean',
    ];

    protected $appends = ['votes'];

    public function votes()
    {
        return $this->hasMany(IdeaVote::class, 'feedback_suggestion_id');
    }

    public function getVotesAttribute()
    {
        return $this->votes()->count();
    }

    public function hasVotedByUser($userId)
    {
        return $this->votes()->where('user_id', $userId)->exists();
    }

    public function getFeedbacksAndSuggestionsByType($type)
    {
        return $this->where('type', $type)->get();
    }

    public function getFeedbacksAndSuggestionsByCategory($category)
    {
        return $this->where('category', $category)->get();
    }

    public function getFeedbacksAndSuggestionsByTypeAndCategory($type, $category)
    {
        return $this->where('type', $type)->where('category', $category)->get();
    }

    public function getFeedbacksAndSuggestionsByTypeAndCategoryAndDate($type, $category, $date)
    {
        return $this->where('type', $type)->where('category', $category)->where('date', $date)->get();
    }

    //obtem a lista de mais votados
    public function getMostVoted()
    {
        return $this->withCount('votes')->orderBy('votes_count', 'desc')->get();
    }

}
