# Güvenli geri dönüş

1. Editor → disableSubmissions → Run ve verifyPipeline ile yazmayı kapatın. Satır sayısını ve gizlilik durumunu kaydedin. Gerekirse Manage deployments üzerinden ilgili dağıtımı arşivleyin.
2. Yalnız mod yanlışsa main üzerinden demo yayını yapın. Kod hatasında GitHub'da son sorunlu birleştirilmiş PR'ın Revert düğmesiyle yeni geri alma PR'ı açın. Commit geçmişini değiştirmeyin. Sadece gerekli dosyaları geri alın. Testler yeşil olunca birleştirin. Yeni SHA ile smoke sonucunu doğrulayın.
3. Sunucu hatasında mevcut Apps Script projesinde [Deploy → Manage deployments → Edit](https://developers.google.com/apps-script/concepts/deployments) üzerinden önceki uyumlu sürümü seçin. Eski sürüm seçilemiyorsa yedek Code.gs içeriğini inceleyerek yeni sürüm olarak aynı dağıtıma uygulayın. Yeni tablo oluşturmayın. Script Properties ve özel kayıtları koruyun.
4. Dört sürüm, başlıklar ve satır sayıları uyuşmadan kabulü açmayın. Eski sürüm denetimi desteklemiyorsa demo modunda kalın. Yarım kalmış işlemleri anahtar üzerinden inceleyin. Veri geri yükleme veya satır silme yapmayın.

tests/modes.py geçici kopyada bakım arayüzünden önceki demo betiğine döner ve formun tekrar çalıştığını denetler. Gerçek Google dağıtımı ve production geçmişi bu provada değişmez.
