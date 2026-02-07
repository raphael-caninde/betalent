# Front

Nós utilizamos o design [Feature-Sliced](https://feature-sliced.design/).

Segue abaixo resumos que podem ser úteis.

Para um maior aprofundamento, leia a [documentação](https://feature-sliced.design/docs) deles.

## Slices

Os slices agrupam o código por seu significado para o produto ou negócio.

Os nomes não são padronizados por que são determinados diretamente pelo domínio de negócios da aplicação.

São o segundo nível na hierarquia organizacional, ou seja, serão compostos por segments `segments`.

Não deve haver o compartilhamento de códigos nessa camada.

As camadas `shared` e `app` não possuem slices, pois `shared` não deve conter nenhuma lógica de negócios, portanto, não tem significado para o produto, e `app` deve conter apenas o código que diz respeito a todo o aplicativo, portanto, nenhuma divisão é necessária.

## Segments

Os segments agrupam o código por sua natureza técnica.

É o terceiro e último nível na hierarquia organizacional.

### api

Comunicação com APIs externas, métodos de API de back-end.

### model

Lógica de negócios e armazenamento de dados, bem como funções para manipular esses dados.

### lib

Código auxiliar e de infraestrutura.

### ui

Componentes de interface do usuário, funções de formatação de dados.
