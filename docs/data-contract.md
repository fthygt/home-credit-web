# Taslak veri sözleşmesi

## Geçici demo

Form 0.2.0, sözleşme 0.1.0 kullanır. Tarayıcıda answers nesnesi ile metadata birleştirilir. DEMO- önekli rastgele 12 onaltılık karakter ve cihaz zamanı yalnızca ekran içindir. Takip veya sunucu kaydı yoktur. Gelecekteki yetkili sunucu kimliği ve zamanı aşağıdaki kurallara göre bağımsız üretilir.

name_contract_type için cash ve goods, name_income_type için salary, independent ve pension yalnızca test kodlarıdır. Kaggle kategorileriyle eşleşmeleri doğrulanmadı. amt_credit, amt_goods_price ve yıllık amt_income_total kurgusal demo birimindedir. cnt_children ve cnt_fam_members tam sayı, flag_own_car ve flag_own_realty mantıksal değerdir. Ürün fiyatı yalnızca goods seçiminde gönderim nesnesine girer. Demo sınırları finansal kuralları temsil etmez.

## Sunucu sözleşmesi

Kaydedilmiş sentetik yanıt için submission_status değeri stored olur. Tarayıcı her farklı istek için idempotency_key olarak UUID v4 üretir. İsimsiz, aynı anahtarlı tekrar ancak normalleştirilmiş alan değerleri ve sürümler eşleşirse önceki sonucu alır. Eksik isteğe bağlı alan boş hücredir. Gizli alan hiç gönderilmez. [Taşıma sözleşmesi](submission-api.md) geçerlidir.

config/form-schema.json içindeki metadata_example yalnızca şema örneğidir. null değerler kayıtta kabul edilmez. Sunucu aşağıdaki değerleri üretir veya yetkili yapılandırmadan doğrular.

| Alan | Tip ve anlam |
| --- | --- |
| application_id | Benzersiz UUID metni |
| submitted_at | UTC ISO 8601 zaman damgası |
| form_schema_version | Gönderilen formun desteklenen sürümü |
| data_contract_version | Yetkili sözleşme sürümü |
| source | İzinli kaynak kodu, başlangıçta web |
| is_demo | Boolean, yalnızca true |

Nihai alanlar ve ML özellikleri belirlenmedi. feature_mappings dizisi ileride alan kimliğini özellik adı, tip, birim, eksik değer politikası ve dönüşüm sürümüyle eşleştirecek. Eğitim ve tahminde aynı dönüşümler örnek girdilerle karşılaştırılacak.

Kaggle tutarlarının para birimi ve canlı bureau geçmişi varsayılmaz. Eksik veri uydurulmaz. Gerekli özellik sağlanamıyorsa tahmin durur. Model hazır olana kadar sonuçlar yalnızca açıkça etiketlenmiş demo olabilir.

Her değişiklikte Sheets sütunlarını, Fivetran tiplerini, BigQuery şemasını, dbt testlerini ve model girişlerini karşılaştırın. Uyumsuz değişikliklerde geçiş planı ve uçtan uca sentetik test tamamlanmadan yeni sürümü açmayın.
