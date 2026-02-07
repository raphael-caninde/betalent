const table = 'IncomingRecords'

export async function up(client) {
  await client.query(`
    CREATE TABLE "${table}" (
      "id" VARCHAR PRIMARY KEY,
      "incoming_id" VARCHAR NOT NULL REFERENCES "Incomings"("id"),
      "current_status" VARCHAR NOT NULL,
      "body" JSONB NOT NULL,
      "headers" JSONB NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "deleted_at" TIMESTAMP
    );
    
    CREATE INDEX idx_incoming_records_incoming_id ON "${table}" (incoming_id);
  `)
}

export async function down(client) {
  await client.query(`
    DROP TABLE IF EXISTS "${table}";
  `)
}
