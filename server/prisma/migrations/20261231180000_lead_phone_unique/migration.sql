-- Enforce uniqueness for normalized lead phone numbers (ignores formatting and a leading +91 country code).
-- Safety: checked existing normalized duplicates before applying (none found).
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_phone_normalized_unique"
ON "Lead" (
  REGEXP_REPLACE(
    REGEXP_REPLACE("phone", '[^0-9]', '', 'g'),
    '^91(?=[6-9][0-9]{9}$)',
    ''
  )
)
WHERE "phone" IS NOT NULL;
