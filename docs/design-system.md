# CreditLab Demo tasarım sistemi

Üç HTML belgesindeki başlık ve marka metni ile assets/icons/logo.svg markayı belirler. Aynı SVG favicon olarak kullanılır. Kart üzerindeki metin assets/images/hero.svg içindedir. Görseller özgün vektör çizimleridir.

assets/css/site.css başındaki değişkenler ana lacivert #102C46, vurgu #087E83, arka plan #F4F7FA, yüzey #FFFFFF, metin #1E293B, ikincil renk #64748B, kenar #E2E8F0, başarı #15803D ve hata #DC2626 değerlerini taşır. Küçük metinlerde kontrast için daha koyu tonlar kullanılır.

Inter yoksa Segoe UI ve sistem yazı tipleri devreye girer. Bootstrap 5.3.3 grid yerel sunulur. 992 piksel altında menü daralır. 768 piksel altında adım kartları tek sütunda gösterilir. Klavye odağı dış çizgiyle, hatalar metinle belirtilir.

QR görseli qrcode 8.2 ile yerel oluşturuldu. Adres değişirse assets/images/qr.png ve tests/browser.py içindeki hedefi birlikte güncelleyin.
