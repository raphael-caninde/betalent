<?php

namespace App\Http\Controllers;

use App\Enums\CompanyTypeEnum;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\Person;
use App\Models\Company;
use App\Models\Address;
use App\Models\BankAccount;
use App\Models\Captur;

class BrokerController extends Controller
{
	public function create()
	{
		$companies = Company::where('is_real_estate', true)
            ->orderBy('fantasy_name')
            ->get(['id', 'fantasy_name', 'social_reason', 'creci']);

		return view('site.broker-register', compact('companies'));
	}

 	public function store(Request $request)
	{
		$isBroker = $request->has('company_id');

		if ($isBroker) {
			return $this->storeBroker($request);
		} else {
			return $this->storeCompany($request);
		}
	}

    private function storeBroker(Request $request)
	{
		$validated = $request->validate([
			'company_id' => 'required|exists:companies,id',
			'creci' => 'required|string|max:255',

			'pix_key' => 'required|string|max:255',
			'pix_type' => 'required|in:CPF,CNPJ,EMAIL,PHONE,EVP',
			'account_number' => 'required|string|max:255',
			'branch_number' => 'required|string|max:255',

			'user_email' => 'required|email|max:255|unique:people,email',
			'user_password' => 'required|string|min:6',

			'responsible_cpf' => 'required|string|max:14',
			'responsible_name' => 'required|string|max:255',
			'responsible_rg' => 'nullable|string|max:255',
			'responsible_profession' => 'required|string|max:255',
			'responsible_phone' => 'required|string|max:15',
			'responsible_email' => 'required|email|max:255',
			'responsible_marital_status' => 'nullable|in:married,single,stable union,divorced',
			'responsible_address' => 'nullable|string',
		]);

		try {
			return DB::transaction(function () use ($validated) {
                $processAddress = function ($addressString) {
                    if (empty($addressString)) {
                        return null;
                    }

                    $zipCode = null;
                    $street = $addressString;

                    if (preg_match('/\[(\d{8})\]$/', $addressString, $matches)) {
                        $zipCode = $matches[1];
                        $street = trim(str_replace("[{$zipCode}]", '', $addressString));
                    }

                    $parts = explode(' - ', $street);
                    $streetPart = $parts[0] ?? $street;
                    $neighborhood = $parts[1] ?? '';

                    $number = null;
                    if (preg_match('/,\s*(\d+)/', $streetPart, $matches)) {
                        $number = $matches[1];
                        $streetPart = trim(str_replace(", {$number}", '', $streetPart));
                    }

                    return Address::create([
                        'city_id' => 1,
                        'zip_code' => $zipCode ?: '00000000',
                        'street' => $streetPart,
                        'number' => $number,
                        'complement' => null,
                        'neighborhood' => $neighborhood,
                    ]);
                };

                $responsibleAddress = $processAddress($validated['responsible_address'] ?? null);

                $bankAccount = BankAccount::create([
                    'pix' => $validated['pix_key'],
                    'pix_type' => $validated['pix_type'],
                    'account_number' => $validated['account_number'],
                    'branch_number' => $validated['branch_number'],
                ]);

                $person = Person::create([
                    'name' => $validated['responsible_name'],
                    'phone' => $validated['responsible_phone'],
                    'email' => $validated['user_email'],
                    'password' => Hash::make($validated['user_password']),
                    'cpf' => preg_replace('/\D/', '', $validated['responsible_cpf']),
                    'rg' => $validated['responsible_rg'] ?? null,
                    'marital_status' => $validated['responsible_marital_status'] ?? null,
                    'profession' => $validated['responsible_profession'] ?? null,
                    'address_id' => $responsibleAddress?->id,
                    'bank_account_id' => $bankAccount->id,
                    'status' => 'active',
                    'created_by' => 4,
                ]);

                $captur = Captur::create([
                    'creci' => $validated['creci'],
                    'created_by' => 4,
                    'people_id' => $person->id,
                    'company_id' => $validated['company_id'],
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Corretor cadastrado com sucesso!',
                ]);
			});
		} catch (\Exception $e) {
			return response()->json([
				'success' => false,
				'message' => 'Erro ao cadastrar corretor: ' . $e->getMessage()
			], 500);
		}
	}

    private function storeCompany(Request $request)
    {
        $validated = $request->validate([
            'cnpj' => 'nullable|string|max:18',
            'company_name' => 'required|string|max:255',
            'creci' => 'required|string|max:255',
            'company_email' => 'required|email|max:255',
            'company_phone' => 'required|string|max:15',
            'company_address' => 'nullable|string',

            'pix_key' => 'required|string|max:255',
            'pix_type' => 'required|in:CPF,CNPJ,EMAIL,PHONE,EVP',
            'account_number' => 'required|string|max:255',
            'branch_number' => 'required|string|max:255',

            'user_email' => 'required|email|max:255|unique:people,email',
            'user_password' => 'required|string|min:6',
            'responsible_cpf' => 'required|string|max:14',
            'responsible_name' => 'required|string|max:255',
            'responsible_rg' => 'nullable|string|max:255',
            'responsible_profession' => 'required|string|max:255',
            'responsible_phone' => 'required|string|max:15',
            'responsible_email' => 'required|email|max:255',
            'responsible_marital_status' => 'nullable|in:married,single,stable union,divorced',
            'responsible_address' => 'nullable|string',
        ]);

        try {
            return DB::transaction(function () use ($validated) {
                $processAddress = function ($addressString) {
                    if (empty($addressString)) {
                        return null;
                    }

                    $zipCode = null;
                    $street = $addressString;

                    if (preg_match('/\[(\d{8})\]$/', $addressString, $matches)) {
                        $zipCode = $matches[1];
                        $street = trim(str_replace("[{$zipCode}]", '', $addressString));
                    }

                    $parts = explode(' - ', $street);
                    $streetPart = $parts[0] ?? $street;
                    $neighborhood = $parts[1] ?? '';

                    $number = null;
                    if (preg_match('/,\s*(\d+)/', $streetPart, $matches)) {
                        $number = $matches[1];
                        $streetPart = trim(str_replace(", {$number}", '', $streetPart));
                    }

                    return Address::create([
                        'city_id' => 1,
                        'zip_code' => $zipCode ?: '00000000',
                        'street' => $streetPart,
                        'number' => $number,
                        'complement' => null,
                        'neighborhood' => $neighborhood,
                    ]);
                };

                $companyAddress = $processAddress($validated['company_address'] ?? null);

                $responsibleAddress = null;
                if (!empty($validated['responsible_address'])) {
                    if ($validated['responsible_address'] !== ($validated['company_address'] ?? null)) {
                        $responsibleAddress = $processAddress($validated['responsible_address']);
                    } else {
                        $responsibleAddress = $companyAddress;
                    }
                }

                $bankAccount = BankAccount::create([
                    'pix' => $validated['pix_key'],
                    'pix_type' => $validated['pix_type'],
                    'account_number' => $validated['account_number'],
                    'branch_number' => $validated['branch_number'],
                ]);

                $person = Person::create([
                    'name' => $validated['responsible_name'],
                    'phone' => $validated['responsible_phone'],
                    'email' => $validated['user_email'],
                    'password' => Hash::make($validated['user_password']),
                    'cpf' => preg_replace('/\D/', '', $validated['responsible_cpf']),
                    'rg' => $validated['responsible_rg'] ?? null,
                    'marital_status' => $validated['responsible_marital_status'] ?? null,
                    'profession' => $validated['responsible_profession'] ?? null,
                    'address_id' => $responsibleAddress?->id,
                    'bank_account_id' => $bankAccount->id,
                    'status' => 'active',
                    'created_by' => 4,
                ]);

                $company = Company::create([
                    'social_reason' => $validated['company_name'],
                    'fantasy_name' => $validated['company_name'],
                    'cnpj' => preg_replace('/\D/', '', $validated['cnpj'] ?? ''),
                    'phone' => $validated['company_phone'],
                    'company_type' => CompanyTypeEnum::INDIVIDUAL,
                    'address_id' => $companyAddress?->id,
                    'email' => $validated['company_email'],
                    'creci' => $validated['creci'],
                    'responsible_id' => $person->id,
                    'bank_account_id' => $bankAccount->id,
                    'created_by' => 4,
                    'is_real_estate' => true,
                ]);

                $captur = Captur::create([
                    'creci' => $validated['creci'],
                    'created_by' => 4,
                    'people_id' => $person->id,
                    'company_id' => $company->id,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Imobiliária cadastrada com sucesso!',
                ]);
            });

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao criar corretor: ' . $e->getMessage()
            ], 500);
        }
    }

    public function checkEmail(Request $request)
    {
        $email = $request->input('email');

        if (empty($email)) {
            return response()->json(['available' => true]);
        }

        $exists = Person::where('email', $email)->exists();

        return response()->json([
            'available' => !$exists,
            'message' => $exists ? 'Este e-mail já está sendo utilizado.' : 'Disponível.'
        ]);
    }
}
