# Home Credit Default Risk | Web demosu

Bağımsız, ticari olmayan bu eğitim projesi örnek kredi başvurularının veri analizi sürecini gösterecek. Home Credit ile resmî bağlantısı yoktur. Gerçek kişisel veya finansal bilgi kullanmayın. Kredi hizmeti ve karar mekanizması yoktur.

## Görev Paketi 1

Üç statik HTML5 sayfası ve CSS3 ile sayfa geçişleri denenebilir. Başvuru kaydı kapalıdır. Vanilla JavaScript ve Bootstrap 5 ikinci aşamada eklenecek.

## Yerel önizleme

Windows'ta proje klasöründe PowerShell açın. Python 3 ile aşağıdaki komutları çalıştırın. İlk komut yeni bir `_site` klasörü gerektirir. Tekrar çalıştırmadan önce önceki çıktıyı başka bir ada taşıyın.

```powershell
py tests/check.py
py -m http.server 8000 --bind 127.0.0.1 --directory _site
```

[Önizlemeyi açın](http://127.0.0.1:8000/). Sunucuyu Ctrl+C ile durdurun.

## Yayın

Pages kaynağı GitHub Actions olarak ayarlanır. `main` dalına gönderim veya bu dalda elle çalıştırma, kontrollerden geçen beş dosyayı [demo adresine](https://fthygt.github.io/home-credit-web/) yayımlar. Yeni dosyalar için hem Git izin listesini hem yayın listesini gözden geçirin.

## Dizinler

- `index.html`, `application.html`, `success.html` sayfa akışını gösterir.
- `assets/` stil, betik, görsel ve simgeleri barındırır.
- `config/form-schema.json` boş form tanımını içerir.
- `backend/apps-script/` gelecekteki sunucu koduna ayrılmıştır.
- `tests/check.py` kontrolleri çalıştırır. `.github/workflows/deploy-pages.yml` yayını yönetir.
- `docs/` altında [mimari](docs/architecture.md), [veri sözleşmesi](docs/data-contract.md), [güvenlik](docs/security.md) ve [yol haritası](docs/roadmap.md) bulunur.

Apps Script, Sheets, Zapier, Fivetran, BigQuery, dbt, Cloud Run ve Looker Studio bağlantıları plan aşamasındadır.
