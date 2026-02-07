<div x-data="{ showForm: $wire.entangle('showForm') }">
    <div class="py-5 m-5 fs-5" x-show="! showForm" x-transition.opacity>
        Enviado com sucesso! <br>Em breve iremos entrar em contato!
    </div>

    <form enctype="multipart/form-data"
          class="px-5 mt-5"
          @submit.prevent="doCaptcha"
          x-data="{
                siteKey: @js(config('captcha.sitekey')),
                init() {
                    // load our recaptcha.
                    if (!window.recaptcha) {
                        const script = document.createElement('script');
                        script.src = 'https://www.google.com/recaptcha/api.js?render=' + this.siteKey;
                        document.body.append(script);
                    }
                },
                doCaptcha() {
                    grecaptcha.execute(this.siteKey, {action: 'submit'}).then(token => {
                        Livewire.dispatch('formSubmitted', {token: token});
                    });
                }
            }
            "
          x-show="showForm"
          x-transition.opacity
        >
        @csrf

        <div class="mb-4">
            <label for="name" class="form-label">Nome do proprietário do imóvel: *</label>
            <input type="text" class="form-control" id="name" wire:model="name">
            @error('name') <span class="text-danger">{{ $message }}</span> @enderror
        </div>
        <div class="mb-4">
            <label for="email" class="form-label">Email do proprietário do imóvel: *</label>
            <input type="email" class="form-control" id="email" wire:model="email">
            @error('email') <span class="text-danger">{{ $message }}</span> @enderror
        </div>
        <div class="mb-4">
            <label for="money-property-agency-value" class="form-label">Valor do imóvel:</label>
            <div class="input-group">
                <span class="input-group-text">R$</span>
                <input type="text" class="form-control" id="money-property-agency-value" wire:model="value">
                @error('value') <span class="text-danger">{{ $message }}</span> @enderror
            </div>
        </div>
        <div class="mb-4">
            <label for="real_state" class="form-label">Imobiliária parceira ( se houver ):</label>
            <input type="text" class="form-control" id="real_state" wire:model="real_state">
            @error('real_state') <span class="text-danger">{{ $message }}</span> @enderror
        </div>
        <div class="mb-4">
            <label for="phone" class="form-label">Telefone: *</label>
            <input type="text" class="form-control" id="phone" x-mask="(99) 99999-9999" wire:model="phone">
            @error('phone') <span class="text-danger">{{ $message }}</span> @enderror
        </div>

        <div class="mb-4">
            <label for="registration" class="form-label">Matrícula: *</label>
            <input type="file" class="form-control" wire:model="registration">
            @error('registration') <span class="text-danger">{{ $message }}</span> @enderror
        </div>

        @error('recaptcha')
            <span class="text-danger"> {{ $message }} </span>
        @enderror
        <div class="text-center">
            <button type="submit" class="btn btn-danger fs-4">Enviar</button>
        </div>
    </form>
</div>
