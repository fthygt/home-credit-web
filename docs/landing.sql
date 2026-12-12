-- GoogleSQL. Replace identifiers only after checking the actual EU destination.
SELECT column_name, data_type, is_nullable
FROM `PROJECT_ID.DATASET_ID.INFORMATION_SCHEMA.COLUMNS`
WHERE table_name = 'TABLE_ID'
ORDER BY ordinal_position;

-- Supply @expected_id (STRING) privately. For the first empty-target test expect 1/1/1/1 and zero errors.
SELECT COUNT(*) AS total_rows, COUNT(DISTINCT application_id) AS unique_ids,
  COUNT(DISTINCT idempotency_key) AS unique_keys,
  COUNTIF(application_id = @expected_id) AS matches,
  COUNTIF(NOT COALESCE(
    REGEXP_CONTAINS(application_id, r'(?i)^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$')
    AND REGEXP_CONTAINS(idempotency_key, r'(?i)^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$')
    AND SAFE_CAST(submitted_at AS TIMESTAMP) IS NOT NULL
    AND form_schema_version = '0.2.0' AND data_contract_version = '0.1.0'
    AND source = 'web' AND is_demo AND submission_status = 'stored'
    AND amt_credit BETWEEN 1 AND 1000000
    AND ((name_contract_type = 'cash' AND amt_goods_price IS NULL)
      OR (name_contract_type = 'goods' AND amt_goods_price BETWEEN 1 AND 1000000))
    AND name_income_type IN ('salary','independent','pension')
    AND amt_income_total BETWEEN 1 AND 10000000 AND ROUND(amt_income_total,2) = amt_income_total
    AND cnt_fam_members BETWEEN 1 AND 20 AND cnt_children BETWEEN 0 AND 19
    AND JSON_VALUE(TO_JSON_STRING(t), '$.validated_at') IS NULL
    AND validation_status = 'backend_only', FALSE)) AS errors
FROM `PROJECT_ID.DATASET_ID.TABLE_ID` AS t;

-- Only after type and quality checks. Ignore sync metadata, reject conflicting versions and reused keys.
WITH versions AS (
  SELECT DISTINCT
    application_id,
    CAST(submitted_at AS TIMESTAMP) AS submitted_at,
    form_schema_version,
    data_contract_version,
    source,
    is_demo,
    submission_status,
    idempotency_key,
    name_contract_type,
    amt_credit,
    amt_goods_price,
    name_income_type,
    CAST(amt_income_total AS NUMERIC) AS amt_income_total,
    cnt_fam_members,
    cnt_children,
    flag_own_car,
    flag_own_realty,
    CAST(JSON_VALUE(TO_JSON_STRING(t), '$.validated_at') AS TIMESTAMP) AS validated_at,
    validation_status
  FROM `PROJECT_ID.DATASET_ID.TABLE_ID` AS t
)
SELECT * FROM versions
WHERE application_id IS NOT NULL AND idempotency_key IS NOT NULL
QUALIFY COUNT(*) OVER (PARTITION BY application_id) = 1
    AND COUNT(*) OVER (PARTITION BY idempotency_key) = 1;
