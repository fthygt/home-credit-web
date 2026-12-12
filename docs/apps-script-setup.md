# Özel Apps Script kurulumu

Mevcut proje kuruludur. Güncelleme için yalnız google-setup/Update.html ve [sürüm rehberini](release-management.md) kullanın. Aşağıdaki ilk kurulum adımlarını tekrarlamayın.

1. Doğru Google hesabında Drive'da Home Credit – Application Pipeline adını arayın. Varsa durun ve dosyanın sahibini, sekmelerini ve projeyle ilişkisini doğrulayın. drive.file izniyle uygulamanın görmediği dosyalar olabilir.
2. Proje kökünde py tests/package.py çalıştırın. google-setup/Kurulum.html dosyasını açın. Yalnız yeni bağımsız bir projede ayarları appsscript.json içine ve tek kod paketini Code.gs içine kopyalayın. Manifest Sheets v4 ve Drive v3 gelişmiş hizmetlerini tanımlar. Varsayılan yeni Apps Script projesini kullanın. Mevcut GCP projelerine bağlamayın.
3. setupPipeline işlevini bir kez çalıştırın. [drive.file](https://developers.google.com/workspace/sheets/api/scopes) iznini inceleyin. Dosya kimliği yalnız Script Properties içinde kalır. Bağlantı kurulum günlüğündedir. Paylaşımı Kısıtlı olarak kontrol edin. creating işareti kalan bir hatada yeniden oluşturmayın. Önce Drive'da sonucu kontrol edin.
4. verifyPipeline ve testPrivateWrite çalıştırın. İkinci işlev tek sentetik satır ekler. Özel test için dağıtım gerekmez. Bu yöntem [clasp](https://github.com/google/clasp) oturumu veya hesap geneli Apps Script API erişimi gerektirmez.
5. [Web uygulaması](https://developers.google.com/apps-script/guides/web) için Dağıt → Yeni dağıtım → Web uygulaması seçin. Sahip olarak çalıştırın. İlk testte yalnız kendiniz erişin. /dev editör testidir. Sürümlü /exec dağıtım kimliği, sürümü, şema ve Git commit değerlerini özel operasyon kaydına alın. Kaynak değişince paketi yeniden üretip yeni sürümü dağıtın.
6. Herkese açık erişim için ayrı açık onay gerekir. Hesap anonim erişime izin vermiyorsa durun. İzin varsa önce kapalı durumda /exec üzerinden anonim CLOSED yanıtını test edin. Google paylaşımını genişletmeyin. Test planını izleyin.

## Kısa test penceresi

Yalnız güvenlik incelemesi ve açık onay sonrasında [sunum rehberindeki](presentation-mode.md) süre, kayıt sayısı ve bir defalık onay ayarlarını uygulayın. Hemen kapatmak için disableSubmissions çalıştırın veya submission_enabled değerini false yapın. verifyPipeline ile kontrol edin. Gerekirse dağıtımı arşivleyin.

assets/js/site.js içindeki submission yapılandırması demo ve boş endpoint ile gelir. Önce tarayıcıda geçici test yapılandırmasıyla doğrulayın. Kalıcı live değişikliği ayrı inceleme, onay ve demo testlerinin izole yapılandırılmasını gerektirir. Bağlantı gizli anahtar değildir. Test sonunda demo ayarlarını koruyun.
