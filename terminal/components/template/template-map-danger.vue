<template>
  <div
    class="mx-auto my-5 grid w-full max-w-3/4 grid-cols-[min-content_60px_repeat(3,minmax(0,1fr))] grid-rows-[repeat(3,minmax(0,1fr))_3rem_minmax(0,1fr)]"
  >
    <!-- Coluna 1 -->
    <div
      class="col-start-1 row-span-4 row-start-1 flex max-w-fit rotate-180 items-center justify-center border border-black bg-red-600 p-1.5 text-center text-[1em] font-extrabold break-words text-white uppercase [writing-mode:vertical-rl]"
    >
      Severidade do risco
    </div>

    <!-- Coluna 2 -->
    <div
      class="col-start-2 row-start-1 flex items-center justify-center border border-black text-center text-[0.9em] break-words uppercase"
    >
      alto
    </div>
    <div
      class="col-start-2 row-start-2 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words uppercase"
    >
      médio
    </div>
    <div
      class="col-start-2 row-start-3 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words uppercase"
    >
      baixo
    </div>
    <div
      class="col-start-2 row-start-4 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    ></div>
    <!-- Linha 4 em branco -->
    <div
      class="col-span-4 col-start-3 row-start-5 flex max-h-fit items-center justify-center border border-black bg-yellow-400 p-1.5 text-center text-[1em] font-extrabold break-words uppercase"
    >
      Complexidade
    </div>
    <!-- Linha 5, largura de 4 colunas -->

    <!-- Coluna 3 -->
    <div
      class="col-start-3 row-span-2 row-start-1 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST e Lista de Verficação (Nível 2)
    </div>
    <div
      class="col-start-3 row-start-3 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT e AST (Nível 1)
    </div>
    <div
      class="col-start-3 row-start-4 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words uppercase"
    >
      Baixo
    </div>

    <!-- Coluna 4 -->
    <div
      class="col-start-4 row-start-1 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST / Lista de Verificação e APR (Nível 3)
    </div>
    <div
      class="col-start-4 row-span-2 row-start-2 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST e Lista de Verificação (Nível 2)
    </div>
    <div
      class="col-start-4 row-start-4 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words uppercase"
    >
      Medio
    </div>

    <!-- Coluna 5 -->
    <div
      class="col-start-5 row-start-1 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST / Lista de Verificação e APR (Nível 3)
    </div>
    <div
      class="col-start-5 row-start-2 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST / Lista de Verificação e APR (Nível 3)
    </div>
    <div
      class="col-start-5 row-start-3 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words"
    >
      PT / AST e Lista de Verificação (Nível 2)
    </div>
    <div
      class="col-start-5 row-start-4 flex items-center justify-center border border-black p-2.5 text-center text-[0.9em] break-words uppercase"
    >
      Alto
    </div>
  </div>
</template>

<script>
export default {
  name: 'TemplateMapDanger',
}
</script>
