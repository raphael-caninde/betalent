<div class="col-12 col-lg-6 text-left h-100 p-5 shadow rounded-3 bg-white text-black">
<div class="">
    <span>Cadastre-se abaixo - alguém da nossa equipe irá entrar em contato muito em breve.</span>
</div>
<div class="pt-4">
    @if(session()->get('message') !== null)
    <p class="alert alert-info">{{ session()->get('message') }}</p>
    @endif
    <form method="POST" action="{{ route('construction-company.store') }}">
        @csrf
        <div class="mb-3">
            <label for="contact_name" class="form-label">Seu nome</label>
            <input type="text" class="form-control @if($errors->first('contact_name'))is-invalid @endif" name="contact_name" id="contact_name" value="{{ old('contact_name') }}">
            @if($errors->first('contact_name'))
            <div class="invalid-feedback">
                {{ $errors->first('contact_name') }}
            </div>
            @endif
        </div>

        <div class="mb-3">
            <label for="name" class="form-label">Nome da construtora</label>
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
            <label for="email" class="form-label">Email</label>
            <input type="email" class="form-control email @if($errors->first('email'))is-invalid @endif" name="email" id="phone" value="{{ old('email') }}">
            @if($errors->first('email'))
            <div class="invalid-feedback">
                {{ $errors->first('email') }}
            </div>
            @endif
        </div>
        <div class="col-12 text-end">
            <button type="submit" class="btn btn-success">Enviar</button>
        </div>
    </form>
</div>
</div>
