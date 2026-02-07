const table = 'Outgoings'

export async function up(client) {
  await client.query(`
    ALTER TABLE "${table}" ADD COLUMN "platform" VARCHAR NOT NULL DEFAULT 'clickmax';
  `)
}

export async function down(client) {
  await client.query(`
    ALTER TABLE "${table}" DROP COLUMN "platform";
  `)
}
