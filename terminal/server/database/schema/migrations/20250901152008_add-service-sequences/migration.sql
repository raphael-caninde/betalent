
ALTER TABLE "service_orders" ADD COLUMN "number" INTEGER;

CREATE SEQUENCE service_cold_seq START 1;
CREATE SEQUENCE service_hot_seq START 1;