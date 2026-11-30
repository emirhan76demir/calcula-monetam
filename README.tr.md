# Calcula Monetam

**Farklı para birimlerini tek satırda topla, çıkar.** Çoğu döviz çevirici bir para birimini diğerine çevirir; Calcula Monetam ise onlarla hesap yapar. Dolar, euro, TL ve altını aynı satıra yaz, sonucu istediğin birimde gör.

Kurlar beş ücretsiz kaynağın ortancasından (medyan) gelir; her sonuçta makas, komisyon, sabit ücret ve vergi sonrası **eline geçecek** ya da **ödeyeceğin** net tutar da görünür.

```
10 usd - 5 eur
maaş = 2.400 eur
maaş * 12 kaç dolar
3 gr altın + 0,05 btc
```

**[Uygulamayı aç →](https://emirhan76demir.github.io/calcula-monetam/)** · [English](README.md) · [Amaç ve kullanım kılavuzu](KILAVUZ.md)

![Calcula Monetam](docs/screenshot.png)

## Kullanım

- `index.html` dosyasını çift tıklayarak açın. Kurulum, sunucu ya da internetten başka bir şey gerekmez.
- Başkasıyla paylaşmak için klasörü olduğu gibi kopyalayın veya zipleyin.
- Bir web sunucusunda yayınlandığında (ör. GitHub Pages, Netlify, Cloudflare Pages) tarayıcının "Uygulamayı yükle" seçeneğiyle masaüstüne ya da telefona kurulabilir ve çevrimdışı açılır.
- **Hesap sayfaları ve geçmiş:** Hesaplarınızı adlandırılmış sayfalara ayırın. Sildiğiniz ya da değiştirdiğiniz satırlar Geçmiş listesinden geri eklenebilir.
- **Telefon:** Alt çubuktan Hesaplar ve Kasam arasında geçiş yapılır; yazarken sonuç klavyenin üstünde görünür.

## Yazım

| Yazdığınız | Anlamı |
|---|---|
| `10 usd`, `$10`, `10 dolar`, `10 доллар`, `10美元` | Kod, simge ya da 10 dildeki adlar |
| `+ - * / ( )` | Dört işlem ve parantez |
| `250 eur + %18`, `250 eur - 10%` | Yüzde ekleme / çıkarma |
| `1500 tl kaç dolar`, `100 eur in usd`, `→ gbp` | Satır sonunda hedef para birimi |
| `3 gr altın`, `1 ons gümüş` | Gram ya da ons altın ve gümüş |
| `3 çeyrek + 1 yarım altın`, `10 gr 22 ayar` | Ziynet altınları ve ayarlı altın |
| `10.000 tl net kaç dolar` | Ters hesap: net tutar için gereken ya da alınabilecek döviz |
| `maaş = 2.400 eur` | Değişken (**+ Değişken** düğmesiyle); sonraki satırlarda `maaş * 12` |
| `otel: 120 eur` | Etiketli satır |
| `# Tatil bütçesi` | Not ya da başlık satırı (**+ Not** düğmesiyle) |
| `10k usd` | 10.000 |
| `150 kuruş`, `50 cent`, `20 pence` | Alt birimler (birimin yüzde biri) |

Sayılar seçili dilin biçimine göre okunur: Türkçede `2.400` iki bin dört yüz, `2,5` iki buçuktur.

Birimleri yazmak zorunda değilsiniz:

- **Hızlı butonlar:** Editörün üstündeki düğmeler birimi imlecin olduğu yere ekler. En çok kullandıklarınız öne geçer; diğer tüm birimler **Diğer…** listesindedir.
- **Otomatik tamamlama:** Birkaç harf yazınca (`do`, `eu`, `al`) öneriler açılır. Ok tuşlarıyla seçip Enter veya Tab ile ekleyin. Tanımladığınız değişkenler de önerilir.
- **Yazım denetimi:** Tanınmayan bir sözcükten (`dolr`) sonra devam edilemez; açılan listeden doğrusunu seçersiniz. Uygulama hiçbir sözcüğü kendiliğinden değiştirmez. Türkçe ekler (`dolarım`, `20liram`, `50 euroyu dolara`) anlaşılır.

## Kasam

**Kasam** sekmesinde elindeki parayı birim birim tutarsın: başta **Ekle**, alışveriş yaptıkça **Harca**. Toplam değer, kalan miktarlar ve tarihli hareket geçmişi görünür. Seyahatte cebindeki parayı takip etmek için tasarlandı.

## Kendi kurların

Bankanızın ya da döviz bürosunun kurunu sol paneldeki **Kendi kurların** bölümüne girin (ör. `1 USD = 49,80 TRY`). Hesaplar bu kurla yapılır. Sağ paneldeki **Kendi kurunu gir** düğmesi, o an baktığınız kur çiftini tek tıkla bu tabloya ekler. Kaynaklar bölümünde **Senin kurun** satırı, kurunuzun piyasa ortancasından yüzde kaç saptığını gösterir. Kutucuğu kaldırarak bir kuru silmeden devre dışı bırakabilirsiniz.

Kendi kur girdiğiniz çiftte makas kura dahil sayılır ve ayrıca düşülmez; komisyon, sabit ücret ve vergi profildeki gibi uygulanır. Kurunuz yalnızca girdiğiniz çifte (ve tersine) uygulanır, diğer çiftler piyasa ortancasıyla hesaplanmaya devam eder.

## Paylaşma

Uygulama bir web sunucusunda yayınlandığında editörün üstündeki bağlantı düğmesi, hesabınızı ve hedef para biriminizi içeren bir bağlantı kopyalar. Bağlantıyı açan kişi aynı hesapları görür.

## Dışa aktarma

Editörün üstündeki indirme düğmesiyle hesaplarınızı ya da Kasam hareketlerini CSV olarak (Excel'de açılır, ayırıcı ve ondalık işareti seçili dile göre) indirebilir, hesap sayfasını yazdırabilir ya da PDF olarak kaydedebilirsiniz. Dosyalar tarayıcıda oluşturulur.

## Bağlantı ile açma

Adrese eklenen parametrelerle uygulama hazır bir hesapla açılabilir:

- `?q=` editörün ilk satırına yazılacak ifade (en fazla 500 karakter). Kayıtlı sayfanızın üzerine yazılmaz; ilk düzenlemenizle sizin olur.
- `?to=` hedef para birimi (ör. `TRY`, `EUR`).
- `?lang=` arayüz dili: `tr`, `en`, `ru`, `zh`, `es`, `de`, `fr`, `ar`, `ja`, `pt`. Daha önce dil seçmediyseniz kalıcı olur; seçtiyseniz yalnızca o ziyaret için geçerlidir.
- `?theme=` tema (ör. `tabula`).

Örnekler:

```
https://emirhan76demir.github.io/calcula-monetam/?q=10 dolar - 5 euro&to=TRY
https://emirhan76demir.github.io/calcula-monetam/?q=10+dolar+-+5+euro&to=TRY
https://emirhan76demir.github.io/calcula-monetam/?q=3%20gr%20alt%C4%B1n%20%2B%200%2C05%20btc&lang=tr
https://emirhan76demir.github.io/calcula-monetam/?lang=de&theme=pura
```

`+` işareti boşluk sayılır; ifadede toplama için `+` kullanacaksanız `%2B` yazın. `q` ve `to` uygulandıktan sonra adres çubuğundan kaldırılır ve sekme başlığı `ifade = sonuç` olarak görünür.

## Adres çubuğundan arama

Uygulama bir OpenSearch tanımı (`opensearch.xml`) yayınlar. Chrome'da siteyi bir kez ziyaret ettikten sonra adres çubuğuna site adını yazıp **Tab** tuşuna basarak doğrudan hesap yapabilirsiniz. Otomatik eklenmezse **Ayarlar → Arama motoru → Arama motorlarını ve site aramasını yönet** bölümünden `https://emirhan76demir.github.io/calcula-monetam/?q=%s` adresiyle elle ekleyebilirsiniz.

## Arama motorları

`sitemap.xml` ana sayfayı ve on dil sürümünü (`?lang=`) listeler. GitHub Pages proje siteleri `/robots.txt` dosyasını yalnızca kullanıcı kökünde sunduğu için, canlı `robots.txt` (bu site haritasını gösterir) ve `llms.txt` [kök site deposundan](https://github.com/emirhan76demir/emirhan76demir.github.io) yayınlanır; bu klasördeki kopyalar kendi sunucusunda yayınlayanlar içindir. Site sahibi siteyi Google Search Console'da doğruladıktan sonra `https://emirhan76demir.github.io/calcula-monetam/sitemap.xml` adresini **Site haritaları** bölümünden göndermelidir.

## Masraflar

Sol paneldeki **İşlem** seçimi yönü belirler. **Satıyorum** seçiliyse masraflar düşülür ve eline geçen tutar gösterilir. **Alıyorum** seçiliyse masraflar eklenir ve ödeyeceğin tutar gösterilir.

- **Makas:** Alış ile satış arasındaki toplam fark; yarısı işlem yönüne uygulanır.
- **Komisyon:** Yüzde olarak.
- **Sabit ücret:** Hedef para biriminde, işlem başına.
- **Vergi:** Yüzde olarak, brüt tutar üzerinden.

Masraflar yalnızca hedef para birimine çevrilen kısma uygulanır. Hazır profillerdeki oranlar örnektir; kendi bankanızın ya da büronuzun oranlarını girdiğinizde profil **Özel** olarak kaydedilir.

## Kaynaklar

| Kaynak | İçerik | Güncellenme |
|---|---|---|
| [Frankfurter](https://frankfurter.dev) | Avrupa Merkez Bankası verisi, geçmiş grafikler | İş günlerinde günlük |
| [ExchangeRate-API](https://www.exchangerate-api.com) | 160+ para birimi | Günlük |
| [Currency API](https://github.com/fawazahmed0/exchange-api) | Döviz, altın, gümüş, kripto | Günlük |
| [Gold API](https://gold-api.com) | Altın ve gümüş (ons, USD) | Dakikalar içinde |
| [TCMB](https://www.tcmb.gov.tr) | Resmi TL kurları | İş günlerinde, GitHub otomasyonuyla (aşağıya bakın) |

Her kur, kaynakların ortancasıdır. Sağ panelde her kaynağın verdiği değer, ne kadar önce güncellendiği ve kaynaklar arasındaki fark görünür. Ücretsiz kaynaklar anlık piyasa verisi değildir.

## Görünüm ve dil

- **Temalar:** Moneta, Tabula, Spectra, Tessera, Pura. Adrese `?theme=tabula` eklenerek de seçilebilir.
- **Diller:** Türkçe, English, Русский, 中文, Español, Deutsch, Français, العربية, 日本語, Português.

## Gizlilik

Yazdıklarınız ve ayarlarınız yalnızca kendi tarayıcınızda saklanır. Uygulama, yukarıdaki kaynaklardan kur indirmek dışında hiçbir yere veri göndermez.

## TCMB kurları nasıl geliyor?

TCMB'nin kur dosyası tarayıcıların okumasına izin vermez. Bu yüzden uygulama TCMB'ye doğrudan bağlanmaz; veriyi projenin içindeki `data/tcmb.js` dosyasından okur. Bu dosya her zaman uygulamayla birlikte gelir, bu sayede `index.html` diskten açıldığında da çalışır.

Proje GitHub'a yüklendiğinde `.github/workflows/tcmb.yml` görevi, her iş günü Türkiye saatiyle 15:45 ve 17:15'te TCMB'nin kur dosyasını çeker. Dosya `scripts/tcmb.mjs` ile doğrulanır, değiştiyse `data/tcmb.js` olarak depoya kaydedilir. Hiçbir sunucu, hesap ya da anahtar gerekmez; görev yalnızca o depoya yazma iznine sahiptir ve dışarıdan hazır eklenti kullanmaz.

Doğrulama adımları:

- Dosya beklenen biçimde mi, tarih son 10 gün içinde mi?
- USD ve EUR dahil en az 10 para birimi var mı, alış ve satış değerleri tutarlı mı?
- USD/TRY bir önceki kayda göre %25'ten fazla oynamış mı? Oynamışsa dosya kaydedilmez.

Uygulama tarafında iki koruma daha vardır. 5 günden eski TCMB verisi kullanılmaz. Diğer kaynaklardan %5'ten fazla sapan herhangi bir değer de ortancaya katılmaz.

Görevi beklemeden çalıştırmak için GitHub'da **Actions → TCMB kurları → Run workflow** yolunu izleyin. Klasörü GitHub'sız kullanıyorsanız `node scripts/tcmb.mjs` komutu aynı işi bilgisayarınızda yapar.

İsterseniz `js/config.js` içindeki `tcmbUrl` alanına güncel dosyanın adresini yazabilirsiniz (ör. `https://raw.githubusercontent.com/KULLANICI/calcula-monetam/main/data/tcmb.js`). Bu sayede diskten açılan kopyalar da her zaman en güncel TCMB verisini kullanır.

## Testler

Node.js 18 veya üstü ile:

```
node --test
```

---

Bilgi amaçlıdır, yatırım tavsiyesi değildir. Gerçek işlem kurları farklı olabilir.
