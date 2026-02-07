import { randomUUID } from 'node:crypto'
import cryptoRandomString from 'crypto-random-string'
import { IncomingWebhook } from '@slack/webhook'
import { tictoSubscriptionConfig } from '@clickmax/config'

export default async function(scope) {
  const { object, string, values } = scope.schema

  scope.get('/login', {
    handler: getLogin,
    onRequest: scope.admin,
  })

  scope.post('/login', {
    handler: login,
    onRequest: scope.admin,
    schema: {
      body: object({
        email: string(),
      }),
    },
  })

  scope.get('/user', {
    handler: getUser,
    onRequest: scope.admin,
  })

  scope.post('/user', {
    handler: user,
    onResponse: notifyUserCreated,
    onRequest: scope.admin,
    schema: {
      body: object(
        {
          firstName: string(),
          lastName: string(),
          email: string(),
          plan: values([
            '0',
            'ODF0BED35',
            'OA44064CA',
            'O1BC734A6',
            'OE5B9E39C',
            'O4B639613',
            'ODBDC8B82',
            'O84CAD075',
            'O25CFB700',
            'OABB67F0D',
            'OD44ECEEF',
            'O87EDAD0E',
            'OC45A386B',
            'O794EB148',
            'O7E237551',
            'O7A706C46',
            'O7CC3F223',
            'O8BD6A24E',
            'O95A05716',
            'OD7FCC11B',
            'OD0910502',
            'OF1CC9212',
            'OEC7CEFB2',
            'O7BAE363A',
            'OBE8D04D5',
            'O338E8437',
            'O7D1DA85F',
            'O8260EE65',
            'OF6A1560B',
            'O07FBEAD7',
            'OE3793DFC',
            'urb14jn3',
            'b7j7al1b',
            'enbtil5a',
            'FF184886IV',
            'CPP84887PH',
            '9CM84891NS',
            'EGQ84884Y4',
            'O3C068163',
            '815457D3',
            '7CF59FF1',
            'UVF843593C',
            'ZC9866269C',
            'O4ECF8AF9',
            'OEE9B20D1',
            '21M84892NM',
            'BJK86831YC',
            'W1486832GU',
            'DX885885MP',
            'KRV848890B',
            'FTD8489093',
            'K8L86830EL',
            'O505675CE',
            'OF5B713BD',
          ].filter((item, index, array) => array.indexOf(item) === index)),
        },
        {
          phone: string(),
          cpf: string(),
        },
      ),
    },
  })
}
/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function getLogin(req, reply) {
  return reply.code(200).type('text/html').send(getLoginPage())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function login(req, reply) {
  const { email } = req.body
  const { email: admin } = req.session.user

  const [user] = await req.server.models.User.query()
    .where({
      active: true,
      email,
    })
    .fetch()
    .run()

  if (!user) {
    return reply.badRequest('INVALID_CREDENTIALS')
  }

  const { password: passwordHash, token, code, ...userData } = user

  req.session.user = userData

  await notifyLogin({
    name: `${userData.firstName} ${userData.lastName}`,
    email: userData.email,
    ip: req.headers['x-forwarded-for'],
    admin,
  })

  return reply.redirect(env.NEXT_PUBLIC_CLICKMAX_APP_URL_V2)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function getUser(req, reply) {
  return reply.code(200).type('text/html').send(getUserPage())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function user(req, reply) {
  const { firstName, lastName, email, plan, phone, cpf } = req.body

  if (plan !== '0') {
    const [countryCode, areaCode, number] = phone
      ? phone.split(' ')
      : [undefined, undefined, undefined]
    const sanitizedCpf = cpf ? cpf.replace(/\D/g, '') : undefined

    const offer = await this.productsDb
      .selectFrom('Offers')
      .select('Offers.additionalInfo')
      .where(
        eb =>
          eb
            .ref('Offers.additionalInfo', '->>')
            .key('plan')
            .key('items')
            .key('ticto_code'),
        '=',
        plan,
      )
      .executeTakeFirst()

    const buyer = await this.paymentsDb
      .selectFrom('Buyers')
      .select('Buyers.id')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.buyer_id', 'Buyers.id')
      .leftJoin(
        'Transactions',
        'Transactions.gateway_buyer_id',
        'GatewayBuyers.id',
      )
      .where('Buyers.email', '=', email.toLowerCase())
      .where('Transactions.offer_id', '=', offer?.id)
      .executeTakeFirst()

    if (buyer) {
      return reply.status(400).send({
        error: 'USER_ALREADY_HAS_THIS_PLAN',
      })
    }

    await req.server.queues.plan.add(
      'tictoSubscription',
      {
        ownerId: env.CLICKMAX_API_OWNER_ID,
        buyer: {
          email: email.toLowerCase(),
          document: sanitizedCpf,
          code: 'ticto',
          name: `${firstName.trim()} ${lastName.trim()}`,
          telephone: {
            countryCode,
            areaCode: areaCode?.replace(/\D/g, '') || undefined,
            number: number?.replace(/\D/g, '') || undefined,
          },
        },
        status: 'trial_started',
        value: 0,
        product: 65064,
        offer: plan,
        order: 'ticto',
        transaction: 'ticto',
        method: 'credit_card',
        subscription: 'ticto-subscription',
      },
      tictoSubscriptionConfig,
    )
  } else {
    const buyer = await this.paymentsDb
      .selectFrom('Buyers')
      .select('Buyers.id')
      .where('Buyers.email', '=', email.toLowerCase())
      .executeTakeFirst()

    const token = cryptoRandomString({ length: 32, type: 'alphanumeric' })
    try {
      const id = buyer?.id || randomUUID()
      req.body.id = id
      await req.server.models.User.query()
        .insert({
          id,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.toLowerCase(),
          active: false,
          token,
          password: cryptoRandomString({ length: 32, type: 'alphanumeric' }),
          phone,
        })
        .run()
    } catch (error) {
      return reply.status(400).send({ error: error.detail })
    }
    await req.server.queues.email.add('newAccess', {
      email,
      token,
    })
  }

  return reply.send({ ok: true })
}

async function notifyUserCreated(req) {
  const { id, firstName, lastName, email } = req.body
  try {
    await req.server.dispatcher.dispatch('user.created.v1', {
      id,
      firstName,
      lastName,
      email,
    })
  } catch (error) {
    req.log.error(error)
  }
}

function notifyLogin({ email, name, ip, admin }) {
  const webhook = new IncomingWebhook(env.CLICKMAX_SUPPORT_LOGIN_SLACK_URL)

  return webhook.send({
    text: `New Login: ${email}`,
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: 'New Login',
          emoji: true,
        },
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Name*\n${name}`,
          },
          {
            type: 'mrkdwn',
            text: `*Email*\n${email}`,
          },
          {
            type: 'mrkdwn',
            text: `*IP*\n${ip}`,
          },
          {
            type: 'mrkdwn',
            text: `*Admin*\n${admin}`,
          },
        ],
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: 'Engineering Team',
          },
        ],
      },
    ],
  })
}

function getLoginPage() {
  return `<!DOCTYPE html>
<html lang="pt-br">

<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
  <title>Admin</title>
  <style>
    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Manrope', sans-serif;
      background: #e5e7eb;
    }

    .container {
      width: 100vw;
      max-width: 100%;
      height: 100vh;
      padding: 80px 0 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      box-sizing: border-box;
      margin: 0;
    }

    .container .logo {
      width: 133px;
      height: 35px;
    }

    form {
      width: 100%;
      display: flex;
      justify-content: center;
      flex-direction: column;
      align-items: center;
      text-align: center;
      box-shadow: 0px 10px 32px -3px rgba(0, 0, 0, 0.1);

      max-width: 350px;

      background-color: #fff;
      padding: 32px 16px;
      border-radius: 8px;
    }

    form div {
      width: 100%;
    }

    .container .footer {
      font-size: 12px;
      font-weight: normal;
      color: #363940;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }

    input {
      all: unset;
      box-sizing: border-box;
      display: block;
      width: 100%;
      border-radius: 4px;
      color: rgb(17, 24, 39);
      padding: 8px 16px;
      border: 1px solid rgb(183, 194, 210);
      text-align: start;
      font-size: 16px;
      line-height: 24px;
    }

    #submit {
      all: unset;
      box-sizing: border-box;
      width: 100%;
      margin-top: 16px;
      background-color: rgb(63, 17, 245);
      color: white;
      font-weight: 700;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      transition: opacity 0.3s;
    }

    #submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  </style>
</head>

<body class="container">
  <img class="logo" src="https://cdn.clickmax.io/mail/clickmax.png" alt="Logo clickmax">
  <form action="/admin/login" method="POST">
    <div class="input-group">
      <label for="email" for="email">Email</label>
      <input type="email" id="email" name="email" placeholder="Email do usuário">
    </div>

    <button type="submit" id="submit" disabled>Enviar</button>
  </form>

  <div class="footer">Copyright © 2023 - Todos os direitos reservados</div>

  <script>
    const emailInput = document.getElementById('email')
    const submitButton = document.getElementById('submit')

    emailInput.addEventListener('input', (e) => {
      if (e.target.value) {
        submitButton.removeAttribute('disabled')
      } else {
        submitButton.toggleAttribute('disabled')
      }
    })

  </script>
</body>

</html>`
}

function getUserPage() {
  return `<!DOCTYPE html>
  <html lang="pt-br">
  
  <head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
    <title>Admin</title>
    <style>
      * {
        box-sizing: border-box;
      }
  
      body {
        font-family: 'Manrope', sans-serif;
        background: #e5e7eb;
      }
  
      .container {
        width: 100vw;
        max-width: 100%;
        height: 100vh;
        padding: 80px 0 48px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        box-sizing: border-box;
        margin: 0;
      }
  
      .container .logo {
        width: 133px;
        height: 35px;
      }
  
      form {
        width: 100%;
        display: flex;
        justify-content: center;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
        box-shadow: 0px 10px 32px -3px rgba(0, 0, 0, 0.1);
  
        max-width: 350px;
  
        background-color: #fff;
        padding: 32px 16px;
        border-radius: 8px;
      }
  
      form div {
        width: 100%;
      }
  
      .container .footer {
        font-size: 12px;
        font-weight: normal;
        color: #363940;
      }
  
      .input-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }
  
      input:not([type="radio"]) {
        all: unset;
        box-sizing: border-box;
        display: block;
        width: 100%;
        border-radius: 4px;
        color: rgb(17, 24, 39);
        padding: 8px 16px;
        border: 1px solid rgb(183, 194, 210);
        text-align: start;
        font-size: 16px;
        line-height: 24px;
      }
  
      #submit {
        all: unset;
        box-sizing: border-box;
        width: 100%;
        background-color: rgb(63, 17, 245);
        color: white;
        font-weight: 700;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        transition: opacity 0.3s;
        margin-top: 16px;
      }
  
      #submit:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
  
      label span {
        color: #FF6964;
      }
  
      .toast {
        max-width: 300px;
        position: fixed;
        padding: 16px;
        border-radius: 4px;
        color: white;
        top: 30px;
        right: 30px;
        transform: translateX(calc(100% + 30px));
        transition: all 0.5s cubic-bezier(0.68, -0.55, 0.25, 1.35);
      }
  
      .radio-options {
        display: flex;
        gap: 16px;
      }
  
      .radio-options>div {
        display: flex;
        gap: 4px;
        accent-color: rgb(63, 17, 245);
      }
  
      .radio-options label {
        font-weight: 600;
      }
  
      .toast.success {
        background-color: #78C95F;
      }
  
      .toast.error {
        background-color: #FF4842;
      }
  
      .toast.active {
        transform: translateX(0px);
      }
    </style>
  </head>
  
  <body class="container">
    <img class="logo" src="https://cdn.clickmax.io//mail/clickmax.png" alt="Logo clickmax">
    <form>
      <div class="input-group">
        <label for="name" for="firstName">Nome <span>*</span></label>
        <input type="text" id="firstName" name="firstName" placeholder="Thiago">
      </div>
  
      <div class="input-group">
        <label for="lastName" for="lastName">Sobrenome <span>*</span></label>
        <input type="text" id="lastName" name="lastName" placeholder="Finch">
      </div>
  
      <div class="input-group">
        <label for="email" for="email">Email <span>*</span></label>
        <input type="email" id="email" name="email" placeholder="thiago@finch.com">
      </div>
  
      <div class="input-group">
        <label for="phone" for="phone">Telefone</label>
        <input type="tel" id="phone" name="phone" placeholder="+55 (99) 99999-9999">
      </div>
  
      <div class="input-group">
        <label for="cpf" for="cpf">CPF</label>
        <input type="cpf" id="cpf" name="cpf" placeholder="123.456.789-00">
      </div>

      <div class="input-group">
        <label for="plan">Plano</label>
        <select id="plan" name="plan" required>
          <option value="0">LEGACY</option>
          <option value="ODF0BED35">ODF0BED35 - TEAMS 6 MESES</option>
          <option value="OA44064CA">OA44064CA - TEAMS 6 MESES</option>
          <option value="O1BC734A6">O1BC734A6 - Clickmax Basic</option>
          <option value="OE5B9E39C">OE5B9E39C - Clickmax Basic</option>
          <option value="O4B639613">O4B639613 - Clickmax Semestral DownSell</option>
          <option value="ODBDC8B82">ODBDC8B82 - Clickmax Semestral DownSell</option>
          <option value="O84CAD075">O84CAD075 - Clickmax Semestral DownSell</option>
          <option value="O25CFB700">O25CFB700 - Clickmax Semestral DownSell</option>
          <option value="OABB67F0D">OABB67F0D - Clickmax Semestral DownSell</option>
          <option value="OD44ECEEF">OD44ECEEF - Clickmax Anual UpSell</option>
          <option value="O87EDAD0E">O87EDAD0E - Clickmax Anual UpSell</option>
          <option value="OC45A386B">OC45A386B - Clickmax Anual UpSell</option>
          <option value="O794EB148">O794EB148 - Clickmax Anual UpSell</option>
          <option value="O7E237551">O7E237551 - Clickmax Anual UpSell</option>
          <option value="O7A706C46">O7A706C46 - Máquina Milionária</option>
          <option value="O7CC3F223">O7CC3F223 - Máquina Milionária</option>
          <option value="O8BD6A24E">O8BD6A24E - Máquina Milionária</option>
          <option value="O95A05716">O95A05716 - Máquina Milionária</option>
          <option value="OD7FCC11B">OD7FCC11B - Máquina Milionária</option>
          <option value="OD0910502">OD0910502 - Máquina Milionária</option>
          <option value="OF1CC9212">OF1CC9212 - Máquina Milionária</option>
          <option value="OEC7CEFB2">OEC7CEFB2 - Máquina Milionária</option>
          <option value="O7BAE363A">O7BAE363A - Máquina Milionária</option>
          <option value="OBE8D04D5">OBE8D04D5 - Máquina Milionária</option>
          <option value="O338E8437">O338E8437 - Máquina Milionária</option>
          <option value="O7D1DA85F">O7D1DA85F - Máquina Milionária</option>
          <option value="O8260EE65">O8260EE65 - Máquina Milionária</option>
          <option value="OF6A1560B">OF6A1560B - Máquina Milionária</option>
          <option value="O07FBEAD7">O07FBEAD7 - Máquina Milionária</option>
          <option value="OE3793DFC">OE3793DFC - Máquina Milionária</option>
          <option value="urb14jn3">urb14jn3 - Clickmax Anual UpSell</option>
          <option value="b7j7al1b">b7j7al1b - Máquina Milionária</option>
          <option value="enbtil5a">enbtil5a - Clickmax Semestral DownSell</option>
          <option value="FF184886IV">FF184886IV - Clickmax Basic (TMB)</option>
          <option value="CPP84887PH">CPP84887PH - Clickmax Basic (TMB)</option>
          <option value="9CM84891NS">9CM84891NS - Clickmax Basic (TMB)</option>
          <option value="EGQ84884Y4">EGQ84884Y4 - Clickmax Basic (TMB)</option>
          <option value="O3C068163">O3C068163 - Clickmax Freemium (TMB)</option>
          <option value="815457D3">815457D3 - Clickmax Freemium (TMB)</option>
          <option value="7CF59FF1">7CF59FF1 - Clickmax Freemium (TMB)</option>
          <option value="UVF843593C">UVF843593C - Clickmax Freemium (TMB)</option>
          <option value="ZC9866269C">ZC9866269C - Clickmax Freemium (TMB)</option>
          <option value="O4ECF8AF9">O4ECF8AF9 - Clickmax Freemium (TMB)</option>
          <option value="OEE9B20D1">OEE9B20D1 - Clickmax Freemium (TMB)</option>
          <option value="21M84892NM">21M84892NM - Clickmax Freemium (TMB)</option>
          <option value="BJK86831YC">BJK86831YC - Clickmax Freemium (TMB)</option>
          <option value="W1486832GU">W1486832GU - Clickmax Freemium (TMB)</option>
 
          <option value="DX885885MP">DX885885MP - Máquina Milionária Freemium (TICTO)</option>
          <option value="KRV848890B">KRV848890B - Máquina Milionária Freemium (TICTO)</option>
          <option value="FTD8489093">FTD8489093 - Máquina Milionária Freemium (TICTO)</option>
          <option value="K8L86830EL">K8L86830EL - Máquina Milionária Freemium (TICTO)</option>
          <option value="O1BC734A6">O1BC734A6 - Clickmax Freemium (TMB)</option>
          <option value="O505675CE">O505675CE - Clickmax Freemium (TMB)</option>
          <option value="OF5B713BD">OF5B713BD - Clickmax Personal (Ticto)</option>
        </select>
      </div>

      <button type="submit" id="submit" disabled>Enviar</button>
    </form>
  
    <div class="footer">Copyright © 2023 - Todos os direitos reservados</div>
  
    <span class="toast"></span>
  
    <script>
      const submitButton = document.getElementById('submit')
  
      function getInputValue(id) {
        return document.getElementById(id).value
      }
  
      document.querySelectorAll('input').forEach((input) => {
        input.addEventListener('input', (e) => {
          const email = getInputValue('email')
          const firstName = getInputValue('firstName')
          const lastName = getInputValue('lastName')
  
          if (email && firstName && lastName) {
            submitButton.removeAttribute('disabled')
          } else if (!submitButton.hasAttribute('disabled')) {
            submitButton.toggleAttribute('disabled')
          }
        })
      })
  
      document.querySelector('form').addEventListener('submit', async function (e) {
        const toast = document.querySelector('.toast')
  
        function addToastMessage(message) {
          toast.innerHTML = message
        }
  
        function clearToast() {
          toast.classList.remove('success', 'error', 'active')
        }
  
        clearToast()
  
        try {
          e.preventDefault()
  
          const payload = {
            firstName: getInputValue('firstName'),
            lastName: getInputValue('lastName'),
            email: getInputValue('email'),
            phone: getInputValue('phone') || undefined,
            cpf: getInputValue('cpf') || undefined,
            plan: getInputValue('plan'),
          }
  
          const response = await fetch('/admin/user', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
              "Content-Type": "application/json",
            },
          })
  
          const responseBody = await response.json()
  
          if (responseBody.ok) {
            document.querySelectorAll('input').forEach((input) => {
              input.value = ''
            })
            addToastMessage(\`O usuário \${payload.firstName} \${payload.lastName} foi adicionado com sucesso!\`)
            toast.classList.add('success', 'active')
          } else {
            addToastMessage(\`Ocorreu um erro: "\${responseBody.message ? responseBody.message : responseBody.error}"\`)
            toast.classList.add('error', 'active')
          }
  
        } catch (error) {
          addToastMessage('Ocorreu um erro no servidor, por favor entre em contato com a equipe de engenharia')
          toast.classList.add('error', 'active')
        } finally {
          setTimeout(() => {
            clearToast()
            location.reload()
          }, 4000)
        }
      })
    </script>

    <script script src="https://cdn.jsdelivr.net/npm/vanilla-masker@1.1.1/build/vanilla-masker.min.js"
      type="text/javascript"></script>
    <script>
      VMasker(document.getElementById("phone")).maskPattern("+99 (99) 99999-9999");
      VMasker(document.getElementById("cpf")).maskPattern("999.999.999-99");
    </script>
  </body>
  
  </html>`
}
