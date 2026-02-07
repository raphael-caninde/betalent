<x-site.template.app title="Verificar Código - Trilha" body-class="broker-login">
    <main class="container content p-3 p-md-5">
      <div class="login-form-wrapper">
        <h1 class="fs-3 mb-4">Digite o Código</h1>

        @if (session('success'))
          <div class="alert alert-success">{{ session('success') }}</div>
        @endif

        @if (session('error'))
          <div class="alert alert-danger">{{ session('error') }}</div>
        @endif

        <p class="text-muted mb-4 text-center" style="font-size: .875rem;">
          Enviamos um código de 6 dígitos para <strong>{{ session('email') }}</strong>
        </p>

        <form method="POST" action="{{ route('password.verify') }}">
          @csrf
          <input type="hidden" name="email" value="{{ session('email') }}">

          <div class="row">
            <div class="col-12 mb-4">
              <label class="form-label">Código de 6 dígitos</label>
              <input type="text" class="form-control text-center @error('token') is-invalid @enderror"
                     name="token" maxlength="6" pattern="[0-9]{6}"
                     placeholder="000000" required autofocus
                     style="font-size: 20px; letter-spacing: 4px;">
              @error('token')
                <div class="invalid-feedback">{{ $message }}</div>
              @enderror
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center">
            <a href="{{ route('password.request') }}" class="text-decoration-none small">
              Solicitar novo código
            </a>
            <button type="submit" class="btn btn-danger rounded-5 px-4">
              Verificar
            </button>
          </div>
        </form>
      </div>
    </main>
</x-site.template.app>

<style>
    .broker-login {
      background-color: #ffffff !important;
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
