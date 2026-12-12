# Görev Paketi 5 | 0.4.0 kalite sonuçları

[146 senaryoluk JSON envanteri](test-results.json) senaryo sonuçlarını ve hata kaydını içerir. Sayılar test komutu veya tekil HTTP isteği sayısı değildir. Çapraz ortam sonuçları ayrı sayılır. Bu kayıt 79ecf19 üzerinden yapılan kontrollü yayın ile feature dalındaki düzeltme regresyonunu kapsar. Sonraki yayın kanıtı PR'ın Actions geçmişindedir.

| Ortam | PASS | FAIL | BLOCKED | NOT TESTED | NOT APPLICABLE |
| --- | ---: | ---: | ---: | ---: | ---: |
| İzole | 44 | 0 | 0 | 0 | 0 |
| Taklit servis | 60 | 0 | 0 | 0 | 0 |
| Gerçek hizmet ve özel dışa aktarım | 35 | 0 | 1 | 0 | 2 |
| Fiziksel | 0 | 0 | 0 | 4 | 0 |
| Toplam | 139 | 0 | 1 | 4 | 2 |

## Gerçek veri akışı

[Canlı yayın](https://github.com/fthygt/home-credit-web/actions/runs/48976411524) sonrasında oturumsuz Edge, 390×840. Bir sentetik başvuru ve üç eşzamanlı başvuru dört UUID üretti. İki eşzamanlı tekrar ilk kimliği döndürdü. Aynı anahtarla değişmiş içerik reddedildi. Yedi POST isteği 302 ve 200 zincirinden geçti. Kayıt kabulü kapatıldı. [Demo dönüşü](https://github.com/fthygt/home-credit-web/actions/runs/49012567048) başarılı.

Özel Excel kopyalarında 6 → 10 satır. İlk altı satır değişmedi. Dört yeni satırın kimlikleri, zamanları, anahtarları ve alanları yerel yanıtlarla eşleşti. İki boolean, sayısal değerler ve nakit koşulundaki boş hücre türleri kontrol edildi. Son sahip kontrolü private=true tabs=5 raw=10 enabled=false. Ayrı bir boş istek CLOSED döndürdü. Açılış öncesinde kayıt sayısı Excel dosyasından doğrulandı. Kullanıcının açılış mesajında yalnız çalıştırma bildirimi vardı.

## Performans

Edge 159, Windows, ağ ve işlemci yavaşlatması olmadan, ayrı tarayıcı bağlamında genişlik başına bir örnek. Süreler milisaniyedir. Ana sayfa için Navigation Timing, şema için Resource Timing, demo için düğmeden makbuza geçen süre kullanıldı.

| Görünüm | Ana sayfa | Şema | Demo |
| --- | ---: | ---: | ---: |
| 390×844 | 337 | 68 | 689 |
| 1280×800 | 693 | 94 | 513 |

Yayın dönüşü ölçümlerinde 22 statik GET gözlendi. Bu sayı üç sayfanın toplamıdır. İlk Google onayı 3102 ms, üç eşzamanlı başvuru grubu 4179 ms sürdü. Bağımsız Sheets yazma süresi sunucu zamanlaması olmadığı için ölçülemedi. Test paketinin yerel boyutu 100979 bayt, en büyük dosya Bootstrap grid (51800 bayt). Bu ölçümler kapasite garantisi değildir.

## D01 | P3

axe 4.14.1 önizlemede h1 → h3 atlaması buldu. Eski canlı sürümde de görüldü. Bölüm başlıkları h2 yapıldı, görsel boyut korundu. Üç motorun dokuzar düzeni geçti. Chromium'da 390 ve 1280 pikselde ana sayfa, hatalı ilk adım, profil, önizleme ve sonuç ekranı taramalarında düzeltme sonrası ihlal yoktu. Tam WCAG denetimi yapılmadı. Açık P0 veya P1 gözlenmedi.

Fiziksel cihaz, yazılım klavyesi ve kamera testleri yapılmadı. [Telefon kontrolü](mobile-testing.md) · [Güvenlik kapsamı](security-testing.md) · [Sınırlamalar](known-limitations.md) · [Sunum kontrolü](presentation-checklist.md)
