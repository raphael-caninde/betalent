import { useEffect, useState } from 'react'

export function useWindowResize() {
  const [width, setWidth] = useState<number>(0)

  useEffect(() => {
    // Função para atualizar a largura da janela
    const handleResize = () => {
      setWidth(window.innerWidth)
    }

    // Configurar o listener de resize
    window.addEventListener('resize', handleResize)

    // Chamar handleResize uma vez para definir o valor inicial
    handleResize()

    // Limpar o listener quando o componente for desmontado
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return { width }
}
