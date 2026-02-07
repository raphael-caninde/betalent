# **`@clickmax/flows-elements`**

  Pacote com factory functions para todos os **triggers, steps, actions e inputs** suportados pelo **`@clickmax/flows-engine`**.

## Exemplo

```js
import { createActionStep } from  '@clickmax/flows-elements'

const  debugStep = createDebugStep()
const  actionStep = createActionStep({
	action:  'addTag',
	input: {
		tag: 10,
		lead: 10
	},
	target:  debugStep.id
})
```
## Imports

```js
import { createActionStep } from  '@clickmax/flows-elements'
import { createCollectStep } from  '@clickmax/flows-elements'
import { createConditionalStep } from  '@clickmax/flows-elements'
import { createDebugStep } from  '@clickmax/flows-elements'
import { createDelayStep } from  '@clickmax/flows-elements'
import { createInvokeStep } from  '@clickmax/flows-elements'
import { createSequenceStep } from  '@clickmax/flows-elements'
import { createMessageStep } from  '@clickmax/flows-elements'
import { createTriggerStep } from  '@clickmax/flows-elements'
import { createWaitStep } from  '@clickmax/flows-elements'
import { createTimeoutStep } from  '@clickmax/flows-elements'
```

## Triggers

Abaixo temos alguns exemplos de todos os **triggers** suportados pelo **`@clickmax/flows-engine`**. Eles sao divididos em tres tipos: Mensagem, Eventos e Manual.

Todo `Trigger` de um `Flow` possui uma propriedade `target` que sempre deve apontar pra o primeiro `Step` a deve ser executado. Esse disparo cria um novo `FlowInstance` para ser executado atraves de um `Worker`. Um `Step` tambem podem ser do tipo `Trigger`, como no caso de um `collect`. Nesse caso, a definicao do `Trigger` deve colocada no `InputStep` deste `Step`.

### Channel-based
Quando o usuario interagir com algum bot do telegram, numero de WhatsApp ou Instagram, alem de e-mail.

#### Telegram

```js
{
	trigger: {
		channel: "telegram",
		telegram: {
			account: string,
			token: string,
			resumeLink?: string,
			responseMatch?: TriggerChannelTelegramMatchers
		},
		target: "next-target"
	}
}
``` 
O atributo `responseMatch` indicara detalhadamente o tipo de `Trigger` que sera utilizado para comecar um novo `FlowInstance` com o usuario:

1) Se atraves de clique no link do `TelegramBot`;
2) Se atraves de um padrao de mensagem espeficico (apenas possivel depois que ja soubermos o `chatTId` do usuario).

Portanto, temos as duas estruturas possiveis abaixo:
```js
{
	trigger: {
		channel: "telegram",
		telegram: {
			account: string,
			token: string,
			resumeLink: string
		},
		target: "next-target"
	}
}
```
ou
```js
{
	trigger: {
		channel: "telegram",
		telegram: {
			account: string,
			token: string,
			responseMatch: {
				messageEquals?: string,
				messageIncludes?: string,
				messageStartsWith?: string,
				messageDoesNotInclude?: string
			}
		},
		target: "next-target"
	}
}
```

### Event-based

Quando algum evento ocorrer no sistema, como: Etiqueta aplicada, Etiqueta removida, Lead captado, Produto comprado, Carrinho abandonado, Cartao recusado, Boleto aberto e Pagina acessada.

**TriggerEventTagApplied**

Ocorre quando uma `Tag` e vinculada a algum `Lead`.

```js
{
	trigger: {
		event: "tagApplied",
		tag: string
	}
}
```

**TriggerEventTagRemoved**

Ocorre quando uma `Tag` e removida de algum `Lead`.

```js
{
	trigger: {
		event: "tagRemoved",
		tag: string
	}
}
```

**TriggerEventLeadCaptured**

Ocorre quando um `Lead` acaba de ser capturado atraves de uma `Page` de um `Funnel`.

```js
{
	trigger: {
		event: "leadCaptured",
		funnel: string,
		page: string
	}
}
```

**TriggerEventProductPurchased**

Ocorre quando o `Product` especificado e comprado por algum `Lead`

```js
{
	trigger: {
		event: "productPurchased",
		product: string
	}
}
```

**TriggerEventAbandonedCart**

Ocorre quando o `Lead` preenche o form de pagamento, mas por alguma razao nao finaliza a compra de um produto.

```js
{
	trigger: {
		event: "abandonedCart",
		product: string
	}
}
```

**TriggerEventCardRejected**

Ocorre quando o `Lead` preenche o form de pagamento, mas por alguma razao o seu pagamento nao e aprovado.

```js
{
	trigger: {
		event: "cardRejected",
		product: string
	}
}
```

**TriggerEventPageAccessed**

Ocorre quando o `Lead` visita uma pagina.

```js
{
	trigger: {
		event: "pageAccessed",
		funnel?: string,
		page: string
	}
}
```

### Manually-based

Quando o usuario deseja simplesmente escolher uma lista de leads e aplicar uma fluxo de automacao para cada lead.

**TriggerImmediate**

Ocorre quando o `User` deseja disparar um fluxo para uma lista de Leads assim que ele for ativado.

```js
{
	trigger: {
		start: "immediate",
		list: string
	}
}
```

**TriggerManual**

Ocorre quando o `User` deseja manualmente disparar um fluxo para uma lista de Leads. Isso ocorre atraves do botao de `Play` dentro do `Flow Builder` ou na listagem de `Flows`.

```js
{
	trigger: {
		start: "manual",
		list: string
	}
}
```

**TriggerScheduled**

Ocorre quando o `User` deseja agendar o disparo de um fluxo para uma lista de Leads.

```js
{
	trigger: {
		start: "scheduled",
		list: string,
		date: Date
	}
}
```

## Steps

Abaixo temos alguns exemplos de payloads para todos os **steps** suportados pelo **`@clickmax/flows-engine`**.

Todo `Step` de um `Flow` possui uma propriedade `target` que sempre deve apontar pra o primeiro `Step` a deve ser executado. Esse disparo cria um novo `FlowInstance`. Um `Step` tambem podem ser do tipo `Trigger`, como no caso de um `collect`. Nesse caso, a definicao do `Trigger` deve colocada no `InputStep` deste `Step`.

Um Flow contém um hash **`steps`** com todos os passos da automação. Cada **`step`** é identificado por um ID único no hash.

- **`id`**: ID único do step
- **`type`**: Tipo de task reconhecida pela engine
- **`input`**: Dados de entrada
  - Se omitido é populado com o **raw output** do step anterior
- **`target`**: Step ID ou hash `{ true, false, next}` com step IDs
- **`meta`**: Dados que sao apenas UI-Related e ignorados pelo `Engine`

### Steps overview

- TriggerStep
- ActionStep
- CollectStep
- ConditionalStep
- DelayStep
- InvokeStep
- SequenceStep
- SendMessageStep
- WaitStep
- TimeoutStep
- DebugStep

#### Step: Trigger

Escuta eventos antes de continuar.

Opcionalmente também checa condições.

```js
{
  id: 'stepId',
  type: 'trigger',
  input: {
    event: 'page.created',
    conditions: [
      ['OR', '$event.foobar > 1', '$event.xyz === 2']
      ['AND', '$state.special']
    ],
  },
  target: 'stepId'
}
```

Um step handler pode definir variáveis no **`$state`** global do **Flow**, úteis para compartilhar dados comuns entre todos os steps.

#### Step: Action

Tipo especial de step que executa uma ação pré-definida.

Handlers de ações precisam existir em `engine/actions/`

```js
{
  id: 'stepId',
  type: 'action',
  action: 'sendTelegramMessage'
  input: {
    message: '...'
  },
  target: 'stepId'
}
```

#### Step: Collect

Tipo especial de step que espera uma resposta de um dialogo acontecer e salva o retorno em algum campo do `Lead` ou variavel dentro de um estado do `Flow`, `FlowInstance` ou `Step`.

Handlers de ações precisam existir em `engine/actions/`

```js
{
  id: 'stepId',
  type: 'collect',
  input: {
    event: 'messageReceived',
	field: 'phone',
	fieldSettings: {
		saveFieldInSystem: true
	}
  },
  target: 'stepId'
}
```

#### Step: Conditional

Apenas checa condições antes de continuar.

```js
{
  id: 'stepId',
  type: 'conditional',
  input: {
    conditions: [
      ['OR', '$previous.foobar > 1', '$previous.xyz === 2']
      ['AND', '$state.special']
    ],
  },
  target: {
    true: 'stepId',
    false: 'stepId'
  }
}
```

#### Step: Delay

Adiciona um tempo de espera até o próximo passo.

```js
{
  id: 'stepId',
  type: 'delay',
  input: {
    when: 60 * 24 * 10, // Duração
    when: '2024-06-15', // Data especifica
    when: '30 days from now', // Data especifica
    data: 'Input data for next step',
    // Se omitido é populado com o raw output do step anterior
  },
  target: 'stepId'
}
```

#### Step: Invoke

Dispara outro `Flow` a partir do `FlowInstance` atual.

```js
{
  id: 'stepId',
  type: 'invoke',
  input: {
    flow: 'flowId',
	origin: 'currentFlowId',
    data: 'Input data for flow',
    // Se omitido é populado com o raw output do step anterior
  }
}
```

#### Step: Sequence

Tipo especial de step que agrupa outros steps.

```js
{
  id: 'sequenceId',
  type: 'sequence',
  steps: [
	{
		id: '',
		type: ''
		...
	}
  ],
  target: 'stepId'
}
```

#### Step: SendMessage

 Step que envia uma mensagem atraves de diferentes plataformas. Se o input `callback` for verdadeiro, devemos geral o callbackURL atraves do metodo `resumeURL` e adiciona-lo no corpo da mensagem enviada. Em teoria, `callback` sempre deve ser `true` caso o target seja um `Step` do tipo `Collect`.

```js
{
  id: 'stepId',
  type: 'send-message',
  input: {
	channel: 'telegram',
	message: {text: 'test'},
	callback: true
  },
  target: 'stepId'
}
```

#### Step: Wait

Escuta eventos antes de continuar, e redireciona para outro step em caso de timeout.

```js
{
  id: 'stepId',
  type: 'wait',
  input: {
    event: 'event.that.prevents.timeout',
	timeout: '1 day'
  },
  target: {
	true: 'stepId',
	false: 'timeoutStepId'
  }
}
```

#### Step: Timeout

Tipo especial de **trigger** que implementa um **timeout**. Se o evento for recebido antes do timeout, output é `true`, senão `false`.

```js
{
  id: 'stepId',
  type: 'timeout',
  input: {
    duration: 60 * 24 * 10, // Duração
    when: '2024-06-15', // Data especifica
    when: '30 days from now', // Data especifica
    event: 'event.that.preventsTimeout',
  },
  target: {
    true: 'stepId',
    false: 'stepId', // Timeout
  }
}
```

## Inputs

Abaixo temos alguns exemplos para todos os **inputs** suportados pelo **`@clickmax/flows-engine`**.

Todo `Step` possui um `StepInput` associado, atraves do qual e possivel customizar os parametros de execucao do `Step` em questao. Na interface do Workflow Builder, o target se transforma em conexoes entre steps.

### Inputs overview

- AddContactToListStepInput
- AddTagStepInput
- CollectStepInput
- DelayStepInput
- InvokeStepInput
- RemoveContactFromListStepInput
- RemoveTagStepInput
- SendMessageStepInput
- SequenceStepInput

#### Input: AddContactToListStepInput

Adiciona uma entidade `Contact` a uma entidade `List`

```js
{
  lead: 'Uuid',
  list: 'Uuid'
}
```

#### Input: AddTagStepInput

Adiciona uma entidade `Tag` a uma entidade `Contact`

```js
{
  tag: 'Uuid',
  lead: 'Uuid'
}
```

#### Input: CollectStepInput

Parametriza a captacao dos dados de um evento de `messageReceived`, `buttonClicked` ou `threadStarted` e salva o resultado no `Contact` atual, alem de outras opcoes.

```js
{
  event: 'messageReceived',
  field: 'phone',
  fieldSettings: {
	saveFieldInSystem: true,
	saveAsWhatsAppIdentifier: true
  }
}
```

#### Input: DelayStepInput

Configura um delay

```js
{
	when: 60 * 24 * 10, // Duração
	when: '2024-06-15', // Data especifica
	when: '30 days from now', // Data especifica
    data: 'Input data for next step',
}
```

#### Input: InvokeStepInput

Parametriza a transicao para um novo fluxo

```js
{
	flow: 'Uuid',
	origin: 'Uuid',
	data: {}
}
```

#### Input: RemoveContactFromListStepInput

Parametriza a remocao de uma entidade `Contact` de entidade `List`

```js
{
  lead: 'Uuid',
  list: 'Uuid'
}
```

#### Input: RemoveTagStepInput

Parametriza a remocao de uma entidade `Tag` de uma entidade `Contact`. Se o `lead` for omitido no `input`, a propriedade `lead` do `state` de `StepContext` sera considerado na operacao.

```js
{
  tag: 'Uuid',
  lead: 'Uuid'
}
```

#### Input: SendMessageStepInput

Parametriza o envio de uma mensagem.

```js
{
  channel: 'telegram',
  account: 'Uuid',
  thread: 'Uuid',
  message: {text: 'hello world'},
  callback: false
}
```

#### Input: SequenceStepInput

Parametriza uma lista de steps para serem executados em uma sequencia.

```js
{
  steps: [step1, step2, step3, ...]
}
```

## Notas
  
- O campo `id` é autogerado caso não seja provido.
- O campo `target` deve conter a ID do próximo step.
- O campo `meta` é para propriedades UI-related, ignorado pelo frontend.