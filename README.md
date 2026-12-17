# Nöbet Çarkı

**Reanimasyon 3 – Yoğun Bakım** için günlük görev dağılımı. Aynı cihazda 7 hemşire ve 14 yatakla çalışır. Hesap, sunucu ya da çalışma zamanı paketi gerektirmez.

## GitHub Pages ile açma

1. Bu depoda **Settings → Pages** bölümünü açın.
2. **Build and deployment** altında **Deploy from a branch** seçin.
3. Dal olarak **nobet-carki**, klasör olarak **/(root)** seçip **Save** ile kaydedin. Yayın tamamlanınca Pages bölümünde gösterilen bağlantıyı açın.
4. İlk açılışta internet bağlantısı kullanın. Ekranın altında “Çevrimdışı kullanıma hazır” yazısını bekleyin. Telefonda **Yükle** seçeneğini izleyin. Ev ekranından açtığınız uygulamaya listeyi bir kez aktarın.

Bu uygulama **nobet-carki** dalındadır. Aynı depoyu kullanıyorsanız dosyaları tekrar yüklemeniz gerekmez. Yeni bir depoda ZIP kullanıyorsanız arşivi açıp içindeki dosyaları deponun köküne koyun. Alt klasör oluşmuşsa içeriğini kullanın. Özel personel dökümlerini, vardiya çizelgelerini, sonuç görsellerini ve CSV dosyalarını depoya eklemeyin.

[Yayın kaynağı için GitHub kılavuzu](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Vardiya başlangıcı

1. **Personel → Toplu ekle** üzerinden UTF-8 TXT veya CSV seçin ya da her satıra bir ad soyad yapıştırın. İsterseniz noktalı virgülden sonra görev yazın. Kabul edilen görevler Hemşire, Sorumlu hemşire, Yardımcı personel ve Ebe. Hemşireler ve ebeler aynı koşullarda katılır. Sorumlu hemşire ve yardımcı personel seçilemez. Görev verilmezse varsayılan Hemşire olur. Birimin iki sabit görevi için ek olarak adın normalleştirilmiş özeti kontrol edilir. Listede görevleri gözden geçirin.
2. **Nöbetçi seç** ile hemşire veya ebe olarak görev yapan toplam 7 kişiyi işaretleyin. Tekrarları önlemek için harf boyutu, Türkçe karakter ve noktalama farkları göz ardı edilir. Adaşlar için ayırt edici kısa bir ek kullanın.
3. **Oda grupları** bölümündeki kalemle gerekirse yatakları değiştirin. Bir yatak seçmek karşılıklı takas yapar. Her zaman yedi ikili grup kalır.
4. Bireysel kurada sıradaki kişi adını seçip **Çarkı Çevir** düğmesine basar. Son grup kalan kişiye verilir. Otomatik kurada tek dokunuş yeterlidir. **Tüm sonuçları göster** yalnızca bekleme süresini kısaltır.
5. Sorumlu hemşire gerekirse **Dağılımı düzenle** ile grupları takas eder ve **Onayla** ile sonucu işaretler. Düzenleme önceki onayı kaldırır. Hasta yükü ve birim gereksinimleri sorumlu hemşirenin değerlendirmesindedir.
6. **Yeni kura başlat** onaydan sonra nöbetçi seçimini temizler. Tamamlanan kuralar geçmişte kalır. Tamamlanmamış kurayı iptal ederseniz kısmi atamalar silinir.

## Kayıt ve gizlilik

- Uygulama dosyaları yereldir. Personel adları, kayıt anındaki görevler, oda çiftleri, ayarlar ve sonuçlar tarayıcının localStorage alanında tutulur. Hastaya ait kayıt alanı yoktur. Ad alanlarına hasta bilgisi girmeyin.
- Hesap, parola, sunucuya eşitleme ve yetki denetimi yoktur. Cihaza erişebilen kişi kayıtları görebilir, düzenleyebilir ve onaylayabilir. Onay bir işaretlemedir. Tarayıcı profili, adres veya cihaz değişirse aynı kayıtlar gelmeyebilir. Başka uygulamalarla paylaşılan bir web kökenini yalnızca o kökendeki kodlara güveniyorsanız kullanın.
- Personeli silmek eski dağılımlardaki ismini silmez. Tarayıcı site verilerinin temizlenmesi kayıtları kaldırır. **Geçmiş → Geçmişi dışa aktar** ile tüm tamamlanmış kuraları CSV olarak saklayabilirsiniz. Bu rapor içe aktarma yedeği değildir.
- Görsel, CSV, pano ve yazdırma çıktılarını yetkili kişilerle sınırlayın. WhatsApp aktarımı ikinci düğmeye basıldığında seçilen metni harici uygulamaya açar. Otomatik gönderim yapılmaz. İnternet gerekir.
- Tarih ve süreler Türkiye saatine göre değerlendirilir. Gece yarısını geçen kura başladığı tarihe aittir. Aynı gündeki her tamamlanmış kura ayrı kayıttır. İstatistikler bugün dahil son 7, 30 ve 90 takvim günündeki tamamlanmış dağılımları sayar. Onaylanmayı bekleyen sonuçlar da dahildir.

## Çekiliş mantığı

Her normal kurada Web Crypto üzerinden alınan 32 bit sayılar, üstteki eksik aralık reddedildikten sonra kullanılır. Fisher–Yates yedi grup için 5.040 eşlemeden birini seçer. Her hemşire için her grubun olasılığı 1/7’dir. İlk dönüşten önce tüm plan kaydedilir. Seçim sırası yalnızca açıklama sırasını etkiler. Aynı tarayıcıda sayfayı yenilemek yeni bir şans vermez.

Dengeli kura her kişinin en son tamamlanmış görevindeki yatak çiftine bakar. Aynı çifti tekrar alan kişi sayısını en aza indiren bütün tam eşlemeler arasından eşit olasılıkla seçim yapar. Önceki çifti ters yazmak yeni grup oluşturmaz. Bu modda tek tek grupların olasılıkları farklı olabilir. Manuel değişiklikler istatistiklere ve sonraki denge kontrolüne yansır.

Olağan dönüş 4,2–5,5 saniye sürer. Cihazda hareket azaltma açıksa kısa gösterim kullanılır. Ses başlangıçta kapalıdır.

## Geliştirme ve kontrol

- Klasör içinde `python3 -m http.server 8080` çalıştırıp `http://localhost:8080` adresini açın. Doğrudan dosya açma PWA kurulumunu desteklemez.
- Node.js 22 veya üstü ile `node tests/engine.test.cjs` çalıştırın. 50.000 normal ve 10.000 dengeli kura, sayı sınırları, son kişi, yasak roller, eşleme ve tarih kontrolleri yapılır.
- Tarayıcı testleri için Chrome ve Node.js gerekir. `npm install --no-save --ignore-scripts playwright-core@1.56.1` ardından `node tests/browser.test.cjs` çalıştırın. Chrome yolu gerektiğinde `CHROME_PATH` ile ayarlanabilir. Testler geçici tarayıcı profili ve temsili adlar kullanır.
- Sürüm değiştirirken `sw.js` içindeki önbellek sürümünü güncelleyin. Tüm varlıklar göreli yollardan yüklenir.
