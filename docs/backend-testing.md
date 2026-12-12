# Backend test planı

## Google'a bağlanmayan kontroller

README ortamında py tests/package.py ve node tests/backend.cjs çalıştırın. Node 20+ gerekir. Google servislerinin yerine bellek içi taklit kullanılır. py tests/check.py sonrası py tests/transport.py iki geçici HTTP sunucusuyla tarayıcı aktarımını sınar. Bu testler Google paylaşımı veya gerçek CORS sonucu kanıtlamaz.

## Özel tablo ve sınırlı gerçek test

tests/google.py CI dışında çalışır. CREDITLAB_EXEC ortam değişkeni yalnız süreçte /exec adresini taşır. py tests/google.py closed boş gövde nesnesiyle kapalı cevabı denetler. py tests/google.py approved-write yalnız açık onay ve süreli pencere içindir. Yayımlanan siteyi 390 pikselde açar ve yalnız o tarayıcıda istemci ayarını değiştirir. Google yanıtına müdahale etmez. Toplam üç yeni satır beklenir. Tekrar çalıştırmak yeni anahtarlar üretir. Belirsiz sonuçta önce tabloyu inceleyin.

1. verifyPipeline çıktısındaki başlangıç satır sayısını kaydedin. private=true, enabled=false olmalı. testPrivateWrite aynı anahtarı iki kez dener. Ham kayıt ve log birer artmalı, validated satır sayısı değişmemeli. Tablo ekranında UTC, tip ve başlıkları doğrulayın.
2. [Kurulum](apps-script-setup.md) adımlarını izleyin. Onaysız anonim dağıtım açmayın. Kapalı POST isteğinde CLOSED ve sıfır artış beklenir. Google giriş sayfası, CORS engeli veya okunamayan yanıt başarı sayılmaz.
3. Onaylı kısa pencerede gerçek Pages kaynağında uç noktayı yalnız test tarayıcısında yapılandırın. Mobil genişlikte sentetik gönderim yapın. Ağ panelinde POST, olası OPTIONS, yönlendirme ve okunabilir JSON'u kontrol edin. Sunucu kimliğini ve UTC zamanını tabloda karşılaştırın.
4. İki farklı anahtarı ve ilk anahtarın aynısını aynı anda gönderin. İki yeni satır, iki benzersiz kimlik ve üç doğrulanmış yanıt beklenir. BUSY sonrası aynı anahtarla tekrar deneyin. Değiştirilmiş içerikle aynı anahtar CONFLICT vermeli ve sayı değişmemeli.
5. disableSubmissions ve verifyPipeline çalıştırın. Kapanışta bir POST daha deneyin. Yeni kayıt oluşmamalı. Deneme kimliklerini ve sayıları özel test notlarında saklayın. Kayıtları silmeyin veya dış servise aktarmayın.
6. Sorunda Apps Script Yürütmeler ekranındaki durum ve hata kodunu inceleyin. Tam istek, kimlik bilgisi veya kişisel veriyi günlüğe eklemeyin. Güvenilir tarayıcı yanıtı yoksa demo modunu koruyun. Ücretsiz alternatif olarak ayrı onayla Apps Script HTML Service ve google.script.run değerlendirilebilir.
