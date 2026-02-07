const table = 'Outgoings'

export async function up(client) {
  await client.query(`
      ALTER TABLE "${table}" ADD COLUMN "configs" JSONB DEFAULT NULL;
    `)
}

export async function down(client) {
  await client.query(`
      ALTER TABLE "${table}" DROP COLUMN "configs";
    `)
}
