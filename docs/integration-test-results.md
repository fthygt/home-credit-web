# Paket 6 doğrulama kaydı

## 13 Aralık 2026 — Ondalıklı tek kayıt regresyonu

Türkiye saatine göre 00.07.18,408. Tek web gönderimi 302 → 200 ile başarı ekranına ulaştı (3,682 saniye). Makbuz, kimlik ve tekrar anahtarı eşleşti. Özel kopyalarda 11 eski ham satır ve eski aktarım satırı değişmedi. BigQuery'de eski satırın iş değerleri kontrol özetiyle doğrulandı. Son sayılar 12 ham, 2 aktarım, 2 EU hedef. Ana dosya özel, kabul kapalı.

| Alan | Fiziksel hedef | Salt okunur mantıksal çıktı |
|---|---|---|
| submitted_at | FAIL — DATETIME, kesir yok | PASS — UTC TIMESTAMP, .408Z |
| amt_income_total | FAIL — INTEGER → FLOAT | PASS — NUMERIC, 180000.37 |
| validated_at | FAIL — sütun yok | PASS — TIMESTAMP türünde NULL |

Kaynak B UTC metni taşır. Zap önizlemesi milisaniyeyi korudu. İkinci dosyada B tarih hücresine dönüşmüş ve kesri kaybetmiş. Aynı UTC değerinin T içindeki kopyası birebir korunmuş. Zapier yazma işlemi ile Sheets otomatik ayrıştırmasının etkisi ayrı ayrı ölçülmedi. R iki veri satırında da boş. İlk boş sync sonrasında tabloda veri oluşmadı. İki dolu kayıt sonrasında da R fiziksel şemada yok. Hiçbir dolu doğrulama zamanı olmadığı için connector tip çıkarımı ile kolon seçimini kesin ayırmak mümkün değil.

Fivetran, Sheets transport_v1 alanını transport_v_1 olarak oluşturdu. [SQL](typed-landing.sql) gerçek tablo üzerinde dry run ile doğrulandı. Yeni satırın dört ilgili değeri parametre olarak verilerek aynı dönüşüm BigQuery'de tablo taramadan çalıştırıldı (0 bayt). Bu kontrol yönetilen tablonun tiplerini değiştirmez. Eski satırın kayıp 11 ms bilgisi geri kazanılmadı. Fiziksel uyum için [ayrı hedef önerisi](integration-data-contract.md) geçerlidir.

## 12 Aralık 2026 — Tek sentetik başvurunun gerçek aktarımı

- PASS — Ana dosyada 10 eski satır değişmedi. 11. satır, ayrı aktarım dosyasındaki tek satır ve EU BigQuery hedefindeki tek satır aynı iki anahtarı, dokuz form değerini ve sürümleri taşıyor. Zap History başarılı.
- FAIL — Birebir şema ve zaman hassasiyeti korunmadı. Sheets aktarımında UTC metni saat dilimsiz tarihe dönüştü ve 11 ms kayboldu. BigQuery'de submitted_at DATETIME, amt_income_total INTEGER, boş validated_at yok. Ondalıklı gelir denenmedi. [SQL](landing.sql) yalnızca okuma sırasında tipleri uyarlar.
- Türkiye saatiyle tıklama 23.33.53, sunucu zamanı 23.33.56,011, bildirilen Zap çalışması 23.36.28, Fivetran damgası 23.37.38. Yaklaşık 225 saniye. Tek tek yazma süreleri ölçülmedi. Tarayıcı yönlendirme sonrasında yanıt gövdesini okuyamadı. Tekrar gönderim yapılmadı.
- PASS — Son kontrol DEMO, CLOSED, özel ana dosya, 11 ham satır. Gerçek tekrar denemesi ve otomatik altı saatlik döngü test edilmedi.

## Ön hazırlık sırasında kaydedilen bulgular

- PASS — Başlangıç main 4a515e7, Pages DEMO ve Apps Script CLOSED. Web ve backend 0.4.0. Form 0.2.0, sözleşme 0.1.0.
- PASS — BigQuery metadata kontrolünde home_credit EU. Veri sorgusu, IAM veya kaynak değişikliği yapılmadı.
- PASS — Önceki özel dışa aktarımda 10 ham satır, 17 sütun, benzersiz kimlik ve anahtarlar, UTC ve alan tipleri doğrulandı. Önceki altı satır ve dört test yanıtı eşleşti. Hedefte 19 başlık ve sıfır veri satırı vardı. Bu dosyada named range bulunmadı.
- BLOCKED — Güncel canlı sayım ve izin listesi için sahip erişimi gerekiyor. Son sahip kontrolünde tablo özel ve kabul kapalıydı. Bu pakette yeni başvuru, geçmiş yükleme veya paylaşım değişikliği yapılmadı.
- BLOCKED — Zapier ve Fivetran hesapları, planlar, mevcut bağlantılar ve hedef yetkileri doğrulanamadı. [Okuyucu engeli](fivetran-setup.md) nedeniyle kaynak paylaşılmadı.
- NOT TESTED — Gerçek tetikleme, yeniden deneme, sync, SQL, hedef satır sayısı, tipler, kimlik eşleşmesi ve altı aşama gecikmesi. Aktarım olmadığı için süre veya BigQuery satır sayısı sıfır kabul edilemez.

## İzole kontroller

- PASS — python tests/integration.py ile üç grup. A–S başlıkları ve SQL alanları, geçersiz metadata ve değerler, eksik, geçmiş, mükerrer, fazla, yanlış sıralı veya değişmiş hedef satırı denetlendi. Bu test yalnızca yerel karşılaştırıcıyı sınar.
- PASS — python tests/package.py ardından node tests/backend.cjs ile Apps Script taklitleri. İki sekmenin başlıkları eşlemeyle aynı. İkinci okuyucu gizlilik denetiminden geçmedi.
- CI özel kopyaları okumaz ve yeni entegrasyon testleri servis çağırmaz. Yetki, kota, trial, bağlantı kesintisi ve EU uyuşmazlığı için [yönetim rehberindeki](live-ingestion-architecture.md) durdurma adımları tasarlandı. Sağlayıcılarda hata üretilmedi.
