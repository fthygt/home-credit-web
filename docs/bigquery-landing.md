# BigQuery EU kontrolü

Güncel aktarımda [typed-landing.sql](typed-landing.sql) kullanın. Sheets T alanı BigQuery'de transport_v_1 adını aldı. Bu sorgu geçerli 19 alanı okuma sırasında üretir. Aşağıdaki ilk deney için hazırlanmış landing.sql, milisaniyeli UTC kaynağını kullanmaz.

Mevcut home_credit, Kaggle kaynakları içindir. Hedef olarak kullanmayın. Erişilebilir dataset listesinden Fivetran bağlantısının varlığı anlaşılamaz. Destinations altında proje, EU veri konumu, işlem bölgesi, servis kimliği, mevcut şema, bağlantılar ve yazma kapsamını ayrı ayrı doğrulayın.

[BigQuery kurulum rehberi](https://fivetran.com/docs/destinations/bigquery/setup-guide) BigQuery User rolünü tarif eder. Proje genelinde rol atamayın. Kimlik, gerekli işler, sadece ayrı landing alanına yazma, otomatik şema ve tablo oluşturma etkileri ile maliyet sınırını kullanıcıya sunun. EU uyuşmazlığında veya yetki hatasında durun. Mevcut hedefi yeniden yapılandırmayın.

## Sorgulama

1. Onaylı sync sonrasında Explorer'da gerçek dataset ve tabloyu bulun. [SQL şablonundaki](landing.sql) üç yer tutucuyu özel kopyada değiştirin. EU konumunda sorgu başına taranan bayt sınırı koyun ve tahmini maliyeti kontrol edin. Üç SELECT'i ayrı çalıştırın.
2. İlk sonuçta isimleri ve fiziksel tipleri [sözleşmeyle](integration-data-contract.md) karşılaştırın. Yalnız tanınmış connector metadata alanlarını hariç tutun. Eksik, fazladan veya farklı tipte sütunda durun. Örneğin FLOAT64 gelir için hassasiyet incelemesi gerekir.
3. İkinci sorguda özel parametre destekleyen istemciyle expected_id alanını STRING olarak bağlayın. İlk boş hedef testinde toplam, benzersiz kimlik, benzersiz anahtar ve eşleşme birer adet, hata sıfır olmalı. Sonuçları paylaşmadan Preview'da 17 değeri kaynakla hücre bazında karşılaştırın. Zamanı UTC olarak karşılaştırın.
4. Son sorgu ilerideki dbt staging için örnektir. Birebir aynı iş satırlarını teke indirir. Aynı kimlik veya anahtara ait çelişen sürümlerin tamamını dışarıda bırakır. Eksilen kimlikleri incelemeden devam etmeyin. Bu sorgu kaynak satırlarını değiştirmez. Gerçek tablo adı ve tipler doğrulanmadan dbt source tanımlamayın.
