<?php

namespace App\Http\Controllers;

use App\Models\Enterprise;
use App\Models\Address;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EnterpriseController extends Controller
{
    public function create()
    {
        return view('site.enterprise-create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'cep' => 'nullable|string|max:9',
            'city' => 'required|string|max:255',
            'street' => 'required|string|max:255',
            'neighborhood' => 'required|string|max:255',
            'number' => 'required|string|max:20',
            'complement' => 'nullable|string|max:255',
        ]);

        $address = Address::create([
            'city_id' => 1,
            'zip_code' => $validated['cep'],
            'street' => $validated['street'],
            'neighborhood' => $validated['neighborhood'],
            'number' => $validated['number'],
            'complement' => $validated['complement'],
        ]);

        $enterprise = Enterprise::create([
            'address_id' => $address->id,
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'description' => $validated['description'],
            'units_min_size' => 50,
            'units_max_size' => 50,
            'units_min_bedroom' => 1,
            'units_max_bedroom' => 1,
            'units_min_bathroom' => 1,
            'units_max_bathroom' => 1,
            'units_min_bathroom_suites' => 1,
            'units_max_bathroom_suites' => 1,
            'units_min_parking' => 1,
            'units_max_parking' => 1,
        ]);

        return redirect()->route('site.property-create')
            ->with('success', 'Empreendimento cadastrado com sucesso!')
            ->with('selected_enterprise', $enterprise->id);
    }
}
