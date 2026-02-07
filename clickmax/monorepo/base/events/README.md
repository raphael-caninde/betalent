# Clickmax Events

## Plugin para envio de eventos para o Clickmax

```ts
// src/events/index.ts

import {
  Dispatcher,
  eventsPluginFactory,
  type DispatcherFactory
} from '@clickmax/base-events';
import type { FastifyInstance } from 'fastify';
import { Env } from '../util/environment.js';

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: ReturnType<typeof factory>;
  }
}

export interface DispatcherContext {
  crmServices: FastifyInstance['crmServices'];
}

const factory = (scope: FastifyInstance) =>
  new Dispatcher({
    events: [],
    handlers: [],
    eventsDb: scope.eventsDb,
    logger: scope.log.child({ name: 'dispatcher' }),
    serviceSlug: Env.CLICKMAX_CRM_EVENTS_SLUG,
    context: { crmServices: scope.crmServices }
  });

export const eventsPlugin = eventsPluginFactory({
  listen: Env.CLICKMAX_CRM_EVENTS,
  factory
});
```

## Como criar um event listener

Suponhamos que você tenha um pacote `@clickmax/crm-events` que exporte o evento `TestEventV1`:

```ts
// src/events/test-event.ts

import { TestEventV1 } from '@clickmax/crm-events';
import { listener } from '@clickmax/base-events';
import type { DispatcherContext } from './index.js';

export const TestEventListener = listener(
  TestEventV1,
  async (context: DispatcherContext, data) => {
    // Aqui você pode fazer o que quiser com o evento
  }
);
```

depois registre o listener no seu dispatcher:

```diff
// src/events/index.ts

+import { TestEventV1 } from '@clickmax/crm-events';
+import { TestEventListener } from './test-event.js';

// ...

const dispatcherFactory: DispatcherFactory<DispatcherContext> = (scope) =>
  new Dispatcher({
+   events: [TestEventV1],
+   handlers: [TestEventListener],
    eventsDb: scope.eventsDb,
    logger: scope.log.child({ name: 'dispatcher' }),
    serviceSlug: Env.CLICKMAX_CRM_EVENTS_SLUG,
    context: { crmServices: scope.crmServices },
  })
```

Caso você só queira emitir eventos, não precisa criar um handler.

Caso você queira só ouvir por eventos, ainda sim é necessário registrar tanto o evento quanto o listener.
