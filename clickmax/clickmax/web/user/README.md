# Clickmax Web

Por conta do storybook ser um projeto a parte e estar em outro workspace, houve um problema em carregar as fontes pelo nextjs. Uma solução temporária é carregar a fonte pelo javascript, fazendo uma importação e aplicando o estilo na mão em cada elemento.

Na prática, ao invés de usarmos uma classe do tailwind. e.g: 

```html 
<p className="font-roboto">Meu texto</p>
```

Nós importaremos a fonte roboto e usaremos ``roboto.className``. e.g:
```javascript
import { roboto } from '@/styles/fonts'

function MyText() {
  return <p className={roboto.className}>Meu texto</p>
}
```



