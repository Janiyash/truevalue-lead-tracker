-- Enforce case-insensitive uniqueness for non-null lead emails.
-- Safety: checked for existing normalized duplicates before applying (none found).
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_email_normalized_unique"
ON "Lead" (LOWER("email"))
WHERE "email" IS NOT NULL;