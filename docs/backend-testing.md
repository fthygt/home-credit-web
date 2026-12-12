# Backend test planı

## İzole kontroller

README ortamında py tests/package.py ve node tests/backend.cjs çalıştırın. Ardından py tests/check.py ile hazırlanan yerel paket üzerinde py tests/transport.py ve py tests/modes.py çalıştırın. Taklit servisler ve yerel HTTP sonuçları Google kayıt kanıtı değildir.

## Özel tablo ve onaylı gerçek test

1. Başlangıçta verifyPipeline ile private=true, enabled=false ve altı eski satırı kontrol edin. Mevcut projede setupPipeline veya testPrivateWrite çalıştırmayın. Home Credit – Application Pipeline dosyasını File → Download → Microsoft Excel ile quality-private/before.xlsx olarak yerelde tutun. openpyxl ve defusedxml kurulu ortamda py tests/sheet_audit.py çalıştırın.
2. CREDITLAB_EXEC yalnız işlem ortamında tanımlanır. py tests/release.py closed sürüm ve kapatma kontrolü yapar. py tests/google.py closed tarayıcı üzerinden yanıtı okur. Yazma testi CI dışında yalnız bir kez ve açık onayla çalışır.
3. [Sunum rehberi](presentation-mode.md) ile önce live yayınını, sonra onaylı pencereyi açın. py tests/google.py approved-write canlı ayarları değiştirmeden 390 pikselde oturumsuz tarayıcı kullanır. Bir form, üç eşzamanlı farklı anahtar, aynı anahtarla iki eşzamanlı tekrar ve bir değişmiş içerik kontrol edilir. Dört satır artışı beklenir. Mevcut expected.json yeniden başlatmayı engeller.
4. Başarılı veya başarısız çalışmanın hemen ardından disableSubmissions ve verifyPipeline çalıştırın. Kapalı yanıtı doğrulayın. Demo yayınını geri yükleyin. Sonuç netleşmeden tekrar göndermeyin. Dosyaları ve kayıtları koruyun.
5. Son özel kopyayı quality-private/after.xlsx olarak kaydedin. py tests/sheet_audit.py --after ile kimlik, UTC zaman, alan ve değer tiplerini karşılaştırın. Bu test altı satırlık başlangıç ve dört yeni satırlık tek seferlik senaryo içindir. Sonraki testlerde yeni başlangıç belirlemek gerekir.
6. Hata durumunda Apps Script Executions ekranındaki durumu inceleyin. Ham verileri, kimlikleri veya özel adresleri paylaşmayın.
