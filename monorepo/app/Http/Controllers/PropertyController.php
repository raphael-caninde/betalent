<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\MaritalStatusEnum;
use App\Models\Property;
use App\Models\Address;
use App\Models\BankAccount;
use App\Models\Captur;
use App\Models\Company;
use App\Models\Person;
use App\Models\Enterprise;
use App\Services\AgencyTermService\AgencyTermService;
use App\Services\Autentique\DocumentSignService;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PropertyController extends Controller
{

    protected $agencyTermService;
    protected $trailSimulatorService;
    protected $documentSignService;

    public function __construct(
        AgencyTermService $agencyTermService,
        TrailSimulatorServiceContract $trailSimulatorService,
        DocumentSignService $documentSignService,
    ) {
        $this->agencyTermService = $agencyTermService;
        $this->trailSimulatorService = $trailSimulatorService;
        $this->documentSignService = $documentSignService;
    }

    public function create()
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            abort(401, 'Usuário não autenticado');
        }

        $companies = Company::where('responsible_id', $currentBroker->id)->get();

        $linkedCompanies = Company::whereHas('capturs', function($query) use ($currentBroker) {
            $query->where('people_id', $currentBroker->id);
        })->get();

        $companies = $companies->merge($linkedCompanies)->unique('id');

        $enterprises = Enterprise::with('address.city')->orderBy('name')->get();

        $sellers = Person::whereHas('roles', function($query) {
            $query->where('name', 'Seller');
        })->orderBy('name')->get();

        $enterprisesData = $enterprises->map(function($enterprise) {
            $addressData = null;

            if ($enterprise->address) {
                $addressData = [
                    'id' => $enterprise->address->id,
                    'street' => $enterprise->address->street,
                    'number' => $enterprise->address->number,
                    'complement' => $enterprise->address->complement,
                    'neighborhood' => $enterprise->address->neighborhood,
                    'zip_code' => $enterprise->address->zip_code,
                    'city' => $enterprise->address->city->name ?? 'N/A',
                    'full_address' => $enterprise->address->street .
                                ($enterprise->address->number ? ', ' . $enterprise->address->number : '') .
                                ($enterprise->address->neighborhood ? ' - ' . $enterprise->address->neighborhood : '') .
                                ($enterprise->address->zip_code ? ' [' . $enterprise->address->zip_code . ']' : '')
                ];
            }

            return [
                'id' => $enterprise->id,
                'name' => $enterprise->name,
                'address' => $addressData
            ];
        })->keyBy('id');

        return view('site.property-create', compact('companies', 'enterprises', 'sellers', 'enterprisesData'));
    }

    public function store(Request $request)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)->first();

        if (!$company) {
            $captur = Captur::where('people_id', $currentBroker->id)->first();
            if ($captur) {
                $company = Company::find($captur->company_id);
            }
        }

        if (!$company) {
            return redirect()->back()->with('error', 'Nenhuma empresa encontrada para este corretor');
        }

        $request->mergeIfMissing([
            'status' => 'pending',
            'created_by' => 4,
            'company_id' => $company->id,
            'broker_id' => $currentBroker->id,
        ]);

        try {
            $validated = $request->validate([
                'enterprise_id' => 'required|exists:enterprises,id',
                'property_address' => 'nullable|string',
                'name' => 'required|string|max:255',
                'status' => 'required|string',
                'company_id' => 'required|exists:companies,id',
                'broker_id' => 'required|exists:people,id',
                'created_by' => 'required|integer',
                'value' => 'required|string',
                'square_meter' => 'required|numeric|min:0',
                'solar_position' => 'required|string|max:255',
                'floor' => 'required|integer|min:1',
                'grill' => 'required|integer|min:0',
                'balcony' => 'required|integer|min:0',
                'parking_number' => 'required|integer|min:0',
                'bedroom_number' => 'required|integer|min:0',
                'bathroom_number' => 'required|integer|min:0',
                'suites_number' => 'required|integer|min:0',
                'registration_documents' => 'nullable|array',
                'registration_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
                'negative_documents' => 'nullable|array',
                'negative_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
                'other_documents' => 'nullable|array',
                'other_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
                'description' => 'nullable|string',
                'photos' => 'nullable|array',
                'photos.*' => 'image|mimes:jpg,jpeg,png|max:10240',
                'seller_name' => 'required|string|max:255',
                'seller_phone' => 'required|string|max:15',
                'seller_email' => 'required|email|unique:people,email',
                'seller_cpf' => 'required|string|unique:people,cpf',
                'seller_marital_status' => 'nullable|in:married,single,stable union,divorced',
                'seller_profession' => 'required|string|max:255',
                'seller_pix' => 'required|string',
                'seller_pix_type' => 'required|in:cpf,email,phone,evp,cnpj',
                'seller_account_number' => 'required|string',
                'seller_branch_number' => 'required|string',
                'seller_address_full' => 'required|string',
                'seller_city_id' => 'required|exists:cities,id',
                'videos' => 'nullable|array',
                'videos.*' => 'file|mimes:mp4,mov,avi,webm|max:102400'
            ]);

        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        }

        try {
            return DB::transaction(function () use ($validated, $request, $currentBroker) {
                $company = Company::where('id', $validated['company_id'])->first();

                if (!$company) {
                    throw new \Exception('Você não tem permissão para usar esta empresa.');
                }

                $isResponsible = $company->responsible_id === $currentBroker->id;
                $isLinkedBroker = Captur::where('people_id', $currentBroker->id)
                    ->where('company_id', $company->id)
                    ->exists();

                if (!$isResponsible && !$isLinkedBroker) {
                    throw new \Exception('Você não tem permissão para usar esta empresa.');
                }


                $enterprise = Enterprise::with('address')->find($validated['enterprise_id']);
                $enterpriseName = $enterprise ? $enterprise->name : 'Avulso';

                if ($enterprise && $enterprise->name === 'Avulsos') {
                    $slug = $this->generateAvulsosSlug($validated['name']);
                } else {
                    $slugBase = $enterpriseName . ' ' . $validated['name'];
                    $slug = Str::slug($slugBase);

                    $originalSlug = $slug;
                    $counter = 1;
                    while (Property::where('slug', $slug)->exists()) {
                        $slug = $originalSlug . '-' . $counter;
                        $counter++;
                    }
                }

                $addressId = null;

                if ($enterprise) {
                    if ($enterprise->name === 'Avulsos') {
                        if (!empty($validated['property_address'])) {
                            $address = $this->processAddress($validated['property_address']);
                            $addressId = $address?->id;
                        }
                    } else {
                        if ($enterprise->address) {
                            $addressId = $enterprise->address->id;
                        }
                    }
                }

                $value = $this->convertCurrencyToFloat($validated['value']);

                $installments = 24;
                $projectedValue = $this->trailSimulatorService->calculatePropertyValueProjected(
                    $value,
                    $installments
                );

                $sellerAddressData = $this->processSellerAddress($validated['seller_address_full']);

                if (!$sellerAddressData) {
                    throw new \Exception('Não foi possível processar o endereço do vendedor');
                }

                $sellerAddress = Address::create([
                    'city_id' => $validated['seller_city_id'],
                    'zip_code' => $sellerAddressData['zip_code'],
                    'street' => $sellerAddressData['street'],
                    'number' => $sellerAddressData['number'],
                    'complement' => $sellerAddressData['complement'],
                    'neighborhood' => $sellerAddressData['neighborhood'],
                ]);

                $bankAccount = BankAccount::create([
                    'pix' => $validated['seller_pix'],
                    'pix_type' => strtoupper($validated['seller_pix_type']),
                    'account_number' => $validated['seller_account_number'],
                    'branch_number' => $validated['seller_branch_number'],
                ]);

                $seller = Person::create([
                    'name' => $validated['seller_name'],
                    'phone' => $validated['seller_phone'],
                    'email' => $validated['seller_email'],
                    'cpf' => preg_replace('/\D/', '', $validated['seller_cpf']),
                    'marital_status' => $validated['seller_marital_status'],
                    'profession' => $validated['seller_profession'],
                    'address_id' => $sellerAddress->id,
                    'bank_account_id' => $bankAccount->id,
                    'status' => 'active',
                    'created_by' => 4,
                ]);

                $property = Property::create([
                    'enterprise_id' => $validated['enterprise_id'],
                    'address_id' => $addressId,
                    'name' => $validated['name'],
                    'slug' => $slug,
                    'status' => $validated['status'],
                    'company_id' => $validated['company_id'],
                    'value' => $value,
                    'projected_value' => $projectedValue,
                    'square_meter' => $validated['square_meter'],
                    'solar_position' => $validated['solar_position'],
                    'floor' => $validated['floor'],
                    'grill' => $validated['grill'],
                    'balcony' => $validated['balcony'],
                    'parking_number' => $validated['parking_number'],
                    'bedroom_number' => $validated['bedroom_number'],
                    'bathroom_number' => $validated['bathroom_number'],
                    'suites_number' => $validated['suites_number'],
                    'description' => $validated['description'],
                    'created_by' => $validated['created_by'],
                    'seller_id' => $seller->id,
                    'broker_id' => $currentBroker->id,
                ]);

                $this->handleDocumentsWithFilamentCollections($request, $property);
                $this->handlePhotosWithFilamentCollections($request, $property);
                $this->handleVideosWithFilamentCollections($request, $property);

                try {
                    $termData = $this->prepareTermData($property, $seller, $currentBroker);

                    $termResult = $this->agencyTermService->generateTerm($termData);

                    if ($termResult['status'] === 'error') {
                        throw new \Exception('Erro ao gerar PDF: ' . $termResult['message']);
                    }

                    $signatureData = $this->getSignaturePositions($seller, $currentBroker);

                    $documentAttributes = $this->documentSignService->createDocumentAttributes($signatureData);

                    $autentiqueResponse = $this->documentSignService->createDocument($documentAttributes);

                    if (isset($autentiqueResponse['errors'])) {
                        throw new \Exception('Erro ao enviar documento para assinatura');
                    }

                    return redirect()->route('site.broker-panel')
                        ->with('success', 'Propriedade cadastrada e documento enviado para assinatura do vendedor e da Trilha!');

                } catch(\Exception $e) {
                    return redirect()->route('site.broker-panel')->with('success', 'Propriedade cadastrada com sucesso, houve um erro ao gerar o termo: ' . $e->getMessage());
                }
            });

        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Erro ao cadastrar propriedade: ' . $e->getMessage())->withInput();
        }
    }

    public function edit(Property $property)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            abort(401, 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)
            ->where('id', $property->company_id)
            ->first();

        if (!$company) {
            $isLinkedBroker = Captur::where('people_id', $currentBroker->id)
                ->where('company_id', $property->company_id)
                ->exists();

            if (!$isLinkedBroker) {
                abort(403, 'Você não tem permissão para acessar esta propriedade');
            }

            $company = Company::find($property->company_id);
        }

        if ($property->status !== 'pending') {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Apenas propriedades com status pendente podem ser editadas');
        }

        $enterprises = Enterprise::with('address.city')->orderBy('name')->get();

        $enterprisesData = $enterprises->map(function($enterprise) {
            $addressData = null;

            if ($enterprise->address) {
                $addressData = [
                    'id' => $enterprise->address->id,
                    'street' => $enterprise->address->street,
                    'number' => $enterprise->address->number,
                    'complement' => $enterprise->address->complement,
                    'neighborhood' => $enterprise->address->neighborhood,
                    'zip_code' => $enterprise->address->zip_code,
                    'city' => $enterprise->address->city->name ?? 'N/A',
                    'full_address' => $enterprise->address->street .
                                ($enterprise->address->number ? ', ' . $enterprise->address->number : '') .
                                ($enterprise->address->neighborhood ? ' - ' . $enterprise->address->neighborhood : '') .
                                ($enterprise->address->zip_code ? ' [' . $enterprise->address->zip_code . ']' : '')
                ];
            }

            return [
                'id' => $enterprise->id,
                'name' => $enterprise->name,
                'address' => $addressData
            ];
        })->keyBy('id');

        $property->load([
            'enterprise',
            'address',
            'media',
            'seller.address.city',
            'seller.bankAccount'
        ]);

        $mediaByCollection = [
            'registration' => $property->getMedia('registration'),
            'docs' => $property->getMedia('docs'),
            'other_docs' => $property->getMedia('other_docs'),
            'image' => $property->getMedia('image'),
            'property_video' => $property->getMedia('property_video')
        ];

        return view('site.property-edit', compact(
            'property',
            'enterprises',
            'enterprisesData',
            'mediaByCollection'
        ));
    }

    public function update(Request $request, Property $property)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)
            ->where('id', $property->company_id)
            ->first();

        if (!$company) {
            $isLinkedBroker = Captur::where('people_id', $currentBroker->id)
                ->where('company_id', $property->company_id)
                ->exists();

            if (!$isLinkedBroker) {
                abort(403, 'Você não tem permissão para atualizar esta propriedade');
            }

            $company = Company::find($property->company_id);
        }

        if ($property->status !== 'pending') {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Apenas propriedades com status pendente podem ser editadas');
        }

        $validated = $request->validate([
            'seller_name' => 'required|string|max:255',
            'seller_phone' => 'required|string|max:15',
            'seller_email' => 'required|email',
            'seller_cpf' => 'required|string',
            'seller_marital_status' => 'nullable|in:married,single,stable union,divorced',
            'seller_profession' => 'required|string|max:255',
            'seller_pix' => 'required|string',
            'seller_pix_type' => 'required|in:cpf,email,phone,evp,cnpj',
            'seller_account_number' => 'required|string',
            'seller_branch_number' => 'required|string',
            'seller_address_full' => 'required|string',
            'seller_city_id' => 'required|exists:cities,id',
            'enterprise_id' => 'required|exists:enterprises,id',
            'property_address' => 'nullable|string',
            'name' => 'required|string|max:255',
            'value' => 'required|string',
            'square_meter' => 'required|numeric|min:0',
            'solar_position' => 'required|string|max:255',
            'floor' => 'required|integer|min:1',
            'grill' => 'required|integer|min:0',
            'balcony' => 'required|integer|min:0',
            'parking_number' => 'required|integer|min:0',
            'bedroom_number' => 'required|integer|min:0',
            'bathroom_number' => 'required|integer|min:0',
            'suites_number' => 'required|integer|min:0',
            'registration_documents' => 'nullable|array',
            'registration_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
            'negative_documents' => 'nullable|array',
            'negative_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
            'other_documents' => 'nullable|array',
            'other_documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
            'description' => 'nullable|string',
            'photos' => 'nullable|array',
            'photos.*' => 'image|mimes:jpg,jpeg,png|max:10240',
            'videos' => 'nullable|array',
            'videos.*' => 'file|mimes:mp4,mov,avi,webm|max:102400'
        ]);

        try {
            return DB::transaction(function () use ($validated, $request, $property) {
                $enterprise = Enterprise::with('address')->find($validated['enterprise_id']);
                $addressId = null;

                if ($property->seller) {
                    $sellerAddressData = $this->processSellerAddress($validated['seller_address_full']);
                    if ($sellerAddressData && $property->seller->address) {
                        $property->seller->address->update([
                            'city_id' => $validated['seller_city_id'],
                            'zip_code' => $sellerAddressData['zip_code'],
                            'street' => $sellerAddressData['street'],
                            'number' => $sellerAddressData['number'],
                            'complement' => $sellerAddressData['complement'],
                            'neighborhood' => $sellerAddressData['neighborhood'],
                        ]);
                    }

                    if ($property->seller->bankAccount) {
                        $property->seller->bankAccount->update([
                            'pix' => $validated['seller_pix'],
                            'pix_type' => strtoupper($validated['seller_pix_type']),
                            'account_number' => $validated['seller_account_number'],
                            'branch_number' => $validated['seller_branch_number'],
                        ]);
                    }

                    $property->seller->update([
                        'name' => $validated['seller_name'],
                        'phone' => $validated['seller_phone'],
                        'email' => $validated['seller_email'],
                        'cpf' => preg_replace('/\D/', '', $validated['seller_cpf']),
                        'marital_status' => $validated['seller_marital_status'],
                        'profession' => $validated['seller_profession'],
                    ]);
                }

                if ($enterprise) {
                    if ($enterprise->name === 'Avulsos') {
                        if (!empty($validated['property_address'])) {
                            $address = $this->processAddress($validated['property_address']);
                            $addressId = $address?->id;
                        }
                    } else {
                        if ($enterprise->address) {
                            $addressId = $enterprise->address->id;
                        }
                    }
                }

                $value = $this->convertCurrencyToFloat($validated['value']);

                $installments = 24;
                $projectedValue = $this->trailSimulatorService->calculatePropertyValueProjected(
                    $value,
                    $installments
                );

                $property->update([
                    'enterprise_id' => $validated['enterprise_id'],
                    'address_id' => $addressId,
                    'name' => $validated['name'],
                    'value' => $value,
                    'projected_value' => $projectedValue,
                    'square_meter' => $validated['square_meter'],
                    'solar_position' => $validated['solar_position'],
                    'floor' => $validated['floor'],
                    'grill' => $validated['grill'],
                    'balcony' => $validated['balcony'],
                    'parking_number' => $validated['parking_number'],
                    'bedroom_number' => $validated['bedroom_number'],
                    'bathroom_number' => $validated['bathroom_number'],
                    'suites_number' => $validated['suites_number'],
                    'description' => $validated['description'],
                ]);

                $this->handleDocumentsWithFilamentCollections($request, $property);
                $this->handlePhotosWithFilamentCollections($request, $property);
                $this->handleVideosWithFilamentCollections($request, $property);

                return redirect()->route('site.broker-panel')
                    ->with('success', 'Propriedade atualizada com sucesso!');
            });

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Erro ao atualizar propriedade: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(Property $property)
    {
        $currentBroker = $this->currentBroker();

        if (!$currentBroker) {
            return redirect()->back()->with('error', 'Usuário não autenticado');
        }

        $company = Company::where('responsible_id', $currentBroker->id)
            ->where('id', $property->company_id)
            ->first();

        if (!$company) {
            $isLinkedBroker = Captur::where('people_id', $currentBroker->id)
                ->where('company_id', $property->company_id)
                ->exists();

            if (!$isLinkedBroker) {
                abort(403, 'Você não tem permissão para excluir esta propriedade');
            }

            $company = Company::find($property->company_id);
        }

        if ($property->status !== 'pending') {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Apenas propriedades com status pendente podem ser excluídas');
        }

        try {
            $property->clearMediaCollection('registration');
            $property->clearMediaCollection('docs');
            $property->clearMediaCollection('other_docs');
            $property->clearMediaCollection('image');
            $property->clearMediaCollection('property_video');

            $property->delete();

            return redirect()->route('site.broker-panel')
                ->with('success', 'Propriedade excluída com sucesso');

        } catch (\Exception $e) {
            return redirect()->route('site.broker-panel')
                ->with('error', 'Erro ao excluir a propriedade. Tente novamente.');
        }
    }

    public function index(Request $request)
    {
        $input = $request->validate([
            'page' => 'nullable|integer|min:1',
            'cityId' => 'nullable|string',
            'search' => 'nullable|string',
            'valueMin' => 'nullable|numeric',
            'valueMax' => 'nullable|numeric',
        ]);

        $valueMin = $input['valueMin'] ?? null;
        $valueMax = $input['valueMax'] ?? null;

        $trailService = $this->trailSimulatorService;

        if ($valueMin !== null) {
            $valueMin = $trailService->estimatePropertyValueFromInstallment($valueMin);
        }
        if ($valueMax !== null) {
            $valueMax = $trailService->estimatePropertyValueFromInstallment($valueMax);
        }

        $page = $input['page'] ?? 1;
        $cityId = $input['cityId'] ?? null;
        $search = $input['search'] ?? null;

        $properties = Property::query()
            ->select('id', 'enterprise_id', 'name', 'value', 'slug', 'address_id', 'square_meter', 'bedroom_number',  'bathroom_number', 'parking_number')
            ->doesntHave('trail')
            ->with([
                'enterprise:id,address_id',
                'enterprise.address:id,city_id,neighborhood',
                'enterprise.address.city:id,description,slug,state',
            ])
            ->when($cityId, function ($query, $cityId) {
                $query->whereHas('address', function ($q) use ($cityId) {
                    $q->where('city_id', $cityId);
                });
            })
            ->when($search, function ($queryBuilder, $search) {
                $queryBuilder
                    ->where('name', 'like', '%' . $search . '%')
                    ->orWhereHas('address', function ($q) use ($search) {
                        $q->where('neighborhood', 'like', '%' . $search . '%');
                    })
                    ->orWhereHas('address.city', function ($q) use ($search) {
                        $q->where('description', 'like', '%' . $search . '%');
                    });
            })
            ->when($valueMin, function ($query, $valueMin) {
                $query->where('value', '>=', $valueMin * 100);
            })
            ->when($valueMax, function ($query, $valueMax) {
                $query->where('value', '<=', $valueMax * 100);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(page: $page, perPage: 6);


        $properties->map(function ($property) use ($trailService) {
            $property->address = $property->enterprise->address;
            unset($property->enterprise);
            $property->calculatedInstallment = number_format($trailService->simulateInstallment(0, $property->value), 2, ',', '.');
            $property->showRoute = route('property.show', [$property->slug]);

            return $property;
        });

        return response()->json($properties);
    }

    private function generateAvulsosSlug($unidade)
    {
        $baseSlug = 'avulsos-' . Str::slug($unidade);

        do {
            $randomNumber = random_int(100000, 999999);
            $slug = $baseSlug . '-' . $randomNumber;

        } while (Property::where('slug', $slug)->exists());

        return $slug;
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

    private function processSellerAddress($addressString)
    {
        if (empty($addressString)) {
            return null;
        }

        $zipCode = null;
        $street = $addressString;

        if (preg_match('/\[(\d{5}-?\d{3})\]$/', $addressString, $matches)) {
            $zipCode = preg_replace('/\D/', '', $matches[1]);
            $street = trim(str_replace("[{$matches[1]}]", '', $addressString));
        }

        $parts = explode(' - ', $street);
        $streetPart = $parts[0] ?? $street;
        $neighborhood = $parts[1] ?? '';

        $number = null;
        $complement = null;

        if (preg_match('/,\s*(\d+)/', $streetPart, $matches)) {
            $number = $matches[1];
            $streetPart = trim(str_replace(", {$number}", '', $streetPart));
        }

        return [
            'street' => $streetPart,
            'number' => $number,
            'complement' => $complement,
            'neighborhood' => $neighborhood,
            'zip_code' => $zipCode ?: '00000000',
        ];
    }


    private function convertCurrencyToFloat($value)
    {
        $cleanValue = preg_replace('/[R$\s\.]/', '', $value);
        $cleanValue = str_replace(',', '.', $cleanValue);
        return (float) $cleanValue;
    }

    private function handleDocumentsWithFilamentCollections(Request $request, Property $property)
    {
        if ($request->hasFile('registration_documents')) {
            foreach ($request->file('registration_documents') as $file) {
                $property->addMediaFile($file, 'registration');
            }
        }

        if ($request->hasFile('negative_documents')) {
            foreach ($request->file('negative_documents') as $file) {
                $property->addMediaFile($file, 'docs');
            }
        }

        if ($request->hasFile('other_documents')) {
            foreach ($request->file('other_documents') as $file) {
                $property->addMediaFile($file, 'other_docs');
            }
        }
    }

    private function handlePhotosWithFilamentCollections(Request $request, Property $property)
    {
        if ($request->hasFile('photos')) {
            $property->addMultipleMediaFiles($request->file('photos'), 'image');
        }
    }

    private function handleVideosWithFilamentCollections(Request $request, Property $property)
    {
        if ($request->hasFile('videos')) {
            $property->addMultipleMediaFiles($request->file('videos'), 'property_video');
        }
    }

    private function currentBroker(): ?Person
    {
        if (session('broker_logged_in') && session('broker_id')) {
            return Person::find(session('broker_id'));
        }
        return null;
    }

    private function prepareTermData(Property $property, Person $seller, Person $broker)
    {
        $seller->load('address');
        $property->load('enterprise', 'address');

        $enterprise = $property->enterprise;
        $address = $property->address;

        $installments = 24;

        $projectedValue = $this->trailSimulatorService->calculatePropertyValueProjected(
            $property->value,
            $installments
        );

        $amountReceivedTrail = $this->trailSimulatorService->valueToBePayedOnTrail($projectedValue);

        $averageMonthlyValue = $amountReceivedTrail / $installments;

        $amountReceivedBalance = $projectedValue - $amountReceivedTrail;

        $trailManagementValue = $this->trailSimulatorService->getTrailManagementValueByProjectedValue(
            $projectedValue,
            true
        );

        $termData = [
            'seller' => [
                'nome' => $seller->name,
                'nacionalidade' => $seller->nationality ?? 'Brasileira',
                'estado_civil' => $seller->marital_status ? $this->formatMaritalStatus($seller->marital_status) : 'N/A',
                'rg' => $seller->rg ?? 'N/A',
                'cpf' => $this->formatCpf($seller->cpf),
                'address' => $this->formatFullAddress($seller->address),
                'profession' => $seller->profession,
                'phone' => $seller->phone,
                'email' => $seller->email,
            ],
            'enterprise' => [
                'name' => $enterprise->name ?? 'N/A',
            ],
            'property' => [
                'name' => $property->name,
                'address' => $this->formatPropertyAddress($address),
                'unit_number' => $property->name,
                'square_meter' => $property->square_meter,
                'floor' => $property->floor,
                'bedroom_number' => $property->bedroom_number,
                'suites_number' => $property->suites_number,
                'parking_number' => $property->parking_number,
                'solar_position' => $property->solar_position,
            ],
            'broker' => [
                'name' => $broker->name,
                'email' => $broker->email,
                'cpf' => $this->formatCpf($broker->cpf),
            ],
            'currentPropertyValue' => number_format($property->value, 2, ',', '.'),
            'saleValue' => number_format($projectedValue, 2, ',', '.'),
            'adjustment' => '0,42',
            'averageMonthlyValue' => number_format($averageMonthlyValue, 2, ',', '.'),
            'amountReceivedTrail' => number_format($amountReceivedTrail, 2, ',', '.'),
            'amountReceivedBalance' => number_format($amountReceivedBalance, 2, ',', '.'),
            'trailManagementValue' => number_format($trailManagementValue, 2, ',', '.'),
            'installments' => $installments,
        ];

        return $termData;
    }

    private function formatMaritalStatus($status): string
    {
        if ($status instanceof MaritalStatusEnum) {
            $status = $status->value;
        }

        if (empty($status)) {
            return 'N/A';
        }

        $statusMap = [
            'married' => 'Casado(a)',
            'single' => 'Solteiro(a)',
            'stable union' => 'União Estável',
            'stable_union' => 'União Estável',
            'divorced' => 'Divorciado(a)',
        ];

        return $statusMap[$status] ?? ucfirst(str_replace('_', ' ', $status));
    }

    private function formatCpf(string $cpf): string
    {
        $cpf = preg_replace('/\D/', '', $cpf);

        if (strlen($cpf) === 11) {
            return substr($cpf, 0, 3) . '.' .
                substr($cpf, 3, 3) . '.' .
                substr($cpf, 6, 3) . '-' .
                substr($cpf, 9, 2);
        }

        return $cpf;
    }

    private function formatPropertyAddress($address): string
    {
        if (!$address) {
            return 'N/A';
        }

        $formatted = $address->street;

        if ($address->number) {
            $formatted .= ', ' . $address->number;
        }

        if ($address->complement) {
            $formatted .= ' - ' . $address->complement;
        }

        if ($address->neighborhood) {
            $formatted .= ' - ' . $address->neighborhood;
        }

        if ($address->zip_code) {
            $formatted .= ' - CEP: ' . $this->formatZipCode($address->zip_code);
        }

        return $formatted;
    }

    private function formatZipCode(string $zipCode): string
    {
        $zipCode = preg_replace('/\D/', '', $zipCode);

        if (strlen($zipCode) === 8) {
            return substr($zipCode, 0, 5) . '-' . substr($zipCode, 5, 3);
        }

        return $zipCode;
    }

    private function formatFullAddress($address): string
    {
        if (!$address) {
            return 'N/A';
        }

        $formatted = $address->street;

        if ($address->number) {
            $formatted .= ', ' . $address->number;
        }

        if ($address->complement) {
            $formatted .= ' - ' . $address->complement;
        }

        if ($address->neighborhood) {
            $formatted .= ' - ' . $address->neighborhood;
        }

        if (isset($address->city) && $address->city) {
            $formatted .= ' - ' . $address->city->name;
        }

        if ($address->zip_code) {
            $formatted .= ' - CEP: ' . $this->formatZipCode($address->zip_code);
        }

        return $formatted;
    }

    private function getSignaturePositions($seller, $broker)
    {
        return [
            'signers' => [
                [
                    'email' => $seller->email,
                    'action' => 'SIGN',
                    'positions' => [
                        [
                            'x' => '8.0',
                            'y' => '82.0',
                            'z' => 2,
                            'element' => 'SIGNATURE'
                        ]
                    ]
                ],
                [
                    'email' => 'contato@trilha.online',
                    'action' => 'SIGN',
                    'positions' => [
                        [
                            'x' => '45.0',
                            'y' => '82.0',
                            'z' => 2,
                            'element' => 'SIGNATURE'
                        ]
                    ]
                ],
                [
                    'email' => $broker->email,
                    'action' => 'SIGN',
                    'positions' => [
                        [
                            'x' => '8.0',
                            'y' => '15.0',
                            'z' => 3,
                            'element' => 'SIGNATURE'
                        ]
                    ]
                ]
            ]
        ];
    }
}