<div class="col-12 col-lg-6 text-left h-100 p-5 shadow rounded-3 bg-white text-black">
<div class="">
    <span>Cadastre-se abaixo para entrarmos em contato assim que tivermos o imóvel perfeito para você :)</span>
</div>
<div class="pt-4">
    @if(session()->get('message') !== null)
    <p class="alert alert-info">{{ session()->get('message') }}</p>
    @endif
    <form method="POST" action="{{ route('client.store') }}">
        @csrf
        <div class="mb-3">
            <label for="name" class="form-label">Nome</label>
            <input type="text" class="form-control @if($errors->first('name'))is-invalid @endif" name="name" id="name" value="{{ old('name') }}">
            @if($errors->first('name'))
            <div class="invalid-feedback">
                {{ $errors->first('name') }}
            </div>
            @endif
        </div>

        <div class="mb-3">
            <label for="phone" class="form-label">Número (Whatsapp)</label>
            <input type="text" class="form-control phone @if($errors->first('phone'))is-invalid @endif" name="phone" id="phone" value="{{ old('phone') }}">
            @if($errors->first('phone'))
            <div class="invalid-feedback">
                {{ $errors->first('phone') }}
            </div>
            @endif
        </div>

        <div class="mb-3">
            <label for="value_act" class="form-label">Quanto posso pagar de ato?</label>
            <input type="text" class="form-control money @if($errors->first('value_act'))is-invalid @endif" value="{{ old('value_act') }}" name="value_act" id="value_act" aria-describedby="act_valueHelp">
            @if($errors->first('value_act'))
            <div class="invalid-feedback">
                {{ $errors->first('value_act') }}
            </div>
            @endif
            <div id="act_valueHelp" class="form-text fst-italic">Valor disponibilizado na assinatura do contrato - não é obrigatório, mas facilita o seu negócio e reduz sua parcela.</div>
        </div>

        <div class="mb-3">
            <label for="monthly_installment" class="form-label">Quanto eu posso pagar por mês?</label>
            <input type="text" class="form-control money_monthly_installment @if($errors->first('monthly_installment'))is-invalid @endif" value="{{ old('monthly_installment') }}" name="monthly_installment" id="monthly_installment" aria-describedby="act_valueHelp">
            @if($errors->first('monthly_installment'))
            <div class="invalid-feedback">
                {{ $errors->first('monthly_installment') }}
            </div>
            @endif
            <div id="act_valueHelp" class="form-text fst-italic">Valor máximo que você consegue disponibilizar para moradia; você pode somar com a renda do seu parceiro/parceira; calcule aproximadamente 30% da sua renda para essa despesa :)</div>
        </div>
        <div class="col-12 text-end">
            <button type="submit" class="btn btn-success">Enviar</button>
        </div>
    </form>
</div>
</div>