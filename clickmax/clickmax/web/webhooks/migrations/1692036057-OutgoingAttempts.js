const table = 'OutgoingAttempts'

export async function up(client) {
  await client.query(`
    CREATE TABLE "${table}" (
      "id" VARCHAR PRIMARY KEY,
      "outgoing_record_id" VARCHAR NOT NULL REFERENCES "OutgoingRecords"("id"),
      "status" VARCHAR NOT NULL,
      "data" JSONB,
      "attempt" INTEGER NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "deleted_at" TIMESTAMP
    );
    
    CREATE INDEX idx_outgoing_attempts_outgoing_record_id ON "${table}" (outgoing_record_id);
  `)
}

export async function down(client) {
  await client.query(`
    DROP TABLE IF EXISTS "${table}";
  `)
}
