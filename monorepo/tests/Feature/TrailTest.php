<?php

namespace Tests\Feature;

use App\Filament\Resources\TrailResource;
use App\Livewire\TrailPlannerComponent;
use App\Models\Enterprise;
use App\Models\Trail;
use App\Models\User;
use App\Models\Client;
use Database\Seeders\TrilhaIntoCompositionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Livewire\Livewire;
use Tests\TestCase;

class TrailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create());

        /*
         * cria dono CPF
         * cria dono CPNJ
         * cria com PIX CPF/TELEFONE
         */
    }

    /**
     * A basic feature test example.
     */
    public function testTrailListIndex(): void
    {
        $response = $this->get(route('filament.admin.resources.trails.index'));

        $response->assertStatus(200);
    }

    public function testCreateTrail()
    {
        $jsonFile = file_get_contents(base_path("tests/Mocks/asaas_example_customer.json"));

        Http::fake([
            '*/v3/customers*' => Http::response($jsonFile, 200),
        ]);

        $enterprise = Enterprise::factory()->create();

        $formData = [
            'enterprise_id' => $enterprise->id,
            'projected_value' => '350000000',
            'registration_number' => '123ABC',
            'unity_number' => '401C',
            'square_meter' => '30,05',
            'social_reason' => 'TRILHA TEST',
            'fantasy_name' => 'TRILHA TEST',
            'cnpj' => '65.907.618/0001-85',
            'email' => 'test@test.com',
            'birthdate' => '1990-01-01',
            'phone' => '53984493837',
            'financial_company' => [
                'transfer_data' => [
                    'pix_key_type' => 'CPF',
                    'pix_key' => '00795251050'
                ]
            ],
            'client' => [
                'name' => 'SELLER NAME',
                'cpf' => '90065547071',
                'email' => 'test@test.com',
                'phone' => '53984493837',
                'birthdate' => '1990-01-01',
            ]
        ];

        Livewire::test(TrailResource\Pages\CreateTrail::class)
            ->fillForm($formData)
            ->call('create')
            ->assertHasNoFormErrors()
            ->assertRedirect(route('filament.admin.resources.trails.planner', 1));

        $this->assertDatabaseHas('clients', [
            'name' => 'SELLER NAME',
            'cpf' => '90065547071',
            'email' => 'test@test.com',
            'phone' => '53984493837',
            'birthdate' => '1990-01-01',
        ]);

        $this->assertDatabaseHas('wallets', [
            'userable_id' => 1,
            'userable_type' => Client::class,
            'gateway' => 'asaas',
            'gateway_id' => 'cus_000000000001',
            'cpf' => '90065547071',
            'phone' => '53984493837',
            'birthdate' => '1990-01-01',
        ]);

        $this->assertDatabaseHas('companies', [
            'social_reason' => 'TRILHA TEST',
            'fantasy_name' => 'TRILHA TEST',
            'cnpj' => '65.907.618/0001-85',
            'email' => 'test@test.com',
        ]);

        $this->assertDatabaseHas('properties', [
            'enterprise_id' => 1,
            'company_id' => 2,
            'status' => 'inative',
            'name' => '401C',
            'description' => null,
            'value' => 0,
            'projected_value' => '350000000',
            'square_meter' => '30.05',
        ]);

        $this->assertDatabaseHas('trails', [
            'client_id' => 1,
            'property_id' => 1,
            'value_paid' => 0,
            'installments' => 24,
            'balloon_value' => 0,
            'balloon_amount' => 0,
        ]);
    }

    public function testTrailPlannerView(): void
    {
        $this->seed(TrilhaIntoCompositionSeeder::class);

        $trail = Trail::factory()->create();

        Livewire::test(TrailPlannerComponent::class, ['record' => $trail])
            ->assertCountTableRecords(0);

    }
}
