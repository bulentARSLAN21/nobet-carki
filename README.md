# Nöbet Çarkı

**Reanimasyon 3 – Yoğun Bakım** için günlük görev dağılımı. Aynı cihazda 7 hemşire ve 14 yatakla çalışır. Hesap, sunucu ya da çalışma zamanı paketi gerektirmez.

## GitHub Pages ile açma

1. Bu depoda **Settings → Pages** bölümünü açın.
2. **Build and deployment** altında **Deploy from a branch** seçin.
3. Dal olarak **nobet-carki**, klasör olarak **/(root)** seçip **Save** ile kaydedin. Yayın tamamlanınca Pages bölümünde gösterilen bağlantıyı açın.
4. İlk açılışta internet bağlantısı kullanın. Ekranın altında “Çevrimdışı kullanıma hazır” yazısını bekleyin. Telefonda **Yükle** seçeneğini izleyin. Ev ekranından açtığınız uygulamaya listeyi bir kez aktarın.

Bu uygulama **nobet-carki** dalındadır. Aynı depoyu kullanıyorsanız dosyaları tekrar yüklemeniz gerekmez. Yeni bir depoda ZIP kullanıyorsanız arşivi açıp içindeki dosyaları deponun köküne koyun. Alt klasör oluşmuşsa içeriğini kullanın. Özel personel dökümlerini, vardiya çizelgelerini, sonuç görsellerini ve CSV dosyalarını depoya eklemeyin.

[Yayın kaynağı için GitHub kılavuzu](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Nöbet çizelgesi

**Personel → Nöbet çizelgesi** bölümünde ayı seçin. **Bu ay için CSV şablonu indir** ile cihazdaki adlar ve görevler önceden doldurulmuş bir tablo alabilirsiniz. Bu özel dosyayı herkese açık depoya koymayın.

1. UTF-8 CSV için ilk iki sütun **Ad Soyad** ve **Görev** olmalı. Sonraki sütunlar ayın ilk gününden son gününe kadar tam tarihleri içerir. Gün.ay.yıl veya yıl-ay-gün biçimini kullanın. Ayraç olarak noktalı virgül, virgül ya da sekme kabul edilir.
2. Günlere 24, 8 veya 16 yazın. Boş hücre, X, izin, rapor, tire ve sıfır çalışma yok anlamına gelir. Dosyayı **Çizelge yükle → Dosya seç → Listeyi ekle** ile açın. Önizlemeyi kontrol edip **Takvimi etkinleştir** seçeneğine dokunun. Kayıtlı kişilerin kimlikleri ve geçmişleri korunur. Yeni adlar otomatik eklenir. Aynı ay tekrar yüklenirse o ayın önceki çizelgesi ve devir düzeltmeleri değişir.
3. Takvimdeki tarihleri gezmek yalnızca önizlemeyi değiştirir. Kura günü Türkiye saatine göre belirlenir. Sabah 7 tam nöbetçi varsa ek gündüzcü kuraya girmez. 6 tam nöbetçi ve bir gündüzcü varsa yedinci sıraya 8 saatlik kişi gelir. Tek bir 16 saatlik kişi varsa 16.00’da o kişinin devralacağı gösterilir. Aksi halde cuma günü 24 saat görevli sorumlu devralır. İstisnai başka bir günde aynı devir gerekiyorsa o gün için sorumlunun 24 saatlik hücresine **24D** girin. Sorumlu ve yardımcı kişiler çark çevirmez. Gündüzcünün oda grubu akşam ikinci kez kuraya sokulmaz.
4. Eksik veya belirsiz ekipte ekrandaki uyarıyı kontrol edip **Ekibi düzenle** ile tamamlayın. **Devralanı düzenle** belirli günler için devir bilgisini düzeltir. Devir kaydı açıklanan kişiyle saklanır ve oda takasına göre aynı kişiyi izler. Kura istatistiklerinde çarkı çeken ekip sayılır.
5. Yeni günün ekibi uygulama açıldığında veya açık ekran yeniden etkinleştiğinde hazırlanır. Aynı gün elle yapılan seçim yenilemede kalır. Tarihin üstüne dokunup **Bugünün ekibini seç** ile çizelgeye dönülebilir. Devam eden kura bitene veya iptal edilene kadar korunur. Bir sonraki aya ait liste yoksa eski ekip kullanılmaz.

Kişisel takvim bağlantısı olanlar kayıtlı personel listesiyle aynı tarayıcıda açarak da önizlemeye geçebilir. Bu bağlantıdaki vardiya bilgisi isim içermez ve yalnızca eşleşen bir kadroyla açılır. Bağlantıyı da özel tutun. İsimlere dayalı eşleştirme erişim denetimi sağlamaz. Kod adresin # bölümünden okunur ve adres çubuğundan kaldırılır. Eşleştirme başarısız olursa aylık CSV dosyasını içe aktarın.

## Vardiya başlangıcı

1. **Personel → Toplu ekle** üzerinden UTF-8 TXT veya CSV seçin ya da her satıra bir ad soyad yapıştırın. İsterseniz noktalı virgülden sonra görev yazın. Kabul edilen görevler Hemşire, Sorumlu hemşire, Yardımcı personel ve Ebe. Hemşireler ve ebeler aynı koşullarda katılır. Sorumlu hemşire ve yardımcı personel seçilemez. Görev verilmezse varsayılan Hemşire olur. Birimin iki sabit görevi için ek olarak adın normalleştirilmiş özeti kontrol edilir. Listede görevleri gözden geçirin.
2. Otomatik seçilen ekibi kontrol edin. Çizelge yoksa **Nöbetçi seç** ile hemşire veya ebe olarak görev yapan toplam 7 kişiyi işaretleyin. Tekrarları önlemek için harf boyutu, Türkçe karakter ve noktalama farkları göz ardı edilir. Adaşlar için ayırt edici kısa bir ek kullanın.
3. **Oda grupları** bölümündeki kalemle gerekirse yatakları değiştirin. Bir yatak seçmek karşılıklı takas yapar. Her zaman yedi ikili grup kalır.
4. Bireysel kurada sıradaki kişi adını seçip **Çarkı Çevir** düğmesine basar. Son grup kalan kişiye verilir. Otomatik kurada tek dokunuş yeterlidir. **Tüm sonuçları göster** yalnızca bekleme süresini kısaltır.
5. Sorumlu hemşire gerekirse **Dağılımı düzenle** ile grupları takas eder ve **Onayla** ile sonucu işaretler. Düzenleme önceki onayı kaldırır. Hasta yükü ve birim gereksinimleri sorumlu hemşirenin değerlendirmesindedir.
6. **Yeni kura başlat** onaydan sonra bugünün ekibini çizelgeden yeniden alır. Çizelge yoksa seçimi temizler. Tamamlanan kuralar geçmişte kalır. Tamamlanmamış kurayı iptal ederseniz kısmi atamalar silinir.

## Kayıt ve gizlilik

- Uygulama dosyaları yereldir. Personel adları, kayıt anındaki görevler, oda çiftleri, aylık çizelgeler, ayarlar ve sonuçlar tarayıcının localStorage alanında tutulur. Hastaya ait kayıt alanı yoktur. Ad alanlarına hasta bilgisi girmeyin.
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
- Node.js 22 veya üstü ile `node tests/schedule.test.cjs` ve `node tests/engine.test.cjs` çalıştırın. 50.000 normal ve 10.000 dengeli kura, sayı sınırları, son kişi, yasak roller, eşleme ve tarih kontrolleri yapılır.
- Tarayıcı testleri için Chrome ve Node.js gerekir. `npm install --no-save --ignore-scripts playwright-core@1.56.1` ardından `node tests/browser.test.cjs` çalıştırın. Chrome yolu gerektiğinde `CHROME_PATH` ile ayarlanabilir. Testler geçici tarayıcı profili ve temsili adlar kullanır.
- Sürüm değiştirirken `sw.js` içindeki önbellek sürümünü güncelleyin. Tüm varlıklar göreli yollardan yüklenir.
