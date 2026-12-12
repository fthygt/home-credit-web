# Sürüm kaydı

config/release.json web_version ve backend_version değerlerini, config/form-schema.json diğer iki sürümü taşır. İlk yayın çifti 0.4.0 / 0.4.0, form 0.2.0, sözleşme 0.1.0. ML model sürümü henüz yoktur. Bu bilgi ancak gerçek model yayımlandığında eklenir.

Yayımlanan assets/js/site.js başında release nesnesi seçili modu, ortamı ve Git SHA değerini içerir. Google'ın kendi dağıtım numarası farklıdır. Deploy → Manage deployments altında seçilen numarayı özel yayın kaydına tarih, Git SHA ve dört sürümle birlikte yazın. Kimlikleri depoya koymayın.

1. Uyumlu sürüm çiftini belirleyin. Şema değişirse [geçiş kurallarını](schema-migration.md) uygulayın.
2. py tests/package.py ile Code.gs üretin. Mevcut projenin güncellemesi için google-setup/Update.html kullanın. Yeni kurulum sayfasını çalıştırmayın.
3. Yazma kapalıyken mevcut dağıtımı yeni Google sürümüne taşıyın. CREDITLAB_EXEC süreç değişkeni tanımlı ortamda py tests/release.py closed komutu boş istekle CLOSED yanıtını ve dört sürümü kontrol eder.
4. PR ile güncelleyin. Demo Google kesintisinde bağımsız çalışır. Canlı yayın hazırlığında sürüm doğrulaması zorunludur. Eski istemci yeni sunucuya kayıt gönderemez. Her backend değişikliğinde yeniden kapalı kontrolü yapın.
