# Sentetik kayıt arabirimi

POST /exec gövdesi UTF-8 JSON, en çok 8192 bayt. Tarayıcı text/plain kullanır. Sunucu ayrıca application/json kabul eder. Özel başlık ve çerez yoktur. [Content Service yönlendirmesi](https://developers.google.com/apps-script/guides/content) takip edilir. Tarayıcı tarafından okunamayan sonuçta kayıt durumu belirsizdir.

- İstek yalnız web_version, backend_version, form_schema_version, data_contract_version, is_demo=true, idempotency_key (UUID v4) ve answers alanlarını taşır. Dört sürüm sunucunun sürümleriyle eşleşmelidir. Başarı ve hata yanıtlarında bu dört sürüm döner. Kayıt okuma veya yönetim işlemi sunulmaz.
- Başarı için ok=true, status=stored, is_demo=true, istekle aynı idempotency_key, geçerli application_id ve submitted_at gerekir. duplicate tekrar bilgisidir. Kimlik, zaman ve web kaynağını sunucu belirler.
- Hata ok=false ve error döndürür. CLOSED, LIMIT, BUSY, STORAGE ve VERIFY durumunda ayarları veya kaydı kontrol edin. CONFLICT aynı anahtarın farklı değerlerle kullanıldığını bildirir. SCHEMA ve VERSION dağıtım incelemesi gerektirir. PRIVACY paylaşımı kontrol ettirir. Diğer doğrulama hatalarında alanları düzeltin.
- 20 saniye sonra istemci beklemeyi bırakır. Aynı açık sayfada aynı içerikle tekrar deneyin. Anahtar bellekte saklanır. Sayfa yenilenirse anahtar kaybolur. Önce tabloyu kontrol edin. Tekrar anahtarı yetkilendirme sağlamaz.
