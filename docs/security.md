# Güvenlik ve yayına kabul

Depo ve yayın herkese açıktır. Yalnızca incelenmiş demo dosyalarını ekleyin. Her gönderim öncesi hazırlanan farkı ve yayın listesini kontrol edin. Anahtarları, günlükleri, başvuruları ve ortam dosyalarını depoya veya istemciye koymayın. Sunucu sırlarını erişimi sınırlı sunucu yapılandırmasında tutun. Sızıntıda anahtarı iptal edip yenileyin.

Yalnızca sentetik veri kullanın. Gerçek kimlik ve finans bilgisi istemeyin. Bildirimler açık onaylı kontrollü test adresleriyle sınırlı kalmalı. Adresleri analitik tablolardan ayrı tutun.

## Gönderim açılmadan önce

- Sunucuda yetkili sözleşmeye göre sürüm, boyut, tip, zorunluluk, aralık ve seçenekleri denetleyin. Bilinmeyen alanları reddedin. İstemcinin metadata değerlerine güvenmeyin.
- Tekrar gönderim anahtarı ve kilit ile eşzamanlı kayıtları sınayın. Kalıcı kayıt doğrulanmadan başarı göstermeyin.
- Sheets'e formül olarak yorumlanabilecek metinleri güvenli metin biçiminde yazın. XSS için metin çıktısı ve bağlama uygun kaçış kullanın. Her iki korumayı sentetik testlerle doğrulayın.
- Gerçek tarayıcıda CORS, Apps Script yönlendirmeleri, bağlantı kesintisi ve hata yanıtlarını sınayın. CORS'u kimlik doğrulama olarak kullanmayın.
- Ücretsiz kota ve kullanım koşullarını her servis için açılıştan önce kontrol edin. İstek hızı ve toplam tüketim sınırlarını sınayın. Kota yaklaşınca gönderimi durdurun. Otomatik ücretli geçiş açmayın.
- Bu testler tamamlanana kadar herkese açık kayıt endpoint'i açmayın.
