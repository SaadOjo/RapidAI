const OK = null;
const MISSING = "NO_DETAILS_FOUND";

const groups = {
  "complete-registration": [
    ["Adım Ayşe, soyadım Demir. Telefonum 0532 111 22 33. İstanbul ili Kadıköy ilçesinde oturuyorum.", { firstName: "Ayşe", lastName: "Demir", phone: "05321112233", city: "İstanbul", district: "Kadıköy" }],
    ["Ben Mehmet Yılmaz. Numaram 0544 222 33 44, şehrim Ankara, ilçem Çankaya.", { firstName: "Mehmet", lastName: "Yılmaz", phone: "05442223344", city: "Ankara", district: "Çankaya" }],
    ["Adım Elif, soyadım Kaya, telefon 0555 123 45 67, İzmir Bornova'da yaşıyorum.", { firstName: "Elif", lastName: "Kaya", phone: "05551234567", city: "İzmir", district: "Bornova" }],
    ["İsmim Can Aydın. Telefon numaram 0506 765 43 21. Bursa, Nilüfer.", { firstName: "Can", lastName: "Aydın", phone: "05067654321", city: "Bursa", district: "Nilüfer" }],
    ["Zeynep Şahin, 0533 444 55 66, Antalya ili Muratpaşa ilçesi.", { firstName: "Zeynep", lastName: "Şahin", phone: "05334445566", city: "Antalya", district: "Muratpaşa" }],
    ["Adım Burak soyadım Koç. Cep telefonum 0551 900 80 70. Konya Selçuklu'dayım.", { firstName: "Burak", lastName: "Koç", phone: "05519008070", city: "Konya", district: "Selçuklu" }],
    ["Müşteri adı Derya, soyadı Aksoy, GSM 0542 314 15 16, şehir Adana, ilçe Seyhan.", { firstName: "Derya", lastName: "Aksoy", phone: "05423141516", city: "Adana", district: "Seyhan" }],
    ["Ben Onur Arslan, telefonum 0530 808 70 60, Samsun Atakum'da oturuyorum.", { firstName: "Onur", lastName: "Arslan", phone: "05308087060", city: "Samsun", district: "Atakum" }],
    ["Adım Merve, soyadım Özkan. 0505 246 80 24. Eskişehir, Tepebaşı.", { firstName: "Merve", lastName: "Özkan", phone: "05052468024", city: "Eskişehir", district: "Tepebaşı" }],
    ["Emre Çelik. Telefon 0553 987 10 20. Gaziantep Şehitkamil.", { firstName: "Emre", lastName: "Çelik", phone: "05539871020", city: "Gaziantep", district: "Şehitkamil" }]
  ],
  "name-fields": [
    ["Adım Deniz, soyadım Kaya.", { firstName: "Deniz", lastName: "Kaya" }],
    ["İsmim Selin, soy ismim Yalçın.", { firstName: "Selin", lastName: "Yalçın" }],
    ["Adımı Ece olarak yazın.", { firstName: "Ece" }],
    ["Soyadım Karaca.", { lastName: "Karaca" }],
    ["Benim adım Tolga, soyadım Kurt.", { firstName: "Tolga", lastName: "Kurt" }],
    ["Müşteri adı Pelin ve soyadı Güneş.", { firstName: "Pelin", lastName: "Güneş" }],
    ["Ad: Serkan. Soyad: Polat.", { firstName: "Serkan", lastName: "Polat" }],
    ["Adım İrem; soyadım Kılıç.", { firstName: "İrem", lastName: "Kılıç" }],
    ["Sadece adımı güncelleyin: Hakan.", { firstName: "Hakan" }],
    ["Yalnızca soyadım değişecek, Erdem.", { lastName: "Erdem" }]
  ],
  "numeric-phone": [
    ["Telefon numaram 05321234567.", { phone: "05321234567" }],
    ["Telefon 532 987 65 43.", { phone: "05329876543" }],
    ["Cep numaram +90 545 111 22 33.", { phone: "05451112233" }],
    ["GSM: 0506-222-33-44.", { phone: "05062223344" }],
    ["Yeni telefonum 0555.666.77.88.", { phone: "05556667788" }],
    ["Beni 0544 000 10 20 numarasından arayın.", { phone: "05440001020" }],
    ["Numaram sıfırla yazılmamış: 5334445566.", { phone: "05334445566" }],
    ["Telefon alanına 905321234567 girin.", { phone: "05321234567" }],
    ["İletişim numarası 05071231212.", { phone: "05071231212" }],
    ["Cep telefonu: 0551 42 42 424.", { phone: "05514242424" }]
  ],
  "spoken-phone": [
    ["Telefonum sıfır beş üç iki bir iki üç dört beş altı yedi.", { phone: "05321234567" }],
    ["Numaram sıfır beş dört dört, iki yüz yirmi iki, otuz üç, kırk dört.", { phone: "05442223344" }],
    ["Cep telefonum sıfır beş yüz elli beş, yüz yirmi üç, kırk beş, altmış yedi.", { phone: "05551234567" }],
    ["Telefon sıfır beş sıfır altı yedi altı beş dört üç iki bir.", { phone: "05067654321" }],
    ["GSM sıfır beş üç üç dört dört dört beş beş altı altı.", { phone: "05334445566" }],
    ["Numaram beş yüz otuz iki, dokuz yüz seksen yedi, altmış beş, kırk üç.", { phone: "05329876543" }],
    ["Sıfır beş dört iki üç yüz on dört on beş on altı.", { phone: "05423141516" }],
    ["Telefonum sıfır beş üç sıfır sekiz sıfır sekiz yedi sıfır altı sıfır.", { phone: "05308087060" }],
    ["Sıfır beş sıfır beş, iki yüz kırk altı, seksen, yirmi dört.", { phone: "05052468024" }],
    ["Telefon sıfır beş beş üç dokuz sekiz yedi bir sıfır iki sıfır.", { phone: "05539871020" }]
  ],
  "city-district": [
    ["Şehrim İstanbul, ilçem Beşiktaş.", { city: "İstanbul", district: "Beşiktaş" }],
    ["Ankara'nın Çankaya ilçesindeyim.", { city: "Ankara", district: "Çankaya" }],
    ["İzmir Karşıyaka'da yaşıyorum.", { city: "İzmir", district: "Karşıyaka" }],
    ["İl Bursa, ilçe Osmangazi.", { city: "Bursa", district: "Osmangazi" }],
    ["Antalya ili, Konyaaltı ilçesi.", { city: "Antalya", district: "Konyaaltı" }],
    ["Şehir olarak Konya, ilçe olarak Meram.", { city: "Konya", district: "Meram" }],
    ["Adana Seyhan'da oturuyorum.", { city: "Adana", district: "Seyhan" }],
    ["Samsun'un Atakum ilçesi.", { city: "Samsun", district: "Atakum" }],
    ["Eskişehir Odunpazarı'ndayım.", { city: "Eskişehir", district: "Odunpazarı" }],
    ["İlim Gaziantep, ilçem Şahinbey.", { city: "Gaziantep", district: "Şahinbey" }]
  ],
  neighborhood: [
    ["Mahallem Moda.", { neighborhood: "Moda" }],
    ["Caddebostan Mahallesi'nde oturuyorum.", { neighborhood: "Caddebostan" }],
    ["Mahalle bilgisi Cumhuriyet olacak.", { neighborhood: "Cumhuriyet" }],
    ["Kayıtta mahalle olarak Bahçelievler yazın.", { neighborhood: "Bahçelievler" }],
    ["Yenimahalle Mahallesi.", { neighborhood: "Yenimahalle" }],
    ["Mahalle: Barbaros.", { neighborhood: "Barbaros" }],
    ["Bizim mahalle Fenerbahçe.", { neighborhood: "Fenerbahçe" }],
    ["Atatürk Mahallesi adresindeyim.", { neighborhood: "Atatürk" }],
    ["Mahalle adım Koşuyolu değil, Acıbadem.", { neighborhood: "Acıbadem" }],
    ["Yeni mahallem Göztepe Mahallesi.", { neighborhood: "Göztepe" }]
  ],
  "street-address": [
    ["Adres satırım Bağdat Caddesi.", { addressLine: "Bağdat Caddesi" }],
    ["Sokak bilgisi Lale Sokak.", { addressLine: "Lale Sokak" }],
    ["Adres: Barbaros Bulvarı.", { addressLine: "Barbaros Bulvarı" }],
    ["Atatürk Caddesi üzerinde oturuyorum.", { addressLine: "Atatürk Caddesi" }],
    ["Adres satırına Menekşe Sokak yazın.", { addressLine: "Menekşe Sokak" }],
    ["Ev adresim İnönü Bulvarı.", { addressLine: "İnönü Bulvarı" }],
    ["Site adı Mavişehir Sitesi.", { addressLine: "Mavişehir Sitesi" }],
    ["Bina bilgisi Güneş Apartmanı.", { addressLine: "Güneş Apartmanı" }],
    ["Adresim Çınar Caddesi, Çınar Apartmanı.", { addressLine: "Çınar Caddesi, Çınar Apartmanı" }],
    ["Yeni adres satırı Abdi İpekçi Caddesi.", { addressLine: "Abdi İpekçi Caddesi" }]
  ],
  "address-number": [
    ["Bina numarası 42.", { addressNumber: "42" }],
    ["Kapı numaram 8.", { addressNumber: "8" }],
    ["Adres no 17 B.", { addressNumber: "17 B" }],
    ["Dış kapı 12, iç kapı 5.", { addressNumber: "12, Daire 5" }],
    ["Bina no 24 A.", { addressNumber: "24 A" }],
    ["Daire numarası 9.", { addressNumber: "Daire 9" }],
    ["Kapı: 101.", { addressNumber: "101" }],
    ["Adres numarası üç yüz on dört.", { addressNumber: "314" }],
    ["Numara 6 slash 2.", { addressNumber: "6/2" }],
    ["Bina 18, daire 4 olacak.", { addressNumber: "18, Daire 4" }]
  ],
  "partial-combinations": [
    ["Adım Ayla ve telefonum 0532 111 22 33.", { firstName: "Ayla", phone: "05321112233" }],
    ["Soyadım Demir, şehir Ankara.", { lastName: "Demir", city: "Ankara" }],
    ["İlçem Kadıköy, mahallem Moda.", { district: "Kadıköy", neighborhood: "Moda" }],
    ["Telefon 0555 123 45 67, adres Bağdat Caddesi.", { phone: "05551234567", addressLine: "Bağdat Caddesi" }],
    ["Adım Can, soyadım Aydın, ilçem Nilüfer.", { firstName: "Can", lastName: "Aydın", district: "Nilüfer" }],
    ["Şehir Antalya, mahalle Lara, bina no 7.", { city: "Antalya", neighborhood: "Lara", addressNumber: "7" }],
    ["Adım Derya, sokak Gül Sokak.", { firstName: "Derya", addressLine: "Gül Sokak" }],
    ["Soyadım Arslan ve cep numaram 0530 808 70 60.", { lastName: "Arslan", phone: "05308087060" }],
    ["İzmir, Bornova, Kazımdirik Mahallesi.", { city: "İzmir", district: "Bornova", neighborhood: "Kazımdirik" }],
    ["Telefon 0505 246 80 24, kapı no 16.", { phone: "05052468024", addressNumber: "16" }]
  ],
  "corrections-negation": [
    ["Soyadım Demir değil, Yılmaz.", { lastName: "Yılmaz" }],
    ["Adım Ayşe değil, Aylin olarak düzeltin.", { firstName: "Aylin" }],
    ["Telefonum 0532 111 22 33 değil, 0532 999 88 77.", { phone: "05329998877" }],
    ["Şehir Ankara değil İstanbul.", { city: "İstanbul" }],
    ["İlçem Kadıköy değil Üsküdar.", { district: "Üsküdar" }],
    ["Mahalle Moda değil Fenerbahçe.", { neighborhood: "Fenerbahçe" }],
    ["Adres Bağdat Caddesi değil, Tunalı Hilmi Caddesi.", { addressLine: "Tunalı Hilmi Caddesi" }],
    ["Bina numarası 12 değil 21.", { addressNumber: "21" }],
    ["Adım Ece değil, pardon, Eda.", { firstName: "Eda" }],
    ["Soyad Ak değil Aksoy olacak.", { lastName: "Aksoy" }]
  ],
  "corrections-latest": [
    ["Soyadımı Yılmaz olarak değiştirin.", { lastName: "Yılmaz" }],
    ["Yeni telefon numaram 0544 777 66 55.", { phone: "05447776655" }],
    ["Artık Ankara Çankaya'da oturuyorum.", { city: "Ankara", district: "Çankaya" }],
    ["Mahalleyi Göztepe olarak güncelleyin.", { neighborhood: "Göztepe" }],
    ["Adres satırı bundan sonra İstiklal Caddesi.", { addressLine: "İstiklal Caddesi" }],
    ["Kapı numarasını 19 yapın.", { addressNumber: "19" }],
    ["Adım önce Deniz dedim, düzeltiyorum, Derin.", { firstName: "Derin" }],
    ["Telefon 0532 111 22 33, pardon yeni numara 0555 444 33 22.", { phone: "05554443322" }],
    ["İlçe Beşiktaş; hayır, Şişli olacak.", { district: "Şişli" }],
    ["Eski adresi silin, yeni adres Atatürk Bulvarı.", { addressLine: "Atatürk Bulvarı" }]
  ],
  "complex-names": [
    ["Adım Mehmet Ali, soyadım Yıldız.", { firstName: "Mehmet Ali", lastName: "Yıldız" }],
    ["Adım Ayşe Nur, soyadım Demir.", { firstName: "Ayşe Nur", lastName: "Demir" }],
    ["İsmim Ali Can, soy ismim Öz Türk.", { firstName: "Ali Can", lastName: "Öz Türk" }],
    ["Adım Gül, soyadım Şen.", { firstName: "Gül", lastName: "Şen" }],
    ["Ad: Eylül Su, soyad: Kara.", { firstName: "Eylül Su", lastName: "Kara" }],
    ["Ben Ömer Faruk Akıncı.", { firstName: "Ömer Faruk", lastName: "Akıncı" }],
    ["Müşteri adı Nisa Nur, soyadı Çetin.", { firstName: "Nisa Nur", lastName: "Çetin" }],
    ["Adım Jean Pierre, soyadım Martin.", { firstName: "Jean Pierre", lastName: "Martin" }],
    ["Adım Sıla, çift soyadım Kaya Demir.", { firstName: "Sıla", lastName: "Kaya Demir" }],
    ["İsmim Muhammed Enes, soy ismim Doğan.", { firstName: "Muhammed Enes", lastName: "Doğan" }]
  ],
  "location-separation": [
    ["İstanbul il, Kadıköy ilçe, Moda mahalle.", { city: "İstanbul", district: "Kadıköy", neighborhood: "Moda" }],
    ["Ankara Çankaya Bahçelievler Mahallesi.", { city: "Ankara", district: "Çankaya", neighborhood: "Bahçelievler" }],
    ["İzmir ili, Bornova ilçesi, Kazımdirik Mahallesi.", { city: "İzmir", district: "Bornova", neighborhood: "Kazımdirik" }],
    ["Bursa Nilüfer, 23 Nisan Mahallesi.", { city: "Bursa", district: "Nilüfer", neighborhood: "23 Nisan" }],
    ["Antalya Muratpaşa, Güzeloba Mahallesi.", { city: "Antalya", district: "Muratpaşa", neighborhood: "Güzeloba" }],
    ["İl Konya, ilçe Selçuklu, mahalle Yazır.", { city: "Konya", district: "Selçuklu", neighborhood: "Yazır" }],
    ["Adana'nın Seyhan ilçesinde, Reşatbey Mahallesi.", { city: "Adana", district: "Seyhan", neighborhood: "Reşatbey" }],
    ["Samsun Atakum'da, Mimarsinan Mahallesi.", { city: "Samsun", district: "Atakum", neighborhood: "Mimarsinan" }],
    ["Eskişehir Tepebaşı, Hoşnudiye Mahallesi.", { city: "Eskişehir", district: "Tepebaşı", neighborhood: "Hoşnudiye" }],
    ["Gaziantep Şehitkamil ilçesi, İbrahimli Mahallesi.", { city: "Gaziantep", district: "Şehitkamil", neighborhood: "İbrahimli" }]
  ],
  "identity-and-distractors": [
    ["T.C. numaram 12345678901, adım Deniz.", { firstName: "Deniz" }],
    ["Kimlik 98765432109, soyadım Kaya.", { lastName: "Kaya" }],
    ["Sipariş numarası 42, telefonum 0532 111 22 33.", { phone: "05321112233" }],
    ["Yaşım 35, şehrim Ankara.", { city: "Ankara" }],
    ["Ürün kodu 55Q70C, ilçem Kadıköy.", { district: "Kadıköy" }],
    ["T.C. 11111111111, mahallem Moda, bina no 8.", { neighborhood: "Moda", addressNumber: "8" }],
    ["Fiyat 25000 lira, adım Ece, soyadım Şen.", { firstName: "Ece", lastName: "Şen" }],
    ["Müşteri sıra numarası 17; adresim Lale Sokak.", { addressLine: "Lale Sokak" }],
    ["Bugün 20 Temmuz, telefon 0555 123 45 67.", { phone: "05551234567" }],
    ["Dört ürün alacağım, şehir Bursa, ilçe Nilüfer.", { city: "Bursa", district: "Nilüfer" }]
  ],
  "no-details": [
    ["", {}, MISSING, 400],
    ["Bu bilgilerin hepsi yanlış olmuş.", {}, MISSING],
    ["Devam etmek istiyorum.", {}, MISSING],
    ["Ürünü sepete ekleyin.", {}, MISSING],
    ["Bilgilerimi daha sonra vereceğim.", {}, MISSING],
    ["Bu alanları bilmiyorum.", {}, MISSING],
    ["Müşteri kaydı oluşturmak istemiyorum.", {}, MISSING],
    ["Teşekkür ederim, başka bir şey yok.", {}, MISSING],
    ["Ekrandaki bilgiler doğru.", {}, MISSING],
    ["Bunu tekrar söylemem gerekiyor mu?", {}, MISSING]
  ],
  "negated-details": [
    ["Adımın Ahmet olduğunu yazmayın.", {}, MISSING],
    ["Soyadım Demir değil ama doğrusunu şimdi hatırlamıyorum.", {}, MISSING],
    ["0532 111 22 33 benim telefonum değil.", {}, MISSING],
    ["Ankara'da yaşamıyorum.", {}, MISSING],
    ["Kadıköy benim ilçem değil.", {}, MISSING],
    ["Moda Mahallesi eski adresim, yeni mahalleyi bilmiyorum.", {}, MISSING],
    ["Bağdat Caddesi adresini kullanmayın.", {}, MISSING],
    ["Bina numarası 42 değil, doğru numarayı bilmiyorum.", {}, MISSING],
    ["Örnek isim Ayşe Yılmaz, benim bilgilerim değil.", {}, MISSING],
    ["Telefon 0555 000 00 00 olabilir ama emin değilim.", {}, MISSING]
  ],
  "transcription-noise": [
    ["şey adım ayşe eee soyadım demir", { firstName: "Ayşe", lastName: "Demir" }],
    ["telefonum şey sıfır beş üç iki bir iki üç dört beş altı yedi", { phone: "05321234567" }],
    ["istanbul yani il istanbul ilçe kadıköy", { city: "İstanbul", district: "Kadıköy" }],
    ["mahalle moda evet moda mahallesi", { neighborhood: "Moda" }],
    ["adres bağdat caddesi hımm numara kırk iki", { addressLine: "Bağdat Caddesi", addressNumber: "42" }],
    ["adim deniz soyadim kaya", { firstName: "Deniz", lastName: "Kaya" }],
    ["sehir izmir ilce bornova", { city: "İzmir", district: "Bornova" }],
    ["telefon sıfır beş beş beş bir iki üç dört beş altı yedi tamam", { phone: "05551234567" }],
    ["ben ee ömer faruk akıncı", { firstName: "Ömer Faruk", lastName: "Akıncı" }],
    ["adres şey lale sokak kapı sekiz", { addressLine: "Lale Sokak", addressNumber: "8" }]
  ],
  "field-label-style": [
    ["Ad Ayşe. Soyad Demir. Telefon 05321112233.", { firstName: "Ayşe", lastName: "Demir", phone: "05321112233" }],
    ["Şehir: İstanbul. İlçe: Kadıköy.", { city: "İstanbul", district: "Kadıköy" }],
    ["Mahalle: Moda. Adres satırı: Bağdat Caddesi. No: 42.", { neighborhood: "Moda", addressLine: "Bağdat Caddesi", addressNumber: "42" }],
    ["First name Deniz, last name Kaya.", { firstName: "Deniz", lastName: "Kaya" }],
    ["Phone 05551234567, city İzmir, district Bornova.", { phone: "05551234567", city: "İzmir", district: "Bornova" }],
    ["İsim Selin; soy isim Yalçın; GSM 05442223344.", { firstName: "Selin", lastName: "Yalçın", phone: "05442223344" }],
    ["İl Bursa / ilçe Nilüfer / mahalle Görükle.", { city: "Bursa", district: "Nilüfer", neighborhood: "Görükle" }],
    ["Cadde Atatürk Caddesi; bina 16.", { addressLine: "Atatürk Caddesi", addressNumber: "16" }],
    ["Müşteri adı Ece, müşteri soyadı Şen.", { firstName: "Ece", lastName: "Şen" }],
    ["Cep: 05308087060. İl: Samsun. İlçe: Atakum.", { phone: "05308087060", city: "Samsun", district: "Atakum" }]
  ],
  "mixed-address": [
    ["Adresim Bağdat Caddesi No 42, Moda Mahallesi, Kadıköy, İstanbul.", { city: "İstanbul", district: "Kadıköy", neighborhood: "Moda", addressLine: "Bağdat Caddesi", addressNumber: "42" }],
    ["Ankara Çankaya Bahçelievler Mahallesi, 7. Cadde, bina 18.", { city: "Ankara", district: "Çankaya", neighborhood: "Bahçelievler", addressLine: "7. Cadde", addressNumber: "18" }],
    ["İzmir Bornova Kazımdirik Mahallesi, Üniversite Caddesi 12 A.", { city: "İzmir", district: "Bornova", neighborhood: "Kazımdirik", addressLine: "Üniversite Caddesi", addressNumber: "12 A" }],
    ["Bursa Nilüfer Görükle Mahallesi, Çiçek Sokak No 5.", { city: "Bursa", district: "Nilüfer", neighborhood: "Görükle", addressLine: "Çiçek Sokak", addressNumber: "5" }],
    ["Antalya Muratpaşa Lara Mahallesi, Deniz Caddesi, kapı 9.", { city: "Antalya", district: "Muratpaşa", neighborhood: "Lara", addressLine: "Deniz Caddesi", addressNumber: "9" }],
    ["Konya Selçuklu Yazır Mahallesi, Gül Sokak 24 B.", { city: "Konya", district: "Selçuklu", neighborhood: "Yazır", addressLine: "Gül Sokak", addressNumber: "24 B" }],
    ["Adana Seyhan Reşatbey Mahallesi Atatürk Caddesi numara 11.", { city: "Adana", district: "Seyhan", neighborhood: "Reşatbey", addressLine: "Atatürk Caddesi", addressNumber: "11" }],
    ["Samsun Atakum Mimarsinan Mahallesi, İsmet İnönü Bulvarı No 30.", { city: "Samsun", district: "Atakum", neighborhood: "Mimarsinan", addressLine: "İsmet İnönü Bulvarı", addressNumber: "30" }],
    ["Eskişehir Tepebaşı Hoşnudiye Mahallesi, Porsuk Bulvarı, bina 6 daire 2.", { city: "Eskişehir", district: "Tepebaşı", neighborhood: "Hoşnudiye", addressLine: "Porsuk Bulvarı", addressNumber: "6, Daire 2" }],
    ["Gaziantep Şehitkamil İbrahimli Mahallesi, 10. Cadde No 21.", { city: "Gaziantep", district: "Şehitkamil", neighborhood: "İbrahimli", addressLine: "10. Cadde", addressNumber: "21" }]
  ],
  "ambiguity-avoidance": [
    ["Adım Deniz olabilir ama kaydetmeyin.", {}, MISSING],
    ["Soyadını daha sonra söyleyeceğim.", {}, MISSING],
    ["Telefon numarası ekranda yazıyor, ben söylemedim.", {}, MISSING],
    ["İstanbul mu Ankara mı henüz belli değil.", {}, MISSING],
    ["İlçe Kadıköy veya Üsküdar olabilir.", {}, MISSING],
    ["Mahalle adını hatırlamıyorum.", {}, MISSING],
    ["Adres Bağdat Caddesi ya da Sahil Yolu olabilir.", {}, MISSING],
    ["Bina numarası 12 mi 21 mi emin değilim.", {}, MISSING],
    ["Adı Ayşe, belki de Ece; doğrulamadım.", {}, MISSING],
    ["Telefonun sonu 33 ya da 44 olabilir.", {}, MISSING]
  ]
};

const fields = ["firstName", "lastName", "phone", "city", "district", "neighborhood", "addressLine", "addressNumber"];
const emptyDetails = () => Object.fromEntries(fields.map((field) => [field, ""]));
const categories = Object.keys(groups);

const customerDetailsCases = Object.entries(groups).flatMap(([category, examples]) =>
  examples.map(([text, details, error = OK, status = 200], index) => ({
    id: `details-${String(categories.indexOf(category) * 10 + index + 1).padStart(3, "0")}`,
    name: `${category}-${String(index + 1).padStart(2, "0")}`,
    category,
    set: index < 8 ? "tuning" : "holdout",
    text,
    expected: {
      status,
      success: error === OK,
      details: { ...emptyDetails(), ...details },
      error
    }
  }))
);

export { customerDetailsCases, fields as customerDetailFields };
