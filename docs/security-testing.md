# Savunma kontrolleri

Alan, tip, sınır, koşul, sürüm, UUID, istemci metadata ve gövde doğrulamaları tests/backend.cjs içinde yerel nesnelerle denenir. Şema dışı yönetim ve okuma alanları reddedilir. Sunucunun genel veri okuma rotası bulunmadığı kaynak üzerinden kontrol edilir. Google'a kötü amaçlı örnek gönderilmez.

HTML benzeri metin tarayıcıda metin düğümü olarak kalır. Taşıma testleri yalnız iki yerel sunucuda hata ve tekrar davranışını ölçer. Google'a kimlik bilgisi gönderilmez. CORS yetkilendirme sağlamaz. Anonim çağrılar kapalıyken bile kota tüketebilir. Güvenilir IP tabanlı sınır yoktur.

İş akışında izinler iş bazındadır. Actions tam SHA ile, doğrudan Python bağımlılıkları sürümle sabitlenir. Bootstrap Grid 5.3.3 yerel dosyasının LF özeti başlangıç kopyasıyla karşılaştırılır. Git izleme listesi, gizli bilgi örüntüleri ve 11 dosyalık izin listesi denetlenir. Bu kontroller bağımlılıkların tüm bilinen açıklarını veya tüm Git geçmişini kapsayan bir denetim değildir.
