<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConstructionCompanyRequest;
use App\Models\ContactConstructionCompany;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class ConstructionCompanyStoreController extends Controller
{
    /**
     * @param ConstructionCompanyRequest $request
     * @return RedirectResponse
     */
    public function __invoke(ConstructionCompanyRequest $request): \Illuminate\Http\RedirectResponse
    {
        $data = $request->validated();

        try {
            ConstructionCompanyRequest::create($data);

            return back()
                ->with(['message' => 'Cadastro realizado com sucesso!']);
        } catch (Exception $exception) {
            Log::critical('Error in ' . self::class, [
                'exception' => $exception
            ]);

            return back()
            ->with(['message' => 'Erro, tente novamente mais tarde!']);
        }
    }
}
