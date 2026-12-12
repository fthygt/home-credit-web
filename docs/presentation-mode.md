# Kontrollü sunum

GitHub Pages ve Apps Script bağımsızdır. Önce [yönetim rehberindeki](operations-guide.md) kapalı kontrolünü ve live yayınını tamamlayın. Arayüzde Canlı sunum etiketini kontrol edin. Tarayıcıda saklanan eski bir sayfa Google kabulünü yönetemez.

1. Mevcut Apps Script projesinde Editor → returnToDemo → Run ile önceki izinleri temizleyin.
2. Kullanıcı süre ve toplam yeni kayıt sayısını onayladıktan sonra Project Settings → Script Properties → Edit script properties bölümüne girin. Mevcut sheet_id ve diğer satırları koruyun.
3. presentation_minutes için 1 ile 60 arasında tam dakika, presentation_max için 1 ile 150 arasında tam kayıt sayısı yazın. approved_once değerini yes yapın. Save script properties ile kaydedin. Otomatik seçilmiş sunum değeri yoktur.
4. Editor → enableApprovedWindow → Run seçin. Bu işlem bir defalık onayı tüketir. verifyPipeline çalıştırın. Başlangıç satır sayısını not edin. Durum denetimi pencerenin açık olduğunu gösterir. Limit dolduğunda pencere zamanı bitmese bile yeni satır eklenemez.
5. Bittiğinde disableSubmissions ve verifyPipeline çalıştırın. Beklenen satır artışını kontrol edin. Demo yayınlayın.

Sunucu her yeni yazmadan önce kilit altında başlangıç satır sayısı ile onaylı toplamın oluşturduğu tavanı kontrol eder. Mevcut kayıtların silinmemesi gerekir. Aynı anahtarla tekrarlar yeni satır oluşturmaz. UTC dakikada 15 ve günde 150 geçerli deneme koruması ayrıca çalışır. Bu nedenle girilen üst sınıra her zaman ulaşılamayabilir.

Anonim URL'yi bilen başkaları da pencere sırasında kota tüketebilir. Kalabalıkta küçük gruplarla ilerleyin. Hata durumunda önce aynı tarayıcı sekmesinde aynı yanıtlarla tekrar deneyin. Sayfa yenilenirse anahtar kaybolur. Belirsizlikte tabloyu kontrol edin.
