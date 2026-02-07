<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{FeedbacksAndSuggestion};
use App\Services\User\{UserServiceInterface};
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    use CacheableTrait;

    public function __construct(
        protected UserServiceInterface $userService
    ) {

    }

    public function feedbacks()
    {
        $feedbacks = FeedbacksAndSuggestion::orderBy('votes', 'desc')
            ->orderBy('created_at')
            ->get();

        //dd($feedbacks);

        return Inertia::render('Admin/Feedbacks/Index', [
            'feedbacks' => $feedbacks,
        ]);
    }

    public function showFeedback(FeedbacksAndSuggestion $feedback)
    {
        return Inertia::render('Admin/Feedbacks/Show', [
            'feedback' => $feedback,
        ]);
    }

    public function approveFeedback(FeedbacksAndSuggestion $feedback)
    {
        $feedback->update(['is_approved' => true]);

        return redirect()->back()->with('success', 'Feedback aprovado com sucesso');
    }

    public function rejectFeedback(FeedbacksAndSuggestion $feedback)
    {
        $feedback->update(['is_approved' => false]);

        return redirect()->back()->with('success', 'Feedback rejeitado com sucesso');
    }

    public function deleteFeedback(FeedbacksAndSuggestion $feedback)
    {
        $feedback->delete();

        return redirect()->back()->with('success', 'Feedback excluído com sucesso');
    }

    public function markAsWinner(FeedbacksAndSuggestion $feedback)
    {
        $feedback->update(['winner' => true]);

        return redirect()->back()->with('success', 'Feedback marcado como vencedor com sucesso');
    }

    public function unmarkAsWinner(FeedbacksAndSuggestion $feedback)
    {
        $feedback->update(['winner' => false]);

        return redirect()->back()->with('success', 'Feedback desmarcado como vencedor com sucesso');
    }

    public function updateHowToUse(FeedbacksAndSuggestion $feedback, Request $request)
    {
        $request->validate([
            'how_to_use' => 'required|string|max:5000',
        ]);

        $feedback->update(['how_to_use' => $request->how_to_use]);

        return redirect()->back()->with('success', 'Texto de como usar atualizado com sucesso');
    }
}
