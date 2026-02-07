const table = 'Incomings'

export async function up(client) {
  await client.query(`
    ALTER TABLE "${table}" ADD COLUMN "api_tokens" JSONB;
  `)
}

export async function down(client) {
  await client.query(`
    ALTER TABLE "${table}" DROP COLUMN "api_tokens";
  `)
}
