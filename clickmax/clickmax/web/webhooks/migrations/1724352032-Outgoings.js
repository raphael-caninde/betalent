const table = 'Outgoings'

export async function up(client) {
  await client.query(`
    ALTER TABLE "${table}" RENAME COLUMN "nf_tokens" TO "api_tokens";
  `)
}

export async function down(client) {
  await client.query(`
    ALTER TABLE "${table}" RENAME COLUMN "api_tokens" TO "nf_tokens";
  `)
}
