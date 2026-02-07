export default async function(scope) {
  scope.post('/members-area/thumb/url', {
    handler: thumbMembersArea,
  })

  scope.post('/member-area', {
    handler: createMembersArea,
  })

  scope.get('/member-area', {
    handler: getMembersArea,
  })
}

const BASE_URL = env.NEXT_PUBLIC_CLICKMAX_MEMBERS_AREA_URI

async function createMembersArea(req, reply) {
  const response = await fetch(`${BASE_URL}/member-area`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: req.body,
  })

  return reply.code(200).send({ response })
}

async function getMembersArea(req, reply) {
  const response = await fetch(`${BASE_URL}/member-area`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })

  return reply.code(200).send({ response })
}

async function thumbMembersArea(req, reply) {
  const { filename, mimetype } = req.body

  const signedUrl = req.server.s3.membersArea.generateSignedUrl({ filename, mimetype })
  const finalUrl = req.server.s3.membersArea.getUrl(filename)
  await req.server.s3.avatars.invalidateFiles({
    paths: [filename],
  })

  return reply.code(200).send({ signedUrl, filename, finalUrl })
}
