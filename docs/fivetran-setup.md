# Google Sheets bağlantısı

Güncel kurulumda yalnız ayrı Home Credit – Integration Export dosyası okunur. validated_applications_export aralığı A:T olmalıdır. A:S ilk test düzeniydi. T sütunu hedefte transport_v_1 olur. Mevcut bağlantıyı yeniden oluşturmayın.

[Google Sheets](https://fivetran.com/docs/connectors/files/google-sheets) tek adlandırılmış aralığı okuyabilir. [Google Drive](https://fivetran.com/docs/connectors/files/google-drive) dosya ve klasör aktarımına yöneliktir. Bu iş için Sheets tercih edildi.

## Erişim engeli

Security.gs içindeki checkPrivate_ yalnızca tek owner kabul eder. [Kurulumdaki](https://fivetran.com/docs/connectors/files/google-sheets/google-sheets-setup-guide) servis hesabına Viewer verilmesi dosyanın bütün sekmelerini açar ve backend kontrolünü bozar. Named range erişim sınırı sağlamaz. Mevcut dosyaya okuyucu eklemeyin. Kullanıcı OAuth seçeneği de hesabın erişebildiği diğer tabloları kapsayabilir. Kapsam yalnız bu dosyayla sınırlanamıyorsa kullanmayın.

Öneri: ayrıca onaylanırsa sadece 19 hedef sütununu içeren ayrı özel dışa aktarım dosyası ve denetlenmiş tek yönlü kopyalama tasarlayın. Yalnız bu dosyaya resmi servis hesabı için Viewer verin. Bu mimari değişiklik ek mutabakat gerektirir. Mevcut dosyanın güvenlik kontrolünü gevşetmeyin.

## Onay sonrası adımlar

1. Google Sheets → Data → Named ranges içinde mevcut tanımları kontrol edin. Aynı ad farklı aralığa bağlıysa durun. Seçilen özel kaynakta validated_applications_export adıyla validated_applications!A:S tanımlayın. İlk satır 19 benzersiz başlıktır. Son satırı sabitlemeyin. Kaydettikten sonra aralığın tüm sütunları içerdiğini tekrar açarak doğrulayın. Altına not eklemeyin.
2. Fivetran → Destinations ve Connections içindeki mevcut kaynakları kontrol edin. [EU hedefi](bigquery-landing.md), erişim ve [plan](cost-and-quota.md) doğrulanmadan Save & Test kullanmayın. Gerekirse yalnız onaydan sonra Add connection → Google Sheets seçin. Özel dosya adresi, aralık adı ve ayrı hedef şemayı girin. Adresleri depoya yazmayın.
3. İlk sync aralıktaki tüm veri satırlarını okuyabilir. Boş hedefte tip çıkarımı başarısız olursa sahte satır eklemeyin. Onaylı tek kaydı bekleyin. Sonraki taramalarda değişen ve yeni satırları denetleyin. Silinen satırlar hedefte de silinebilir. Re-sync tüm aralığı tekrar okuyabilir. Önce kapsam, maliyet ve özel yedeği inceleyin.
4. Connection → Status ve Logs ekranında son başarılı sync, zaman, satır ve hata bilgilerini kontrol edin. Gecikmede planlanan sonraki çalışmayı kontrol edin. Authentication veya aralık hatasında Pause seçin, yetkiyi genişletmeden bağlantıyı ve adı kontrol edin. Zorla resync yapmayın.
5. ISO 8601 UTC kullanın. Karışık değerler sayıları metne genişletebilir. Silinen kolon hedefte NULL kalabilir. Tamamen boş validated_at ve isteğe bağlı sütunlarda tip veya kolon eksikliğini kontrol edin. _fivetran_synced sistem alanını kaynakta kullanmayın. Şema sapmasında aktarımı durdurun.
