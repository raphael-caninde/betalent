const table = 'Incomings'

export async function up(client) {
  await client.query(`
    CREATE TABLE "${table}" (
      "id" VARCHAR PRIMARY KEY,
      "owner_id" VARCHAR NOT NULL,
      "name" VARCHAR NOT NULL,
      "slug" VARCHAR UNIQUE NOT NULL,
      "platform" VARCHAR NOT NULL,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "token" TEXT,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "deleted_at" TIMESTAMP
    );

    CREATE INDEX idx_incomings_owner_id ON "${table}" (owner_id);
  `)
}

export async function down(client) {
  await client.query(`
    DROP TABLE IF EXISTS "${table}";
  `)
}
