-- GoogleSQL, read only. First data row is the single legacy record.
WITH source_rows AS (
  SELECT t.*,
    JSON_VALUE(TO_JSON_STRING(t), '$.transport_v1') AS wire,
    JSON_VALUE(TO_JSON_STRING(t), '$.validated_at') AS validation_time
  FROM `PROJECT_ID.DATASET_ID.TABLE_ID` AS t
), decoded AS (
  SELECT *,
    SAFE_CAST(SPLIT(wire, '|')[SAFE_OFFSET(1)] AS TIMESTAMP) AS instant,
    SAFE_CAST(SPLIT(wire, '|')[SAFE_OFFSET(2)] AS NUMERIC) AS income
  FROM source_rows
)
SELECT
  application_id,
  CASE
    WHEN wire IS NULL AND _row = 1 THEN CAST(submitted_at AS TIMESTAMP)
    WHEN REGEXP_CONTAINS(wire, r'^v1\|[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z\|[0-9]+(\.[0-9]{1,2})?$')
      AND instant IS NOT NULL THEN instant
    ELSE ERROR('Missing or invalid UTC transport')
  END AS submitted_at,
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
  CASE
    WHEN wire IS NULL AND _row = 1 THEN CAST(amt_income_total AS NUMERIC)
    WHEN income BETWEEN 1 AND 10000000 AND income = SAFE_CAST(amt_income_total AS NUMERIC)
      AND REGEXP_CONTAINS(wire, r'\|[0-9]+(\.[0-9]{1,2})?$') THEN income
    ELSE ERROR('Invalid or conflicting income')
  END AS amt_income_total,
  cnt_fam_members,
  cnt_children,
  flag_own_car,
  flag_own_realty,
  IF(validation_time IS NULL AND validation_status = 'backend_only',
    CAST(NULL AS TIMESTAMP), ERROR('Unexpected validation metadata')) AS validated_at,
  validation_status
FROM decoded
