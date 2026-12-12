# Form şemasını değiştirme

Sunucu için [geçiş planını](schema-migration.md) izleyin. JSON değişikliğinden sonra py tests/package.py ile paketi yenileyin. Serbest metin alanları gizlilik incelemesi tamamlanana kadar backend tarafından reddedilir. Kullanımdan çıkarılan koşul bağımlılıklarını da kaldırın.

Codex'e örneğin “Örnek finansal profil bölümüne isteğe bağlı bir aralık alanı ekle, örnek değerini 5 yap, sürümü güncelle ve testleri çalıştır” diyebilirsiniz. Değişiklik için config/form-schema.json yeterlidir. Alanlara bağlı testleri ve veri sözleşmesini ayrıca kontrol edin.

1. sections dizisinde bir bölüm seçin veya title ve fields içeren bölüm ekleyin. Önizleme otomatik oluşur.
2. fields dizisine aşağıdaki gibi benzersiz, küçük İngilizce harfle başlayan bir id ile nesne ekleyin. Sonraki karakterlerde rakam ve alt çizgi kullanılabilir.

```json
{
  "id": "example_level",
  "label": "Örnek düzey",
  "type": "range",
  "min": 0,
  "max": 10,
  "step": 1,
  "default": 2,
  "sample": 5,
  "required": false
}
```

3. Sıralamak için nesneyi dizide taşıyın. Geçici kapatma için enabled değerini false yapın. Kalıcı kaldırmada nesneyi, bağlı koşulları ve eşleştirmeleri silin. Her bölümde en az bir etkin alan tutun.
4. required değerini true yapınca geçerli bir sample veya default belirtin. description açıklamayı, placeholder boş alan ipucunu verir. sample yalnızca otomatik doldurmada kullanılır.
5. text, number, integer, decimal, range, select, radio, checkbox ve boolean desteklenir. Zorunlu checkbox işaretlenmelidir. boolean için işaretsiz durum false yanıtıdır. Sayılarda min, max, step geçerlidir.
6. select ve radio için options nesnesinde kodu ve görünen metni değiştirin. Örneğin `{"cash":"Nakit","goods":"Ürün finansmanı"}`. sample, default ve koşullardaki kodları eşleştirin.
7. Önceden tanımlı alana bağlı görünürlük için `"visible_when":{"field":"name_contract_type","equals":"goods"}` ekleyin. Aynı nesneyi required_when olarak kullanırken required false olmalıdır. Eşitlik tip duyarlıdır. Gizlenen alanın değeri silinir. JavaScript ifadeleri kullanılmaz.
8. form_schema_version değerini kökte ve metadata_example içinde birlikte yükseltin. Sözleşme değişirse data_contract_version için aynı işlemi uygulayın. Sürüm kuralı mimari belgesindedir.
9. feature_mappings henüz boştur. Model hazır olduğunda field_id, feature_name, transformation_version ve veri tipini sözleşmeyle eşleştirerek ekleyin. Bu liste bugün yalnızca metadata taşır. Tahmin yapılmaz.
10. Yeni dil için locales listesini genişletin ve metinleri dil kaynaklarına ayırın. Alan kimlikleri ve seçenek kodlarını koruyun. Şu an tek arayüz dili Türkçedir.

README'deki kontrolleri çalıştırın. Mevcut örneğe bağlı tarayıcı senaryolarını yeni akışla uyumlu güncelleyin.
