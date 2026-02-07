const table = 'Outgoings'

export async function up(client) {
  await client.query(`
    ALTER TABLE "${table}" ADD COLUMN "nf_tokens" JSONB DEFAULT NULL;
  `)
}

export async function down(client) {
  await client.query(`
    ALTER TABLE "${table}" DROP COLUMN "nf_tokens";
  `)
}
