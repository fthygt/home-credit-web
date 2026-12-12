# Canlı aktarım için kısa yönetim rehberi

Doğrulanan akışta Zapier ayrı Home Credit – Integration Export dosyasına yazar. Aşağıdaki sayılar ilk deneye aittir. Yeni testte başlangıcı yeniden sayın. Site DEMO, kabul kapalı kalmalı. Bu belgeler bağlantı oluşturmaz.

1. [Kota ve planları](cost-and-quota.md) ve mevcut bağlantıları denetleyin. Aynı iş için ikinci otomasyon oluşturmayın.
2. [Zapier](zapier-setup.md) ile özel dosyada raw_applications → validated_applications eşlemesini taslakta inceleyin. Apps Script tek ham veri yazıcısıdır. Zap satır taşır. Kaynakta elle düzenleme veya başka yazıcı güven varsayımını bozar.
3. [Fivetran](fivetran-setup.md) erişim sorununu çözmeden paylaşım yapmayın. [BigQuery](bigquery-landing.md) için ayrı EU hedefini ve izinleri onaylatın. [Alan eşlemesi ve sürüm değişikliği](integration-data-contract.md) ile başlıkları kontrol edin.
4. Tüm bağlantılar hazır ve tek kayıt için yeni onay varsa verifyPipeline ile özel dosya, kapalı kabul, 10 ham ve ayrıca sıfır hedef satırı doğrulayın. Eski kimlikleri sadece özel ortamda saklayın. Önce Zap'i geçici etkinleştirin. [Sunum rehberinde](presentation-mode.md) üst sınırı 1 olarak ayarlayın. Web'den tek sentetik başvuru gönderin. Yanıt kaybolsa bile tekrar göndermeyin.
5. Hemen disableSubmissions ve verifyPipeline çalıştırıp siteyi DEMO'ya döndürün. Hata halinde de bu sırayı uygulayın. Beklenti 11 ham, ilk 10 değişmemiş. Zap History'de yeni kimliği izleyin. Hedefe tek satır geldikten sonra Zap'i kapatın. Sync sonrasında connector'ı duraklatın. Boş başlangıç hedefinde 1 satır, 1 kimlik, aynı 17 değer ve doğru iki ek alan beklenir. Sapmada yeniden oynatmadan önce kayıtları uzlaştırın.
6. UTC olarak tarayıcı gönderimi, Apps Script başlangıcı, ham satırın ilk görülmesi, Zap tetikleme ve işlem bitişi, sync başlangıcı ve BigQuery'de ilk görülme anlarını özel kayda alın. Ardışık farkları hesaplayın. İlk görülme üst sınırdır. Kaydedilmeyen zamanları ölçülmedi olarak bırakın. submitted_at yazmanın bittiğini göstermez. Polling ve sync nedeniyle sunumda anlık sonuç garanti edilemez.

[Kanıt ve engeller](integration-test-results.md)
