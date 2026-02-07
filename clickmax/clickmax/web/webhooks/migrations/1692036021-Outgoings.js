const table = 'Outgoings'

export async function up(client) {
  await client.query(`
    CREATE TABLE "${table}" (
      "id" VARCHAR PRIMARY KEY,
      "owner_id" VARCHAR NOT NULL,
      "name" VARCHAR NOT NULL,
      "url" TEXT NOT NULL,
      "trigger" VARCHAR NOT NULL,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "token" VARCHAR NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "deleted_at" TIMESTAMP
    );

    CREATE INDEX idx_outgoings_owner_id ON "${table}" (owner_id);
  `)
}

export async function down(client) {
  await client.query(`
    DROP TABLE IF EXISTS "${table}";
  `)
}
