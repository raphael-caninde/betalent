<x-site.template.app title="Login - Trilha" body-class="broker-login">
  <main class="container content p-3 p-md-5">
    <div class="login-form-wrapper">
      <h1 class="fs-3 mb-4">Entre na sua conta</h1>

      @if ($errors->any())
          <div class="alert alert-danger">
              <ul class="mb-0">
                  @foreach ($errors->all() as $error)
                      <li>{{ $error }}</li>
                  @endforeach
              </ul>
          </div>
      @endif

      <form class="needs-validation" method="POST" action="{{ route('site.broker-login') }}">
        @csrf
        <div class="row">
          <div class="col-12 mb-4">
            <label class="form-label">E-mail</label>
            <input type="email" class="form-control @error('email') is-invalid @enderror" name="email" value="{{ old('email') }}" required>
            @error('email')
                <div class="invalid-feedback">
                    {{ $message }}
                </div>
            @enderror
          </div>
          <div class="col-12 mb-4">
            <label class="form-label">Senha</label>
            <input type="password" class="form-control @error('password') is-invalid @enderror" name="password" required>
            @error('password')
                <div class="invalid-feedback">
                    {{ $message }}
                </div>
            @enderror
            <div class="text-center mt-2">
              <a href="{{ route('password.request') }}" class="text-decoration-none small d-block">
                Esqueci minha senha
              </a>
              <a href="{{ route('site.broker-register') }}" class="text-decoration-none small d-block mt-2">
                Criar a minha conta
              </a>
            </div>
          </div>
        </div>

        <div class="text-center">
          <button type="submit" class="btn btn-danger rounded-5 px-4">Entrar</button>
        </div>
      </form>
    </div>
  </main>
</x-site.template.app>

<style>
  .broker-login {
    background-color: #ffffff;
  }

  .broker-login .content {
    margin: 7.5rem auto;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 60vh;
  }

  .broker-login .login-form-wrapper {
    max-width: 500px;
    width: 100%;
    padding: 2rem;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .broker-login h1 {
    color: #5D5D5D;
    text-align: center;
  }

  .broker-login .form-label {
    color: #5D5D5D !important;
    font-weight: 500;
  }

  .broker-login .form-control,
  .broker-login .form-select {
    background-color: #F3F3F3;
    border: none;
    border-radius: 3.125rem;
    padding: .75rem 1rem;
    font-size: .875rem;
    transition: all 0.2s ease-out;
  }

  .broker-login .form-control:focus,
  .broker-login .form-select:focus {
    background-color: #FFFFFF !important;
    box-shadow: 0 0 0 0.2rem rgba(38, 48, 88, 0.25);
  }

  @media (max-width: 768px) {
    .broker-login .content {
      margin: 2rem auto;
      min-height: auto;
      padding: 1rem;
    }

    .broker-login .login-form-wrapper {
      padding: 1.5rem;
      box-shadow: none;
      border-radius: 0;
    }
  }
</style>