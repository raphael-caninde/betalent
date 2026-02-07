export function LoadingFullScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100">
      <svg
        width="80"
        height="64"
        viewBox="0 0 80 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="loading"
        aria-labelledby="loadingIconTitle"
      >
        <title id="loadingIconTitle">Carregando</title>
        <path
          d="M22.1513 32.1615L1.16407 0H19.7892L40.0004 32.1615L18.6251 63.995H0L22.1513 32.1615Z"
          fill="#1D0092"
        />
        <path
          d="M57.8487 31.8385L78.8359 64L60.2108 64L39.9996 31.8385L61.3749 0.00503381L80 0.0050354L57.8487 31.8385Z"
          fill="#1D0092"
        />
      </svg>

      <p className="mt-6 mb-2 text-center font-extrabold text-gray-900 text-xs">Carregando...</p>
      <p className="max-w-[198px] text-center font-semibold text-gray-600 text-xs">
        Aguarde uns segundos enquanto carrega a página
      </p>
    </div>
  )
}
