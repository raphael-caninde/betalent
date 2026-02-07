<div class="mt-3 m-0 p-0" id="simulador">
    <form wire:submit="simulate" wireclass="">
        <div class="mb-3">
            <label for="act_value" class="title-simulator">
                Fazer novo cálculo
            </label>

            <div class="d-flex flex-column flex-sm-row justify-content-sm-between flex-lg-column gap-3">
                <div class="w-100">
                    <label for="installments" class="subtitle-calc-simulator">
                        Selecione o <b>Tempo</b> de Trilha:
                        <span><i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Selecione a quantidade de parcelas na sua Trilha."></i></span>
                    </label>
                    <select type="text" class="form-select rounded-5 select-form" wire:model="installments"  aria-describedby="Meses de trilha">
                        <option value="6">6x</option>
                        <option value="12">12x</option>
                        <option value="18">18x</option>
                        <option value="24" selected>24x</option>
                    </select>
                </div>

                <div class="w-100">
                    <label for="act_value" class="subtitle-calc-simulator">Informe sua <b>Renda mensal:</b>
                    <span><i class="fa-solid fa-circle-question fs-5" data-bs-toggle="tooltip" data-bs-placement="top" title="Caso pretenda comprar em casal, some a renda dos dois."></i></span>
                    </label>

                    <input type="text" class="form-control prefix property-simulator-{{$componentId}}" id="money-mask-gross" placeholder="Ex: R$ 3.500,00" wire:model="act_value" aria-describedby="Valor de ato">
                </div>

                @error('act_value') <span class="error">{{ $message }}</span> @enderror
            </div>

        </div>

        <div class="d-grid gap-2 my-4 pb-4">
            <button type="submit" class="btn btn-simulate-payment fw-medium">Simular</button>
        </div>

        <hr class="section-divider">

         <div class="d-flex flex-column flex-sm-row justify-content-sm-between align-items-sm-center mt-4">
            <p class="text-value-month">
                Valor<span class="d-md-block d-none"></span> Mensal:
            </p>

            <span class="text-value">{{ $installmentValue }} <span class="text-month">/mês</span></span>
        </div>
    </form>

    <style>
        .title-simulator {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
            padding-bottom: 2rem;
        }

        .subtitle-calc-simulator {
            font-size: 1rem;
            font-weight: 600;
            margin: 0 ;
            padding-bottom: 1.25rem;
            color: #000;
        }

        .btn-simulate-payment {
            background-color: #4EA259;
            border: 1px solid #4EA259;
            border-radius: 2rem;
            color: white;
            padding: .9375rem 1.25rem;
            font-size: 1rem;
            color: #fff;

            &:hover {
                background-color: #4EA259;
                color: #fff;
            }
        }

        .text-value {
            font-size: 1.7rem;
            font-weight: 700;
            color: #4EA259;
        }

        .text-month {
            font-size: 1rem;
            color: #181818;
            font-weight: 400;
        }

        .text-value-month {
            font-size: 1.25rem;
            font-weight: 600;
            color: #0C0C0C;
            margin: 0;
        }

         .section-divider {
            border: none;
            border: 1px solid #D9D9D9;
            margin: 0;
        }

        .form-control {
            background-color: #F3F3F3;
            border: 1px solid transparent;
            border-radius: 9999px;
            padding: 1rem 1.5rem;
            transition: all 0.2s ease-out;

            &::placeholder {
                color: #7D808A;
            }

            &:focus {
                border: 1px solid #434347;
                box-shadow: none;
            }
        }

        .select-form {
            padding: 1rem 1.5rem;
        }
</style>
</div>


