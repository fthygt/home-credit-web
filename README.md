# CreditLab Demo

[Aktarım rehberi](docs/live-ingestion-architecture.md) · [Entegrasyon testleri](docs/integration-test-results.md) — Tek kayıtla aktarım doğrulandı. Şema farkları test raporunda.

[Test planı](docs/test-plan.md) · [Kalite sonuçları](docs/test-results.md) · [Sunum kontrol listesi](docs/presentation-checklist.md)

**[Kısa yönetim rehberi](docs/operations-guide.md)** · [Yayın](docs/deployment-guide.md) · [Sürümler](docs/release-management.md) · [Sunum](docs/presentation-mode.md) · [Geri dönüş](docs/rollback-guide.md)

[Web sitesini açın](https://fthygt.github.io/home-credit-web/) · [Sunum QR kodu](assets/images/qr.png)

Home Credit Default Risk veri analizi projesinin bağımsız, ticari olmayan eğitim uygulaması. Home Credit ile resmî bağlantısı yoktur. Yalnızca kurgusal değerler kullanın. Demo yanıtları kaydetmez. Kontrollü canlı sunum özel tabloya sentetik kayıt ekleyebilir. Kredi hizmeti veya tahmin sunulmaz.

## Kullanım

Başvuruyu başlatın, “Örnek verilerle doldur” seçeneğini kullanın ve üç adımı inceleyin. Önizlemede demo kullanımını onaylayın. Takip numarası yalnızca bu denemeye aittir ve sorgulanamaz.

## Yerel geliştirme

HTML5, CSS3, yerel [Bootstrap Grid 5.3.3](assets/css/bootstrap-license.txt) ve Vanilla JavaScript kullanılır. Windows PowerShell'de Python 3 ile aşağıdaki komutları çalıştırın. Önceki _site çıktısı varsa önce yeniden adlandırın. JSON yüklemek için HTTP gerekir.

```powershell
py tests/check.py
py -m http.server 8000 --bind 127.0.0.1 --directory _site
```

[Yerel site](http://127.0.0.1:8000/) için Ctrl+C sunucuyu durdurur. Tarayıcı testleri kendi geçici sunucusunu açar. Edge kurulu Windows ortamında çalıştırmak için

```powershell
py -m venv .venv
.venv\Scripts\python -m pip install playwright==1.66.0 Pillow==13.0.0 zxing-cpp==3.2.2
.venv\Scripts\python tests/browser.py
```

Canlı kontrol için son komuta `--live` ekleyin. Ekran görüntüleri screenshots altında yerel kalır.

## Yapı ve yayın

- index.html, application.html ve success.html sayfa akışını oluşturur. assets altında stil, görseller ve betikler yer alır.
- config/form-schema.json bölümleri yönetir. [Şema rehberi](docs/form-schema-guide.md) ve [tasarım sistemi](docs/design-system.md) değişiklikleri açıklar.
- tests/check.py yayın listesini, tests/browser.py etkileşimleri denetler. Yeni dosyalarda .gitignore ve yayın listesini birlikte gözden geçirin.
- .github/workflows/deploy-pages.yml PR üzerinde test yapar. main güncellenince veya main üzerinde elle çalıştırılınca testlerden sonra yalnızca _site GitHub Pages'e gider.
- backend/apps-script özel Sheets kaydı için Apps Script kaynaklarını içerir. Varsayılan demo Google'a veri göndermez. Pages yayını başvuru kabulünü açmaz. Diğer entegrasyonlar plan aşamasındadır.

## Özel Google kurulumu

`py tests/package.py` komutu google-setup/Kurulum.html üretir. Dosyayı yerel olarak açın. Önce [kurulum](docs/apps-script-setup.md) ve [test planını](docs/backend-testing.md) inceleyin. Kurulum çıktısı ve Google kimlikleri Git dışında kalır.

[Tablolar](docs/google-sheets-schema.md) · [Gönderim API'si](docs/submission-api.md) · [Şema geçişi](docs/schema-migration.md)

[Mimari](docs/architecture.md) · [Veri sözleşmesi](docs/data-contract.md) · [Güvenlik](docs/security.md) · [Yol haritası](docs/roadmap.md)
