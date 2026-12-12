# Google Sheets sözleşmesi

Özel dosyanın adı Home Credit – Application Pipeline. Saat dilimi UTC. Beş sekmenin ilk satırı sabitlenir. Başlıklar Setup.gs içinde üretilir.

| Sekme | İçerik |
| --- | --- |
| raw_applications | application_id, submitted_at, form_schema_version, data_contract_version, source, is_demo, submission_status, idempotency_key ve etkin alanlar |
| validated_applications | Aynı başlıklar, ardından validated_at ve validation_status. Henüz satır yazılmaz. |
| submission_logs | event_id, application_id, event_at, event_type, status, error_code |
| data_dictionary | column_name, data_type, description, required, source, schema_version, ml_feature_mapping, notes |
| schema_versions | form_schema_version, data_contract_version, effective_at, status, change_description |

0.2.0 alan sırası name_contract_type, amt_credit, amt_goods_price, name_income_type, amt_income_total, cnt_fam_members, cnt_children, flag_own_car, flag_own_realty. Veri tipleri JSON'dan gelir. Koşullu zorunluluk notes içinde yer alır. Tutarlar demo birimidir. Sayılar ve mantıksal değerler yerel hücre tipinde, UTC zamanları ISO 8601 metni olarak yazılır.

Ham tablo yalnız ekleme içindir. Kayıtları elle sıralamayın, sütunları taşımayın ve silmeyin. Operasyon günlüğü başarılı eklemeleri tutar. Reddedilen istekleri tek tek yazarak kotayı tüketmeyin. İleride Zapier yalnız doğrulanmış çıktı üretir ve Fivetran bu çıktı için değerlendirilir. Henüz bağlantı yoktur.
