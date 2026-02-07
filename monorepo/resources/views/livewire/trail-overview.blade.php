<div class="tickets-container" id="container">
    <style>
        .tickets-container .grid-cols-7 {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
        }
        
        .tickets-container .rounded-md {
            border-radius: 0.375rem;
        }
        
        .tickets-container .shadow-sm {
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }
        
        .tickets-container .border {
            border-width: 1px;
            border-style: solid;
            border-color: #e5e7eb;
        }
        
        .tickets-container .rounded-lg {
            border-radius: 0.5rem;
        }
        
        .tickets-container .overflow-hidden {
            overflow: hidden;
        }
        
        .tickets-container .bg-gray-50 {
            background-color: #ffffff;
        }

        #container {
            color: #000;
        }

        .tickets-container .hover\:bg-gray-50:hover {
            background-color: #eeeeee;
        }
        
        .tickets-container .border-b {
            border-bottom-width: 1px;
            border-bottom-style: solid;
            border-color: #e5e7eb;
        }
        
        .tickets-container .px-4 {
            padding-left: 1rem;
            padding-right: 1rem;
        }
        
        .tickets-container .py-2 {
            padding-top: 0.5rem;
            padding-bottom: 0.5rem;
        }
        
        .tickets-container .py-3 {
            padding-top: 0.75rem;
            padding-bottom: 0.75rem;
        }
        
        .tickets-container .text-left {
            text-align: left;
        }
        
        .tickets-container .text-xs {
            font-size: 0.75rem;
            line-height: 1rem;
            font-weight: 600;
        }

        .tickets-container .table-text {
            color: #808080;
        }
        
        .tickets-container .text-sm {
            font-size: 0.875rem;
            line-height: 1.25rem;
        }
        
        .tickets-container .font-medium {
            font-weight: 500;
        }
        
        .tickets-container .uppercase {
            text-transform: uppercase;
        }
        
        .tickets-container .tracking-wider {
            letter-spacing: 0.05em;
        }
        
        .tickets-container .cursor-pointer {
            cursor: pointer;
        }
        
        .tickets-container .flex {
            display: flex;
        }
        
        .tickets-container .items-center {
            align-items: center;
        }
        
        .tickets-container .justify-end {
            justify-content: flex-end;
        }
        
        .tickets-container .mb-4 {
            margin-bottom: 1rem;
        }
        
        .tickets-container .ml-1 {
            margin-left: 0.25rem;
        }
        
        .tickets-container .w-64 {
            width: 16rem;
        }
        
        .tickets-container .overflow-x-auto {
            overflow-x: auto;
        }
        
        .tickets-container .hover\:bg-gray-50:hover {
            background-color: #f9fafb;
        }
        
        .tickets-container .px-2 {
            padding-left: 0.5rem;
            padding-right: 0.5rem;
        }
        
        .tickets-container .py-1 {
            padding-top: 0.25rem;
            padding-bottom: 0.25rem;
        }
        
        .tickets-container .rounded-full {
            border-radius: 9999px;
        }
        
        .tickets-container .text-primary-600 {
            color: #2563eb;
        }
        
        .tickets-container .text-primary-600:hover {
            color: #1d4ed8;
        }
        
        .tickets-container .status-pago {
            background-color: #dcfce7;
            color: #166534;
        }
        
        .tickets-container .status-pendente {
            background-color: #f3e8ff;
            color: #6b21a8;
        }
        
        .tickets-container .status-atrasado {
            background-color: #fee2e2;
            color: #b91c1c;
        }
        
        .tickets-container .ticket-number {
            white-space: nowrap;
        }
        
        @media (prefers-color-scheme: dark) {
            .tickets-container .border {
                border-color: #4b5563;
            }
            
            .tickets-container .table-text {
                color: #808080;
            }
            
            .tickets-container .border-b {
                border-color: #4b5563;
            }
            
            .tickets-container .text-primary-600 {
                color: #93c5fd;
            }
            
            .tickets-container .text-primary-600:hover {
                color: #bfdbfe;
            }
            
            .tickets-container .status-pago {
                background-color: rgba(220, 252, 231, 0.2);
                color: #22c55e;
            }
            
            .tickets-container .status-pendente {
                background-color: rgba(237, 233, 254, 0.2);
                color: #a78bfa;
            }
            
            .tickets-container .status-atrasado {
                background-color: rgba(254, 226, 226, 0.2);
                color: #f87171;
            }
        }

    </style>
    <div class="mb-4 flex justify-end">
        <input type="text" wire:model.debounce.300ms="search" placeholder="Pesquisar" class="w-58 h-8 rounded-md shadow-sm">
    </div>
    
    <div class="overflow-x-auto">
        <div class="border rounded-lg overflow-hidden table-text">
            <div class="grid-cols-7 bg-transparent border-b">
                <div wire:click="sortBy('original_number')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Número 
                    @if ($sortField === 'original_number')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
                <div wire:click="sortBy('payment_type')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Tipo de pagamento
                    @if ($sortField === 'payment_type')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
                <div wire:click="sortBy('payment_value')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Valor do cliente
                    @if ($sortField === 'payment_value')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
                <div wire:click="sortBy('commission_value')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Valor de comissão
                    @if ($sortField === 'commission_value')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
                <div class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Valor do vendedor
                </div>
                <div wire:click="sortBy('management_monthly_commission')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Valor de gestão da Trilha
                    @if ($sortField === 'management_monthly_commission')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
                <div wire:click="sortBy('due_date')" class="px-4 py-2 text-left text-xs font-medium cursor-pointer flex items-center table-text">
                    Data da parcela
                    @if ($sortField === 'due_date')
                        <span class="ml-1">{{ $sortDirection === 'asc' ? '↑' : '↓' }}</span>
                    @endif
                </div>
            </div>

            @foreach($overviewData['payments_schedule'] as $payment)
                <div class="grid-cols-7 border-b">

                    <div class="px-4 py-3 text-sm bg-transparent ticket-number table-text">
                        {{ sprintf("%02d/%02d", $payment['original_number'], count($overviewData['payments_schedule'])) }}
                    </div>

                    <div class="px-4 py-3 text-sm table-text">{{ ucfirst($payment['type']) }}</div>

                    <div class="px-4 py-3 text-sm table-text">
                        R$ {{ number_format($payment['value'] ?? 0, 2, ',', '.') }}
                    </div>

                    <div class="px-4 py-3 text-sm table-text">
                        R$ {{ number_format($payment['total_commission'] ?? 0, 2, ',', '.') }}
                    </div>

                    <div class="px-4 py-3 text-sm table-text">
                        R$ {{ number_format($payment['seller_value'] ?? 0, 2, ',', '.') }}
                    </div>

                    <div class="px-4 py-3 text-sm table-text">
                        R$ {{ number_format($payment['management_commission'] ?? 0, 2, ',', '.') }}
                    </div>

                    <div class="px-4 py-3 text-sm table-text">{{ $payment['due_date'] }}</div>
                </div>
            @endforeach
        </div>
    </div>
</div>
