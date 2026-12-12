# Güvenlik ve yayına kabul

Demo yanıtları bellektedir. sessionStorage yalnızca rastgele demo numarası ve zamanı taşır. Sonuç ekranı okurken anahtarı siler ve bir dakikadan eski bilgiyi kabul etmez. Ekran açılmazsa anahtar sekme oturumu boyunca kalabilir. Bu bilgi kanıt niteliği taşımaz. Tarayıcı doğrulaması sunucu doğrulamasının yerini tutmaz.

Varsayılan demo form yanıtlarını göndermez. Başvuru sayfasının connect-src izni aynı kaynak ve iki Google Apps Script alanıyla sınırlıdır. Şema ve kullanıcı metni DOM metin düğümleriyle gösterilir. Üçüncü taraf izleme betiği yoktur. Statik barındırma istekleri GitHub altyapısına gider.

URL ve CORS kimlik doğrulaması sağlamaz. doPost güvenilir istemci IP bilgisi vermez. IP başına bot engeli yoktur. 8 KiB istek sınırı, şema izin listesi, özel dosya kontrolü, onaylı süre ve kayıt tavanı ile proje genelinde UTC dakikada 15, günde 150 geçerli deneme sınırı vardır. Tekrarlar da deneme sayılır. Hatalı istekler bile çalıştırma ve özellik okuma kotası tüketebilir. Saldırıda dağıtımı arşivleyin. Kapatma yeni istekleri durdurur, başlamış yazma tamamlanabilir.

[Sheets API](https://developers.google.com/workspace/sheets/api/limits) okuma ve yazma için ayrı ayrı dakikada proje başına 300, kullanıcı ve proje başına 60 istek sınırı bildirir. Bir başvuru birden fazla API çağrısı kullanır. Paylaşılan hesap trafiği ve kilit beklemeleri kullanılabilir kapasiteyi düşürür.

Bu sınırlar uygulama tercihidir. [Google kotaları](https://developers.google.com/apps-script/guides/services/quotas) değişebilir. Kişisel hesapta günlük özellik okuma/yazma sınırı 50.000, eşzamanlı kullanıcı sınırı 30, çalıştırma süresi 6 dakikadır. Sheets ve Drive API kotalarını da kontrol edin. Gizli anahtar veya ücretli kaynak gerekmez. Serbest metin reddedilir ve hücreler formül yerine açık tiplerle yazılır. Sayıların gerçekten kurgusal olduğu teknik olarak kanıtlanamaz.

Depo ve yayın herkese açıktır. Yalnızca incelenmiş demo dosyalarını ekleyin. Her gönderim öncesi hazırlanan farkı ve yayın listesini kontrol edin. Anahtarları, günlükleri, başvuruları ve ortam dosyalarını depoya veya istemciye koymayın. Sunucu sırlarını erişimi sınırlı sunucu yapılandırmasında tutun. Sızıntıda anahtarı iptal edip yenileyin.

Yalnızca sentetik veri kullanın. Gerçek kimlik ve finans bilgisi istemeyin. Bildirimler açık onaylı kontrollü test adresleriyle sınırlı kalmalı. Adresleri analitik tablolardan ayrı tutun.

## Gönderim açılmadan önce

- Sunucuda yetkili sözleşmeye göre sürüm, boyut, tip, zorunluluk, aralık ve seçenekleri denetleyin. Bilinmeyen alanları reddedin. İstemcinin metadata değerlerine güvenmeyin.
- Tekrar gönderim anahtarı ve kilit ile eşzamanlı kayıtları sınayın. Kalıcı kayıt doğrulanmadan başarı göstermeyin.
- Sheets'e formül olarak yorumlanabilecek metinleri güvenli metin biçiminde yazın. XSS için metin çıktısı ve bağlama uygun kaçış kullanın. Her iki korumayı sentetik testlerle doğrulayın.
- Gerçek tarayıcıda CORS, Apps Script yönlendirmeleri, bağlantı kesintisi ve hata yanıtlarını sınayın. CORS'u kimlik doğrulama olarak kullanmayın.
- Ücretsiz kota ve kullanım koşullarını her servis için açılıştan önce kontrol edin. İstek hızı ve toplam tüketim sınırlarını sınayın. Kota yaklaşınca gönderimi durdurun. Otomatik ücretli geçiş açmayın.
- Bu testler tamamlanana kadar herkese açık kayıt endpoint'i açmayın.
