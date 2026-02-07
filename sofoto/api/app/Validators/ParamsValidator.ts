import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Client from 'App/Models/Client'
import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import Team from 'App/Models/Team'
import User from 'App/Models/User'

export class ClientIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      clientId: schema.number([
        rules.exists({
          table: Client.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class EventIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      eventId: schema.number([
        rules.exists({
          table: Event.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class ImageIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      imageId: schema.number([
        rules.exists({
          table: Image.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class OrderIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      orderId: schema.number([
        rules.exists({
          table: Order.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class TeamIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public refs = schema.refs({
    teamId:
      this.ctx.params.teamId !== 'my'
        ? this.ctx.params.teamId
        : this.ctx.auth.use('admin').user!.teamId,
  })

  public schema = schema.create({
    notPublished: schema.boolean.optional(),
    params: schema.object().members({
      teamId: schema.string([
        rules.alphaNum(),
        rules.existsInRefs({
          table: Team.table,
          column: 'id',
          ref: 'teamId',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class IdUserParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public refs = schema.refs({
    id: this.ctx.params.id !== 'me' ? this.ctx.params.id : this.ctx.auth.use('admin').user!.id,
  })

  public schema = schema.create({
    params: schema.object().members({
      id: schema.string([
        rules.existsInRefs({
          table: User.table,
          column: 'id',
          ref: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class IdUserUpdateParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public refs = schema.refs({
    id: this.ctx.params.id !== 'me' ? this.ctx.params.id : this.ctx.auth.use('admin').user!.id,
  })

  public schema = schema.create({
    params: schema.object().members({
      id: schema.number([
        rules.existsInRefs({
          table: User.table,
          column: 'id',
          ref: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class IdTeamParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public refs = schema.refs({
    id: this.ctx.params.id !== 'my' ? this.ctx.params.id : this.ctx.auth.use('admin').user!.teamId,
  })

  public schema = schema.create({
    params: schema.object().members({
      id: schema.string([
        rules.alphaNum(),
        rules.existsInRefs({
          table: User.table,
          column: 'id',
          ref: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class IdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      id: schema.number([rules.unsigned()]),
    }),
  })

  public messages: CustomMessages = {}
}

export class UpdateParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      id: schema.number([rules.unsigned()]),
    }),
    type: schema.enum(['physical', 'digital', 'images']),
  })

  public messages: CustomMessages = {}
}

export class GroupIdParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      groupId: schema.string([
        rules.exists({
          table: Image.table,
          column: 'group',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class TeamSlugParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      teamSlug: schema.string([
        rules.exists({
          table: Team.table,
          column: 'slug',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class EventSlugParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      eventSlug: schema.string([
        rules.existsOrIgnore({
          table: Event.table,
          column: 'slug',
          ignore: 'all',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class ImageGroupParamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      group: schema.string([
        rules.exists({
          table: Image.table,
          column: 'group',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}
