# 0.4.0 kalite planı

Başlangıç referansı 79ecf19369fcc3846b0a62dd561093a4a38f852c. Web ve backend 0.4.0, form 0.2.0, sözleşme 0.1.0. Üretim şeması değiştirilmez. Her kaydın kanıtı [makine tarafından okunabilir envanterde](test-results.json) yer alır. Bir senaryo tek sonuçtur. Farklı boyutlarda aynı doğrulamayı ayrı işlev olarak saymayın.

1. README ortamında temiz _site için py tests/check.py ve py tests/package.py çalıştırın. Node ile tests/backend.cjs yalnız bellek içi sahte hizmetlere bağlanır.
2. py tests/browser.py, py tests/transport.py ve py tests/modes.py ile akışı, aktarımı ve geri dönüşü sınayın. py tests/quality.py chromium firefox webkit ek motorları gerektirir. Windows Chromium için kurulu Edge, Linux için Chrome kullanılır. axe.min.js yerelde .git/qa/axe_playwright_python altında varsa tarama yalnız Chromium'da yapılır.
3. CI zorunlu Chromium testlerini içerir. Gerçek Google yazması ve özel Excel kopyaları CI dışındadır. [Gerçek test adımları](backend-testing.md) ayrıca onay gerektirir.
4. Sonuçları [test raporuna](test-results.md) kaydedin. Hata durumunda yazmayı kapatın. P0 güvenlik/veri kaybı, P1 temel akış kesintisi, P2 alternatifli işlev kaybı ve P3 küçük kullanılabilirlik sorunudur.
5. Kapanışta kabulün kapalı, tablonun özel ve Pages modunun demo olduğunu doğrulayın. İzole test, tarayıcı emülasyonu ve fiziksel cihaz sonuçlarını ayrı değerlendirin.
