# Yayın düzeni

Yerelde py tests/check.py yeni bir _site dizini hazırlar. py tests/package.py yalnız yerel Google paketini üretir. PR testleri demo yapılandırmasını ve izole HTTP sunucularını kullanır. Google yazma testi otomatik çalışmaz.

main gönderimi demo yayını üretir. Actions → Deploy Pages → Run workflow üzerinden main seçilerek mod değişir. live ve maintenance için kayıt kabulü kapalı olmalı ve verilen /exec adresinin SHA-256 özeti tests/release.py içindeki doğrulanmış adres özetiyle uyuşmalıdır. URL değişirse yeni adresi bağımsız doğrulayıp özeti PR ile değiştirin. Girdiler gizli değildir.

build işi yalnız okuma yetkisiyle testleri çalıştırır. Başarılı build sonrası deploy yalnız pages:write ve id-token:write kullanır. PR dağıtım yapmaz. smoke işi HTTPS üzerinden HTML, şema ve uygulama betiklerini o commit ile karşılaştırır. Yayın sonrası hata eski sürüme otomatik dönmez. [Geri dönüş](rollback-guide.md) adımlarını izleyin.

Yayın paketi 11 izinli dosyadır. Varsayılan demo ve bakım paketinde Google adresi yoktur. live paketinde tarayıcının erişmesi için yalnız herkese açık /exec adresi bulunur. Backend, özel tablo kimliği, Google kurulum paketi, ekran görüntüleri ve test araçları dışarıda kalır.

[Pages sınırları](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) kapsamında site en fazla 1 GB, dağıtım süresi 10 dakika ve aylık bant genişliği yumuşak sınırı 100 GB. Özel Actions iş akışlarında Pages'in saatte 10 derleme yumuşak sınırı uygulanmaz. [Standart public Actions çalıştırıcıları](https://docs.github.com/en/billing/concepts/product-billing/github-actions) ücretsizdir. Büyük veya ücretli çalıştırıcı kullanmayın.
