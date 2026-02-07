const table = 'OutgoingRecords'

export async function up(client) {
  await client.query(`
    CREATE TABLE "${table}" (
      "id" VARCHAR PRIMARY KEY,
      "outgoing_id" VARCHAR NOT NULL REFERENCES "Outgoings"("id"),
      "current_status" VARCHAR NOT NULL,
      "body" JSONB NOT NULL,
      "headers" JSONB NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "deleted_at" TIMESTAMP
    );
    
    CREATE INDEX idx_outgoing_records_outgoing_id ON "${table}" (outgoing_id);
  `)
}

export async function down(client) {
  await client.query(`
    DROP TABLE IF EXISTS "${table}";
  `)
}
