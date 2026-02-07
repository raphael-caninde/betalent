<?php

namespace App\Livewire;

use App\Jobs\CreateNotationOnRDStationCRMJob;
use App\Models\PropertyAgency as PropertyAgencyModel;
use App\Services\RDStation\RDStationServiceContract;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Livewire\Attributes\On;
use Livewire\Attributes\Validate;
use Livewire\Component;
use Livewire\WithFileUploads;

class PropertyAgency extends Component
{
    use WithFileUploads;
    private RDStationServiceContract $RDStationService;

    public function boot(RDStationServiceContract $RDStationServiceContract): void
    {
        $this->RDStationService = $RDStationServiceContract;
    }

    public $showForm = true;

    #[Validate('required|string|max:100')]
    public $name = '';

    #[Validate('required|email|max:100')]
    public $email = '';

    #[Validate('nullable|string|max:20')]
    public $value = '';

    #[Validate('nullable|string|max:100')]
    public $real_state = '';

    #[Validate('required|string|max:20')]
    public $phone = '';

    #[Validate('required|mimes:jpg,jpeg,png,pdf|max:10240', as: 'matrícula')]
    public $registration = '';

    #[On('formSubmitted')]
    public function submit($token): void
    {
        $this->validate();
        $this->validateRecaptcha($token);

        $fileName = md5($this->registration->getClientOriginalName()) . '.' . $this->registration->getClientOriginalExtension();
        $filePath = $this->registration->storePubliclyAs('property_agency_registration', $fileName, 'do_medias');

        $propertyAgency = PropertyAgencyModel::create([
            'name' => $this->name,
            'email' => $this->email,
            'value' => $this->value,
            'real_state' => $this->real_state,
            'phone' => $this->phone,
            'registration' => $filePath,
        ]);

        $this->showForm = false;

        $agency = json_decode($this->RDStationService->createAgency($propertyAgency));

        if ($agency) {
            $realState = $this->real_state ?? '-';
            $value = $this->value ? "R$ " . $this->value : '-';
            $file = "https://trilha-space.sfo3.cdn.digitaloceanspaces.com/{$filePath}";

            $text = "## AGENCIAMENTO ##
                    Email: $this->email
                    Imobiliária Parceira: $realState
                    Valor imóvel: $value
                    Matrícula do Imóvel: $file
                ";

            $sinueId = "66743292c6ba69001f2bce2a";

            CreateNotationOnRDStationCRMJob::dispatch($agency->id, $text, $sinueId)
                ->delay(2);
        }

    }

    protected function validateRecaptcha(string $token): void
    {
        $response = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
            'secret' => config('captcha.secret'),
            'response' => $token,
            'remoteip' => request()->ip(),
        ]);

        $throw = fn ($message) => throw ValidationException::withMessages(['recaptcha' => $message]);
        if (! $response->successful() || ! $response->json('success')) {
            $throw($response->json(['error-codes'])[0] ?? 'An error occurred.');
        }

        if ($response->json('score') < 0.6) {
            $throw('We were unable to verify that you\'re not a robot. Please try again.');
        }
    }
}
