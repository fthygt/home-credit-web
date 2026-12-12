# Şema geçişi

1. Başvuru kabulünü durdurun. Özel yedeği, satır sayılarını ve eski dağıtım sürümünü kaydedin. Eski tabloyu değiştirmeyin.
2. JSON ve metadata sürümlerini birlikte güncelleyin. Alan kimliği, sırası, türü veya anlamı değişirse sözleşme sürümünü de yükseltin. Aynı kimliği farklı anlamda kullanmayın. Sözlük, kurallar ve örnek verileri kontrol edin.
3. Yeni sütun düzenini ayrı, sahibi onaylı ve sürüm adı farklı bir test dosyasında deneyin. Yeni dosya için ayrı proje ve benzersiz TITLE gerekir. Otomatik geçiş veya eski dosyaya yeniden kurulum yapılmaz.
4. Yeni paketi kurun. Yeni schema_versions kaydında geçiş sebebini ve etkinlik zamanını belgeleyin. Önceki dosyayı geçmiş veriler için koruyun. Sütunlar tutmazsa yazma durur. Geçmiş ve yeni sürümleri daha sonra açık sütun eşlemesiyle birleştirin.
5. İstemci ve sunucu testlerini çalıştırın. Gelecekte Sheets, Zapier, Fivetran, BigQuery, dbt ve model sözleşmelerini birlikte kontrol edin. Geri dönüşte kabulü kapalı tutup eşleşen eski sürüm çiftine dönün.
