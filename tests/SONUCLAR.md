# Doğrulama kaydı

[GitHub Actions üzerinde tamamlanan test](https://github.com/bulentARSLAN21/nobet-carki/actions/runs/50163456529). Simülasyon ve tarayıcı testlerinde yalnızca temsili adlar kullanıldı.

## Dağılım sonuçları

```text
NÖBET ÇARKI · KURA MOTORU TESTİ

Normal kura · 50000 tam dağılım (bireysel ve otomatik dönüşümlü)
Dengeli kura · 10000 tam dağılım (aynı ekip ve her defasında bir önceki atama)
Toplam atama · 420000

Satırlar test hemşirelerini, sütunlar varsayılan oda çiftlerini gösterir.
              G1     G2     G3     G4     G5     G6     G7
H1          7148   7168   7135   7005   7050   7341   7153
H2          7072   7047   7054   7221   7290   7090   7226
H3          7049   7160   7171   7115   7150   7172   7183
H4          7052   7128   7131   7231   7272   7195   6991
H5          7350   7213   7051   7219   7054   7150   6963
H6          7079   7251   7104   7159   7180   7003   7224
H7          7250   7033   7354   7050   7004   7049   7260

Normal kurada her hücre için teorik oran %14.2857
49 hücrede gözlenen oran aralığı %13.9260 – %14.7080
Mükerrer kişi, mükerrer grup, eksik veya fazladan yatak · 0
Dengeli seride art arda aynı çift · 0
İşaretçi, tur kilidi, kayıt dönüşümü, rol ve sayı kısıtları, geçersiz yataklar,
tarih aralıkları, istatistik, zorunlu tekrar ve rastgele sayı sınır testleri geçti.
Benzetim bir örnekleme kontrolüdür. Her çalıştırmada farklı sonuçlar beklenir.
```

Her normal kura satırında toplam 50.000 atama bulunur. Her normal kura sütununun toplamı da 50.000’dir. G1 ile G7 arasındaki gruplar sırasıyla 101/111, 102/112, 103/113, 104 A/B, 105 A/B, 106/109 ve 107/108’dir. Dengeli testte bir önceki dağılımda her hemşirenin farklı bir grubu olduğundan tekrarsız atama her zaman mümkündü. Tekrarın zorunlu olduğu kısıtlı durum ayrıca sınandı.

## Ebe katılımı

Yukarıdaki ölçüm dağılım motorunun ilk sürümüne aittir. Sonraki rol düzenlemesiyle birlikte testler altı hemşire ve bir ebe kullanır. Sorumlu hemşire ile yardımcı personel için ret kontrolleri korunur. Tarayıcı testinde ebenin hem seçilebilmesi hem de tamamlanmış dağılımda yer alması denetlenir.

## Chrome ile uçtan uca kontroller

- boyutlar, uygulama simgeleri, ekip, arama, görevler, seçme ve yatak değişimi
- çift tıklama, gerçek dönüş, sayfa yenileme, aynı plan, tekrarlı kişi engeli
- mobil bireysel kura, son kişi, onay, manuel takas, paylaşım bağlantısı, pano, yazdırma ve PNG
- otomatik kura sırasında yenileme ve 7 turun sırayla tamamlanması
- otomatik ve dengeli kura, geçmiş, CSV, istatistikler, personel yönetimi, çevrimdışı yeniden yükleme

Testler masaüstü Chrome’da farklı ekran boyutlarını taklit eder. Paylaşımda oluşturulan hedef bağlantı ve metin kontrol edilir. Herhangi bir alıcıya mesaj gönderilmez. Yazdırma çağrısı ve basılı sayfa stili denetlenir. Gerçek bir yazıcıya çıktı gönderilmez. Gerçek telefon işletim sisteminde kurulum ve sesin fiziksel olarak duyulması ayrıca denenmemiştir.

Son testleri görmek için [kura dalının test geçmişini](https://github.com/bulentARSLAN21/nobet-carki/actions?query=branch%3Anobet-carki) açabilirsiniz.
