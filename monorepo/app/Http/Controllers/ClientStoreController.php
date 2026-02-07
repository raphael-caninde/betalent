<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\ContactClientRequest;
use App\Models\ContactClient;
use Exception;
use Illuminate\Support\Facades\Log;

class ClientStoreController extends Controller
{
    public function __invoke(ContactClientRequest $request)
    {

        $data = $request->validated();

        $data['value_act'] = number_format($data['value_act'], 2);
        $data['monthly_installment'] = number_format($data['monthly_installment'], 2);

        try {
            ContactClient::create($data);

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
