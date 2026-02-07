export const SellOnClickmax = () => {
  return (
    <div className="flex w-full max-w-[440px] flex-col justify-between gap-6 rounded-2xl sm:flex-row sm:items-center">
      <p className="text-center font-manrope font-medium text-[16px] text-black-base leading-[130%] sm:text-base">
        Venda seu produto no Clickmax
      </p>

      <a target="_blank" href="https://clickmax.io" rel="noopener noreferrer">
        <button
          type="button"
          className="h-[40px] w-full rounded-[32px] border border-gray-400 bg-transparent px-6 py-3 font-manrope font-medium text-[13px] text-black-base leading-[120%] hover:bg-slate-100 sm:max-w-[180px]"
        >
          Crie uma conta agora
        </button>
      </a>
    </div>
  )
}
