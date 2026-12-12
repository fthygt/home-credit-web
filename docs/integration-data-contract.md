# Aktarım sözleşmesi

Form 0.2.0, sözleşme 0.1.0. A–Q değerlerini aynı adlı kaynak alanından doğrudan seçin. Görünen etiketleri, örnek değerleri veya satır numarasını kullanmayın. Tipler beklenen mantıksal BigQuery tipleridir. Fiziksel tipleri ilk sync sonrası kontrol edin.

| Sütun | Alan | Tip | Kural |
|---|---|---|---|
| A | application_id | STRING | UUID v4, tekil |
| B | submitted_at | TIMESTAMP | UTC ISO 8601 Z |
| C | form_schema_version | STRING | 0.2.0 |
| D | data_contract_version | STRING | 0.1.0 |
| E | source | STRING | web |
| F | is_demo | BOOL | TRUE |
| G | submission_status | STRING | stored |
| H | idempotency_key | STRING | UUID v4, tekil |
| I | name_contract_type | STRING | cash veya goods |
| J | amt_credit | INT64 | 1–1000000 |
| K | amt_goods_price | INT64 | goods için 1–1000000, cash için NULL |
| L | name_income_type | STRING | salary, independent veya pension |
| M | amt_income_total | NUMERIC | 1–10000000, adım 0.01 |
| N | cnt_fam_members | INT64 | 1–20 |
| O | cnt_children | INT64 | 0–19 |
| P | flag_own_car | BOOL | NULL olabilir |
| Q | flag_own_realty | BOOL | NULL olabilir |
| R | validated_at | TIMESTAMP | boş bırak |
| S | validation_status | STRING | sabit backend_only |

R için ayrı doğrulama zamanı tutulmuyor. Gönderim veya Zap zamanı yazılmaz. S yalnızca Apps Script denetimlerine güvenilen aktarım yolunu belirtir. Zap bu sabiti yazar, satırın gerçekten backend kaynaklı olduğunu kanıtlamaz. Başka yazıcı veya manuel düzenleme varsa aktarımı durdurun. Eksik değerleri sıfır veya FALSE ile doldurmayın. Para birimi ve ML eşlemesi tanımlanmadı.

Değişiklikte önce kabulü, Zap'i ve sync'i durdurun. Özel yedek alın. Şema, sözleşme, Apps Script başlıkları, bağımlılıklar ve bu tabloyu karşılaştırın. Eski sıra ve sürümü koruyun. Kırıcı değişiklikte ayrı sürümlü hedef için onay alın. Aralığı, Zap alanlarını, connector şemasını ve SQL'i birlikte güncelleyin. İzole test ve tek kayıt mutabakatından önce yeniden açmayın. Hata halinde eski eşlemeye dönün, eski satırları taşımayın.
