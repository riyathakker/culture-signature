-- No real invoice has gone out yet except bill 47, so start the numbers again.
UPDATE "Order" SET "invoiceNo" = NULL, "invoicedAt" = NULL WHERE "invoiceNo" <> 47;

-- Orders delivered before bill 47 count back from 46 by order date. Later ones go on from 48.
WITH delivered AS (
  SELECT "id", "createdAt", COALESCE("deliveredAt", "createdAt") AS "deliveredOn"
  FROM "Order"
  WHERE "status" = 'DELIVERED' AND "isDeleted" = false AND "invoiceNo" IS NULL
), numbered AS (
  SELECT "id", "createdAt" AS "day", 47 - ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, "id" DESC) AS "number"
  FROM delivered WHERE "deliveredOn" < '2026-12-31 06:30:00'
  UNION ALL
  SELECT "id", "deliveredOn", 47 + ROW_NUMBER() OVER (ORDER BY "deliveredOn", "id")
  FROM delivered WHERE "deliveredOn" >= '2026-12-31 06:30:00'
)
UPDATE "Order" SET "invoiceNo" = numbered."number"::int, "invoicedAt" = numbered."day"
FROM numbered WHERE "Order"."id" = numbered."id" AND numbered."number" > 0;
