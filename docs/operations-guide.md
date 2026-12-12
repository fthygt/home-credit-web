# CreditLab | Kısa yönetim rehberi

[Siteyi aç](https://fthygt.github.io/home-credit-web/) · [QR indir](https://fthygt.github.io/home-credit-web/assets/images/qr.png) · [Yayın paneli](https://github.com/fthygt/home-credit-web/actions/workflows/deploy-pages.yml)

## Normal kullanım

Demo modunda Başvuruyu başlat → Örnek verilerle doldur → Devam et adımlarını izleyin. Onaydan sonra yerel bir demo numarası görünür. Google'a yanıt gönderilmez. Sunum QR dosyası assets/images/qr.png konumundadır.

## Mod değiştirme

1. **Önce yazmayı durdurun.** Mevcut Apps Script projesinde Editor listesinden disableSubmissions → Run, ardından verifyPipeline → Run seçin. private=true ve enabled=false görmelisiniz.
2. Yayın panelinde Run workflow → Branch main seçin. mode için demo, maintenance veya live seçin. Demo için adresi boş bırakın. Diğer iki modda yalnızca mevcut web uygulamasının herkese açık /exec adresini endpoint alanına yazın. Adres Deploy → Manage deployments → Web app altında bulunur. Tablo bağlantısını veya kimlik bilgisi girmeyin.
3. Run workflow düğmesine basın. build, deploy ve smoke yeşil olunca siteyi yenileyin. Bu işlem tek başına yazmayı açmaz.

## Sunum

Sadece onaylı sunumda live yayınından sonra [süre ve kayıt sınırlarını ayarlayın](presentation-mode.md). Önce returnToDemo, sonra onaylı ayarlarla enableApprovedWindow çalıştırın. verifyPipeline çıktısında enabled=true görmeden izleyicileri yönlendirmeyin. Yalnız kurgusal değerler kullanın. Özel Home Credit – Application Pipeline tablosunda raw_applications sekmesini kontrol edin. Başvuru kimliğini ve saatini karşılaştırın. Satırları düzenlemeyin.

**Acil durdurma** için hemen disableSubmissions → Run seçin. verifyPipeline ile enabled=false kontrol edin. Ardından demo yayınlayın. Sunum bitiminde süre dolmuş olsa bile bu adımları uygulayın.

## Bakım ve sorun giderme

Bakım için önce enterMaintenance → Run çalıştırın, sonra maintenance yayınlayın. Site açık kalır, form kapanır. Çıkışta returnToDemo → Run ve demo yayını yapın. Normal main yayınları demo arayüzüne döner. Sunum sırasında main güncellemesi yapmayın.

Kırmızı yayın sonucu veya beklenmeyen kayıt varsa önce yazmayı kapatın. [Geri dönüş rehberini](rollback-guide.md) izleyin. Alan güncellemesi için [şema rehberini](form-schema-guide.md) kullanın. Yeni tablo açmayın ve setupPipeline çalıştırmayın.
