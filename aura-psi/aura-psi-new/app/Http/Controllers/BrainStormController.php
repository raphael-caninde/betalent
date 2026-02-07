<?php

namespace App\Http\Controllers;

use App\Jobs\SendUserNotificationJob;
use App\Models\{FeedbacksAndSuggestion, IdeaVote};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Log};
use Inertia\Inertia;

class BrainStormController extends Controller
{
    public function index(Request $request)
    {
        $query = FeedbacksAndSuggestion::where('is_approved', true);

        // Aplicar filtros
        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        // Ordenação
        $sortBy        = $request->input('sort_by', 'date');
        $sortDirection = $request->input('sort_direction', 'desc');

        if ($sortBy === 'votes') {
            $query->withCount('votes')->orderBy('votes_count', $sortDirection);
        } elseif ($sortBy === 'date') {
            $query->orderBy('date', $sortDirection);
        }

        $data = $query->paginate(5)->withQueryString();

        // Obter categorias únicas para o filtro
        $categories = FeedbacksAndSuggestion::where('is_approved', true)
            ->distinct()
            ->pluck('category')
            ->toArray();

        // Verificar os votos do usuário logado
        $userVotedIdeas = [];

        if (Auth::check()) {
            $userId         = Auth::id();
            $userVotedIdeas = IdeaVote::where('user_id', $userId)
                ->pluck('feedback_suggestion_id')
                ->toArray();
        }

        return Inertia::render('BrainStorm/Index', [
            'feedbacksAndSuggestions' => $data,
            'userVotedIdeas'          => $userVotedIdeas,
            'filters'                 => [
                'category'       => $request->input('category', 'all'),
                'sort_by'        => $sortBy,
                'sort_direction' => $sortDirection,
            ],
            'categories' => $categories,
        ]);
    }

    public function storeFeedbackAndSuggestion(Request $request)
    {

        $validate = $request->validate([
            'title'        => 'nullable|string|required_if:type_message,idea',
            'type'         => 'nullable|string|required_if:type_message,feedback',
            'description'  => 'required',
            'category'     => 'required',
            'type_message' => 'required',
            'author'       => 'required|string',
        ], [
            'title.required_if' => 'O título é obrigatório',
            'type.required_if'  => 'O tipo é obrigatório',
        ]);

        $response = FeedbacksAndSuggestion::create([
            ...$validate,
            'date' => now(),
        ]);

        if ($response) {

            $admins = config('aura.staff');

            foreach ($admins as $admin) {
                $tipoMensagem = ucfirst($response->type_message === 'idea' ? 'ideia' : 'feedback');
                $categoria    = $response->category;
                $titulo       = $response->title ? " com título *{$response->title}*" : "";
                $icon         = $response->type_message === 'idea' ? '💡' : '📝';
                $message      = " {$icon} {$tipoMensagem} na categoria *{$categoria}*{$titulo} enviado por *{$response->author}*. Acesse o painel administrativo para revisar.";
                SendUserNotificationJob::dispatch($admin['phone'], $message);
            }

            return redirect()->back()->with('success', 'Sugestão enviada com sucesso');
        } else {
            Log::error('Erro ao enviar sugestão: ' . $response->getMessage());

            return redirect()->back()->with('error', 'Erro ao enviar sugestão');
        }
    }

    public function voteIdea($ideaId, Request $request)
    {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuário não autenticado',
                ], 401);
            }

            $idea = FeedbacksAndSuggestion::findOrFail($ideaId);

            // Verifica se o usuário já votou na ideia
            $existingVote = IdeaVote::where('user_id', $user->id)
                ->where('feedback_suggestion_id', $ideaId)
                ->first();

            if ($existingVote) {
                // Se já votou, remove o voto (toggle)
                $existingVote->delete();
                $message  = 'Voto removido com sucesso';
                $hasVoted = false;
            } else {
                // Se não votou, adiciona o voto
                IdeaVote::create([
                    'user_id'                => $user->id,
                    'feedback_suggestion_id' => $ideaId,
                ]);
                $message  = 'Ideia votada com sucesso';
                $hasVoted = true;
            }

            // Prepara a consulta aplicando os mesmos filtros
            $query = FeedbacksAndSuggestion::where('is_approved', true);

            // Aplicar filtros
            if ($request->has('category') && $request->category !== 'all') {
                $query->where('category', $request->category);
            }

            // Ordenação
            $sortBy        = $request->input('sort_by', 'date');
            $sortDirection = $request->input('sort_direction', 'desc');

            if ($sortBy === 'votes') {
                $query->withCount('votes')->orderBy('votes_count', $sortDirection);
            } elseif ($sortBy === 'date') {
                $query->orderBy('date', $sortDirection);
            }

            $updatedData = $query->paginate(5)->withQueryString();

            // Obter a lista atualizada de todas as ideias votadas pelo usuário
            $userVotedIdeas = IdeaVote::where('user_id', $user->id)
                ->pluck('feedback_suggestion_id')
                ->toArray();

            // Retorna o número atualizado de votos e uma mensagem
            return response()->json([
                'success'                 => true,
                'votes'                   => $idea->fresh()->votes,
                'message'                 => $message,
                'hasVoted'                => $hasVoted,
                'feedbacksAndSuggestions' => $updatedData,
                'userVotedIdeas'          => $userVotedIdeas,
                'filters'                 => [
                    'category'       => $request->input('category', 'all'),
                    'sort_by'        => $sortBy,
                    'sort_direction' => $sortDirection,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao votar na ideia: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Erro ao processar seu voto',
            ], 500);
        }
    }
}
