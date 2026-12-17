# Doğrulama kaydı

[GitHub Actions üzerinde tamamlanan test](https://github.com/bulentARSLAN21/nobet-carki/actions/runs/50164441178). Simülasyon ve tarayıcı testlerinde yalnızca temsili adlar kullanıldı.

## Dağılım sonuçları

```text
NÖBET ÇARKI · KURA MOTORU TESTİ

Normal kura · 50000 tam dağılım (bireysel ve otomatik dönüşümlü)
Dengeli kura · 10000 tam dağılım (aynı ekip ve her defasında bir önceki atama)
Toplam atama · 420000

Satırlar test hemşirelerini, sütunlar varsayılan oda çiftlerini gösterir.
              G1     G2     G3     G4     G5     G6     G7
H1          7293   7126   7206   7120   7141   7084   7030
H2          7228   7105   6991   7042   7178   7222   7234
H3          7100   7187   7170   7079   7116   7203   7145
H4          7153   7244   7117   7191   7210   7035   7050
H5          6987   7244   7138   7230   7167   7092   7142
H6          7188   7031   7159   7215   7107   7133   7167
H7          7051   7063   7219   7123   7081   7231   7232

Normal kurada her hücre için teorik oran %14.2857
49 hücrede gözlenen oran aralığı %13.9740 – %14.5860
Mükerrer kişi, mükerrer grup, eksik veya fazladan yatak · 0
Dengeli seride art arda aynı çift · 0
İşaretçi, tur kilidi, kayıt dönüşümü, rol ve sayı kısıtları, geçersiz yataklar,
tarih aralıkları, istatistik, zorunlu tekrar ve rastgele sayı sınır testleri geçti.
Benzetim bir örnekleme kontrolüdür. Her çalıştırmada farklı sonuçlar beklenir.
```

Her normal kura satırında toplam 50.000 atama bulunur. Her normal kura sütununun toplamı da 50.000’dir. G1 ile G7 arasındaki gruplar sırasıyla 101/111, 102/112, 103/113, 104 A/B, 105 A/B, 106/109 ve 107/108’dir. Dengeli testte bir önceki dağılımda her hemşirenin farklı bir grubu olduğundan tekrarsız atama her zaman mümkündü. Tekrarın zorunlu olduğu kısıtlı durum ayrıca sınandı.

## Ebe katılımı

Her kura altı hemşire ve bir ebeyle yapıldı. Ebe, tabloda H1 satırıdır. Sorumlu hemşire ile yardımcı personelin reddedildiği ayrıca sınandı. Tarayıcı testinde ebe seçildi ve sonuç tablosunda kendi rolüyle kaydedildi.

## Chrome ile uçtan uca kontroller

- ebenin kuraya katılması, sorumlu hemşire ve yardımcı personelin engellenmesi
- boyutlar, uygulama simgeleri, ekip, arama, görevler, seçme ve yatak değişimi
- çift tıklama, gerçek dönüş, sayfa yenileme, aynı plan, tekrarlı kişi engeli
- mobil bireysel kura, son kişi, onay, manuel takas, paylaşım bağlantısı, pano, yazdırma ve PNG
- otomatik kura sırasında yenileme ve 7 turun sırayla tamamlanması
- otomatik ve dengeli kura, geçmiş, CSV, istatistikler, personel yönetimi, çevrimdışı yeniden yükleme

Testler masaüstü Chrome’da farklı ekran boyutlarını taklit eder. Paylaşımda oluşturulan hedef bağlantı ve metin kontrol edilir. Herhangi bir alıcıya mesaj gönderilmez. Yazdırma çağrısı ve basılı sayfa stili denetlenir. Gerçek bir yazıcıya çıktı gönderilmez. Gerçek telefon işletim sisteminde kurulum ve sesin fiziksel olarak duyulması ayrıca denenmemiştir.

Son testleri görmek için [kura dalının test geçmişini](https://github.com/bulentARSLAN21/nobet-carki/actions?query=branch%3Anobet-carki) açabilirsiniz.
