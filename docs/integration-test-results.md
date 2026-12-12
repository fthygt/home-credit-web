# Paket 6 doğrulama kaydı

## Gerçek sistem ve özel kopya

- PASS — Başlangıç main 4a515e7, Pages DEMO ve Apps Script CLOSED. Web ve backend 0.4.0. Form 0.2.0, sözleşme 0.1.0.
- PASS — BigQuery metadata kontrolünde home_credit EU. Veri sorgusu, IAM veya kaynak değişikliği yapılmadı.
- PASS — Önceki özel dışa aktarımda 10 ham satır, 17 sütun, benzersiz kimlik ve anahtarlar, UTC ve alan tipleri doğrulandı. Önceki altı satır ve dört test yanıtı eşleşti. Hedefte 19 başlık ve sıfır veri satırı vardı. Bu dosyada named range bulunmadı.
- BLOCKED — Güncel canlı sayım ve izin listesi için sahip erişimi gerekiyor. Son sahip kontrolünde tablo özel ve kabul kapalıydı. Bu pakette yeni başvuru, geçmiş yükleme veya paylaşım değişikliği yapılmadı.
- BLOCKED — Zapier ve Fivetran hesapları, planlar, mevcut bağlantılar ve hedef yetkileri doğrulanamadı. [Okuyucu engeli](fivetran-setup.md) nedeniyle kaynak paylaşılmadı.
- NOT TESTED — Gerçek tetikleme, yeniden deneme, sync, SQL, hedef satır sayısı, tipler, kimlik eşleşmesi ve altı aşama gecikmesi. Aktarım olmadığı için süre veya BigQuery satır sayısı sıfır kabul edilemez.

## İzole kontroller

- PASS — python tests/integration.py ile üç grup. A–S başlıkları ve SQL alanları, geçersiz metadata ve değerler, eksik, geçmiş, mükerrer, fazla, yanlış sıralı veya değişmiş hedef satırı denetlendi. Bu test yalnızca yerel karşılaştırıcıyı sınar.
- PASS — python tests/package.py ardından node tests/backend.cjs ile Apps Script taklitleri. İki sekmenin başlıkları eşlemeyle aynı. İkinci okuyucu gizlilik denetiminden geçmedi.
- CI özel kopyaları okumaz ve yeni entegrasyon testleri servis çağırmaz. Yetki, kota, trial, bağlantı kesintisi ve EU uyuşmazlığı için [yönetim rehberindeki](live-ingestion-architecture.md) durdurma adımları tasarlandı. Sağlayıcılarda hata üretilmedi.
