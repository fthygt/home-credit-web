# Hedef mimari

GitHub Pages statik istemciyi sunar. assets/js/form.js aynı kaynaktan JSON yükler, yapıyı kontrol eder, alanları üretir ve her adımda yanıtları doğrular. Önizleme sonrasında tüm alanlar tekrar denetlenir. submitDemo yalnızca demo modunu kabul eder. live seçimi hata verir. Gelecekte Apps Script güven sınırını oluşturacak ve sunucuda doğrulama yapacaktır.

1. Web → Apps Script → Google Sheets (Raw Applications)
2. Zapier → Google Sheets (Validated Applications) → Fivetran → BigQuery Standard
3. dbt Core / Cloud Basic → staging → intermediate → mart / ML features
4. Cloud Run (Python, scikit-learn, Artifact Registry) → BigQuery Prediction Results
5. Zapier ile izinli test bildirimi → Looker Studio raporu

## Dinamik form

İstemci JSON içindeki sections ve her bölümdeki fields dizilerinin sırasını izler. Sabit id ile label ve description ayrılır. type, required, min, max, step, default, options, visible_when, required_when ve enabled özellikleri alan davranışını belirler. Şemadan kod çalıştırılmaz. [Şema rehberi](form-schema-guide.md) örnek içerir.

Form ve sözleşme ayrı ayrı major.minor.patch biçiminde sürümlenir. Uyumsuz değişiklik major, geriye uyumlu ekleme minor, düzeltme patch artırır. Git geçmişindeki şema sürümleri korunur. Tahmin çıktısı ayrıca model ve ön işleme sürümlerini taşır. Model sayısı henüz kararlaştırılmadı.
