<div>
    <ul>
        @forelse($getState() ?? [] as $split)
            <li class="text-sm">
                <div class="flex ">
                    <div style="width: 200px;">
                        <x-filament::icon
                            icon="heroicon-m-user"
                            class="h-5 w-5 text-gray-500 dark:text-gray-400 inline"
                            label="Terceiro"
                            size="sm"
                        />
                        @php
                            $name = "TRILHA COMISSÃO";

                            if ($split->method->value !== 'internal') {
                                $name = $split->composition?->name;
                            }

                            if ($getRecord()->trail->trail_tax == $split->value) {
                                $name = "TRILHA (GESTÃO)";
                            }
                        @endphp
                        {{ Str::limit($name, 18) }}
                    </div>
                    <div>
                        <x-filament::icon
                            icon="heroicon-m-currency-dollar"
                            class="h-5 w-5 text-gray-500 dark:text-gray-400 inline"
                            label="Terceiro"
                            size="xs"
                        />
                        <span class="text-md">
                            R$ {{ number_format($split->value, 2, ',', '.') }}
                        </span>
                    </div>
                </div>
            </li>
        @empty
            <p style="color: #999999; font-style: italic; font-size: 12px;"> {{ "<aguardando pagamento>" }} </p>
        @endforelse
    </ul>
</div>

