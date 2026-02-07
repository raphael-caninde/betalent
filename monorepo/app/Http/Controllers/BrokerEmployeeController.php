<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\Person;
use App\Models\Company;
use App\Models\Address;
use App\Models\BankAccount;
use App\Models\Captur;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class BrokerEmployeeController extends Controller
{
    public function create()
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            abort(401, 'Usuário não autenticado');
        }

        return view('site.broker-create');
    }

    public function store(Request $request)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();

        if (!$company) {
            return redirect()->back()->with('error', 'Nenhuma empresa encontrada para este corretor');
        }

        try {
            $validated = $request->validate([
                'cpf' => 'required|string|max:14|unique:people,cpf',
                'name' => 'required|string|max:255',
                'rg' => 'nullable|string|max:255',
                'profession' => 'required|string|max:255',
                'email' => 'required|email|max:255|unique:people,email',
                'phone' => 'required|string|max:15',
                'marital_status' => 'nullable|in:married,single,stable union,divorced',
                'address' => 'nullable|string',
                'pix' => 'required|string|max:255',
                'pix_type' => 'required|in:cpf,email,phone,cnpj,evp',
                'account_number' => 'required|string|max:255',
                'branch_number' => 'required|string|max:255',
                'creci' => 'nullable|string|max:255',
            ]);

        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        }

        try {
            return DB::transaction(function () use ($validated, $request, $currentBroker, $company) {

                $addressId = $company->address_id;

                if (!empty($validated['address'])) {
                    $address = $this->processAddress($validated['address']);
                    $addressId = $address?->id ?? $company->address_id;
                }

                $bankAccount = BankAccount::create([
                    'pix' => $validated['pix'],
                    'pix_type' => strtoupper($validated['pix_type']),
                    'account_number' => $validated['account_number'],
                    'branch_number' => $validated['branch_number'],
                ]);

                $temporaryPassword = 'trilha123';

                $person = Person::create([
                    'name' => $validated['name'],
                    'phone' => $validated['phone'],
                    'email' => $validated['email'],
                    'password' => Hash::make($temporaryPassword),
                    'cpf' => preg_replace('/\D/', '', $validated['cpf']),
                    'rg' => $validated['rg'],
                    'marital_status' => $validated['marital_status'],
                    'profession' => $validated['profession'],
                    'address_id' => $addressId,
                    'bank_account_id' => $bankAccount->id,
                    'status' => 'active',
                    'created_by' => 4,
                ]);

                Captur::create([
                    'creci' => $validated['creci'] ?? null,
                    'people_id' => $person->id,
                    'company_id' => $company->id,
                    'created_by' => 4,
                ]);

                return redirect()->route('site.broker-panel')->with('success', "Corretor {$person->name} cadastrado com sucesso.");
            });

        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Erro ao cadastrar corretor: ' . $e->getMessage())->withInput();
        }
    }

    public function edit($id)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            abort(401, 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();

        if (!$company) {
            abort(404, 'Empresa não encontrada para este corretor');
        }

        $broker = Person::with(['bankAccount', 'address', 'capturs'])
            ->whereHas('capturs', function($query) use ($company) {
                $query->where('company_id', $company->id);
            })
            ->find($id);

        if (!$broker) {
            abort(404, 'Corretor não encontrado');
        }

        if ($broker->id === $company->responsible_id) {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Não é possível editar o corretor responsável');
        }

        return view('site.broker-edit', compact('broker'));
    }

    public function update(Request $request, $id)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();

        if (!$company) {
            return redirect()->back()->with('error', 'Nenhuma empresa encontrada para este corretor');
        }

        $broker = Person::with(['bankAccount', 'capturs'])
            ->whereHas('capturs', function($query) use ($company) {
                $query->where('company_id', $company->id);
            })
            ->find($id);

        if (!$broker) {
            abort(404, 'Corretor não encontrado');
        }

        if ($broker->id === $company->responsible_id) {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Não é possível editar o corretor responsável');
        }

        try {
            $validated = $request->validate([
                'cpf' => ['required', 'string', 'max:14', Rule::unique('people')->ignore($broker->id)],
                'name' => 'required|string|max:255',
                'rg' => 'nullable|string|max:255',
                'profession' => 'required|string|max:255',
                'email' => ['required', 'email', 'max:255', Rule::unique('people')->ignore($broker->id)],
                'phone' => 'required|string|max:15',
                'marital_status' => 'nullable|in:married,single,stable union,divorced',
                'address' => 'nullable|string',
                'pix' => 'required|string|max:255',
                'pix_type' => 'required|in:cpf,email,phone',
                'account_number' => 'required|string|max:255',
                'branch_number' => 'required|string|max:255',
                'creci' => 'nullable|string|max:255',
            ]);

        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        }

        try {
            return DB::transaction(function () use ($validated, $broker, $company) {

                $addressId = $broker->address_id;

                if (!empty($validated['address'])) {
                    $address = $this->processAddress($validated['address']);
                    $addressId = $address?->id ?? $broker->address_id;
                }

                if ($broker->bankAccount) {
                    $broker->bankAccount->update([
                        'pix' => $validated['pix'],
                        'pix_type' => strtoupper($validated['pix_type']),
                        'account_number' => $validated['account_number'],
                        'branch_number' => $validated['branch_number'],
                    ]);
                }

                $broker->update([
                    'name' => $validated['name'],
                    'phone' => $validated['phone'],
                    'email' => $validated['email'],
                    'cpf' => preg_replace('/\D/', '', $validated['cpf']),
                    'rg' => $validated['rg'],
                    'marital_status' => $validated['marital_status'],
                    'profession' => $validated['profession'],
                    'address_id' => $addressId,
                ]);

                $captur = $broker->capturs->where('company_id', $company->id)->first();
                if ($captur) {
                    $captur->update(['creci' => $validated['creci'] ?? null]);
                }

                return redirect()->route('site.broker-panel')
                    ->with('success', "Corretor {$broker->name} atualizado com sucesso.");
            });

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Erro ao atualizar corretor: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function destroy($id)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();

        if (!$company) {
            return redirect()->back()->with('error', 'Nenhuma empresa encontrada para este corretor');
        }

        $broker = Person::with(['bankAccount', 'address', 'capturs'])->find($id);

        if (!$broker) {
            abort(404, 'Corretor não encontrado');
        }

        $belongsToCompany = $broker->capturs->where('company_id', $company->id)->isNotEmpty()
                           || $broker->id === $company->responsible_id;

        if (!$belongsToCompany) {
            abort(403, 'Este corretor não pertence à sua empresa');
        }

        if ($broker->id === $company->responsible_id) {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Não é possível remover o corretor responsável');
        }

        try {
            return DB::transaction(function () use ($broker, $company) {
                $brokerName = $broker->name;

                Captur::where('people_id', $broker->id)->delete();

                if ($broker->bankAccount) {
                    $othersUsingBankAccount = Person::where('bank_account_id', $broker->bankAccount->id)
                        ->where('id', '!=', $broker->id)
                        ->exists();

                    if (!$othersUsingBankAccount) {
                        $broker->bankAccount->delete();
                    }
                }

                if ($broker->address) {
                    $othersUsingAddress = Person::where('address_id', $broker->address->id)
                        ->where('id', '!=', $broker->id)
                        ->exists();

                    $companyUsingAddress = Company::where('address_id', $broker->address->id)->exists();

                    if (!$othersUsingAddress && !$companyUsingAddress) {
                        $broker->address->delete();
                    }
                }

                $broker->delete();

                return redirect()->route('site.broker-panel')
                    ->with('success', "Corretor {$brokerName} foi removido completamente do sistema.");

            });

        } catch (\Exception $e) {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Erro ao remover corretor. Tente novamente.');
        }
    }

    private function processAddress($addressString)
    {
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
    }

    private function currentBroker(): ?Person
    {
        if (session('broker_logged_in') && session('broker_id')) {
            return Person::find(session('broker_id'));
        }
        return null;
    }
}
