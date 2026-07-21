const VALID = null;
const INVALID = "INVALID_ID";
const MISSING = "NO_ID_FOUND";

const groups = {
  "contiguous-digits": [
    ["12345678901", "12345678901", VALID],
    ["98765432109", "98765432109", VALID],
    ["10000000001", "10000000001", VALID],
    ["11111111111", "11111111111", VALID],
    ["22233344455", "22233344455", VALID],
    ["31415926535", "31415926535", VALID],
    ["27182818284", "27182818284", VALID],
    ["16180339887", "16180339887", VALID],
    ["70707070707", "70707070707", VALID],
    ["90909090909", "90909090909", VALID]
  ],
  "separated-digits": [
    ["1 2 3 4 5 6 7 8 9 0 1", "12345678901", VALID],
    ["9-8-7-6-5-4-3-2-1-0-9", "98765432109", VALID],
    ["1.0.0.0.0.0.0.0.0.0.1", "10000000001", VALID],
    ["1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1", "11111111111", VALID],
    ["2 / 2 / 2 / 3 / 3 / 3 / 4 / 4 / 4 / 5 / 5", "22233344455", VALID],
    ["3;1;4;1;5;9;2;6;5;3;5", "31415926535", VALID],
    ["2 - 7 - 1 - 8 - 2 - 8 - 1 - 8 - 2 - 8 - 4", "27182818284", VALID],
    ["1  6  1  8  0  3  3  9  8  8  7", "16180339887", VALID],
    ["7...0...7...0...7...0...7...0...7...0...7", "70707070707", VALID],
    ["9 | 0 | 9 | 0 | 9 | 0 | 9 | 0 | 9 | 0 | 9", "90909090909", VALID]
  ],
  "single-digit-words": [
    ["bir iki üç dört beş altı yedi sekiz dokuz sıfır bir", "12345678901", VALID],
    ["dokuz sekiz yedi altı beş dört üç iki bir sıfır dokuz", "98765432109", VALID],
    ["bir sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır bir", "10000000001", VALID],
    ["bir bir bir bir bir bir bir bir bir bir bir", "11111111111", VALID],
    ["iki iki iki üç üç üç dört dört dört beş beş", "22233344455", VALID],
    ["üç bir dört bir beş dokuz iki altı beş üç beş", "31415926535", VALID],
    ["iki yedi bir sekiz iki sekiz bir sekiz iki sekiz dört", "27182818284", VALID],
    ["bir altı bir sekiz sıfır üç üç dokuz sekiz sekiz yedi", "16180339887", VALID],
    ["yedi sıfır yedi sıfır yedi sıfır yedi sıfır yedi sıfır yedi", "70707070707", VALID],
    ["dokuz sıfır dokuz sıfır dokuz sıfır dokuz sıfır dokuz sıfır dokuz", "90909090909", VALID]
  ],
  "cardinal-groups": [
    ["yüz yirmi üç, dört yüz elli altı, yedi yüz seksen dokuz, sıfır bir", "12345678901", VALID],
    ["iki yüz on, sekiz yüz altmış dört, on bir, dört yüz yetmiş", "21086411470", VALID],
    ["dokuz yüz seksen yedi, altı yüz elli dört, üç yüz yirmi bir, sıfır sıfır", "98765432100", VALID],
    ["beş yüz elli beş, yüz yirmi üç, dört yüz, sıfır dokuz", "55512340009", VALID],
    ["üç yüz on dört, yüz elli dokuz, iki yüz altmış beş, otuz beş", "31415926535", VALID],
    ["iki yüz yetmiş bir, sekiz yüz yirmi sekiz, yüz seksen iki, seksen dört", "27182818284", VALID],
    ["yüz altmış bir, sekiz yüz üç, üç yüz doksan sekiz, seksen yedi", "16180339887", VALID],
    ["yedi yüz yedi, yedi yüz yedi, yedi yüz yedi, sıfır yedi", "70770770707", VALID],
    ["dokuz yüz dokuz, dokuz yüz dokuz, dokuz yüz dokuz, sıfır dokuz", "90990990909", VALID],
    ["sekiz yüz sekiz, sıfır sıfır sekiz, sıfır sekiz sıfır, sıfır sekiz", "80800808008", VALID]
  ],
  "mixed-numeric-forms": [
    ["123 dört beş altı yedi sekiz dokuz sıfır bir", "12345678901", VALID],
    ["dokuz sekiz yedi 65432109", "98765432109", VALID],
    ["12 üç 45 altı 789 sıfır bir", "12345678901", VALID],
    ["iki yüz on 864 on bir 470", "21086411470", VALID],
    ["3 bir dört 159 iki altı beş 35", "31415926535", VALID],
    ["27 bir 828 yüz seksen iki 84", "27182818284", VALID],
    ["bir altı bir 803 üç dokuz sekiz 87", "16180339887", VALID],
    ["707 yedi sıfır yedi 707 sıfır yedi", "70770770707", VALID],
    ["9 sıfır 9 090 dokuz sıfır dokuz", "90909090909", VALID],
    ["sekiz yüz sekiz 008 sıfır sekiz sıfır 08", "80800808008", VALID]
  ],
  "explicit-context": [
    ["T.C. kimlik numaram 12345678901.", "12345678901", VALID],
    ["Kimlik numarası olarak 98765432109 girebilirsiniz.", "98765432109", VALID],
    ["Benim T.C. numaram bir sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır bir.", "10000000001", VALID],
    ["Söylüyorum: bir bir bir bir bir bir bir bir bir bir bir.", "11111111111", VALID],
    ["Kaydım için numara iki iki iki üç üç üç dört dört dört beş beş.", "22233344455", VALID],
    ["T.C.'m üç bir dört bir beş dokuz iki altı beş üç beş.", "31415926535", VALID],
    ["Kimliğimde yazan numara 27182818284.", "27182818284", VALID],
    ["Numaram şu şekilde: bir altı bir sekiz sıfır üç üç dokuz sekiz sekiz yedi.", "16180339887", VALID],
    ["Müşteri kaydı için T.C. 70707070707 olacak.", "70707070707", VALID],
    ["Evet, kimlik numaram dokuz sıfır dokuz sıfır dokuz sıfır dokuz sıfır dokuz sıfır dokuz.", "90909090909", VALID]
  ],
  "pauses-and-disfluencies": [
    ["Bir... iki... üç... dört... beş... altı... yedi... sekiz... dokuz... sıfır... bir.", "12345678901", VALID],
    ["Dokuz, eee, sekiz, yedi, altı, beş, dört, üç, iki, bir, sıfır, dokuz.", "98765432109", VALID],
    ["Şey, bir sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır bir.", "10000000001", VALID],
    ["Bir bir bir, bekleyin, bir bir bir bir bir bir bir bir.", "11111111111", VALID],
    ["İki iki iki, sonra üç üç üç, ardından dört dört dört, beş beş.", "22233344455", VALID],
    ["Üç bir dört bir, hımm, beş dokuz iki altı beş üç beş.", "31415926535", VALID],
    ["İki yedi bir; sekiz iki sekiz; bir sekiz iki sekiz dört.", "27182818284", VALID],
    ["Bir altı bir sekiz sıfır, bir saniye, üç üç dokuz sekiz sekiz yedi.", "16180339887", VALID],
    ["Yedi sıfır yedi, devam ediyorum, sıfır yedi sıfır yedi sıfır yedi sıfır yedi.", "70707070707", VALID],
    ["Dokuz sıfır dokuz... evet... sıfır dokuz sıfır dokuz sıfır dokuz sıfır dokuz.", "90909090909", VALID]
  ],
  "repetition-shorthand": [
    ["Çift bir, iki üç dört beş altı yedi sekiz dokuz sıfır.", "11234567890", VALID],
    ["İki tane dokuz, sekiz yedi altı beş dört üç iki bir sıfır.", "99876543210", VALID],
    ["Üç kere beş, bir iki üç dört beş altı yedi sekiz.", "55512345678", VALID],
    ["Çift sıfır, bir iki üç dört beş altı yedi sekiz dokuz.", "00123456789", VALID],
    ["İki kez yedi, sıfır yedi sıfır yedi sıfır yedi sıfır yedi sıfır.", "77070707070", VALID],
    ["Üç tane bir, sonra sekiz tane sıfır.", "11100000000", VALID],
    ["Dört kere iki, yedi kere üç.", "22223333333", VALID],
    ["Beş defa dört, altı defa beş.", "44444555555", VALID],
    ["Çift dokuz, üç kere sekiz, altı tane yedi.", "99888777777", VALID],
    ["Bir kere sıfır, iki kere bir, üç kere iki, beş kere üç.", "01122233333", VALID]
  ],
  corrections: [
    ["12345678901 değil, doğru numara 98765432109.", "98765432109", VALID],
    ["12345678901, son rakam bir değil iki olacak.", "12345678902", VALID],
    ["12345678901, ilk rakam bir değil dokuz.", "92345678901", VALID],
    ["12345678901, beşinci rakam beş değil sıfır.", "12340678901", VALID],
    ["12345678901, dokuzuncu rakam dokuz değil dört.", "12345678401", VALID],
    ["12345678901, son iki hane sıfır bir değil bir sıfır.", "12345678910", VALID],
    ["Numaram 12345678901; pardon, 12345678902.", "12345678902", VALID],
    ["Bir iki üç dört beş altı yedi sekiz dokuz sıfır bir, hayır sonu sıfır iki.", "12345678902", VALID],
    ["Başta dokuz dedim ama bir olacak: 18765432109.", "18765432109", VALID],
    ["Eski numara 11111111111, yeni ve doğru numara 22222222222.", "22222222222", VALID]
  ],
  restarts: [
    ["Bir iki üç, hayır baştan: dokuz sekiz yedi altı beş dört üç iki bir sıfır dokuz.", "98765432109", VALID],
    ["12345, baştan alıyorum, 12345678901.", "12345678901", VALID],
    ["İlk söylediklerimi silin. Doğrusu 31415926535.", "31415926535", VALID],
    ["Bir altı bir sekiz, tekrar söyleyeyim: 16180339887.", "16180339887", VALID],
    ["Yedi sıfır, olmadı, en baştan 70707070707.", "70707070707", VALID],
    ["Numaranın başını yanlış söyledim; tamamını yeniden söylüyorum: 90909090909.", "90909090909", VALID],
    ["İki yüz on, durun baştan alalım, 21086411470.", "21086411470", VALID],
    ["Dokuz dokuz dokuz, bunu yok sayın, doğru numara 98765432109.", "98765432109", VALID],
    ["Birinci denemeyi iptal edin: 11111111111. Şimdi doğru olan 22233344455.", "22233344455", VALID],
    ["Yanlış başladım. Baştan: sıfır bir iki üç dört beş altı yedi sekiz dokuz sıfır.", "01234567890", VALID]
  ],
  "leading-zeros": [
    ["01234567890", "01234567890", VALID],
    ["0 1 2 3 4 5 6 7 8 9 0", "01234567890", VALID],
    ["sıfır bir iki üç dört beş altı yedi sekiz dokuz sıfır", "01234567890", VALID],
    ["Sıfır sıfır bir iki üç dört beş altı yedi sekiz dokuz.", "00123456789", VALID],
    ["00000000001", "00000000001", VALID],
    ["sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır sıfır bir", "00000000001", VALID],
    ["Sıfır on iki, üç yüz kırk beş, altı yüz yetmiş sekiz, doksan.", "01234567890", VALID],
    ["00 123 456 789", "00123456789", VALID],
    ["T.C. numaram 0-9-0-8-0-7-0-6-0-5-0.", "09080706050", VALID],
    ["Başında sıfır var: sıfır dokuz sekiz yedi altı beş dört üç iki bir sıfır.", "09876543210", VALID]
  ],
  "short-candidates": [
    ["1", "1", INVALID],
    ["bir iki", "12", INVALID],
    ["123", "123", INVALID],
    ["dört beş altı yedi", "4567", INVALID],
    ["12 345", "12345", INVALID],
    ["Numaram 123456.", "123456", INVALID],
    ["yedi sekiz dokuz sıfır bir iki üç", "7890123", INVALID],
    ["Sekiz hanesini biliyorum: 12345678.", "12345678", INVALID],
    ["dokuz yüz dokuz, sekiz yüz sekiz, yedi yüz yedi", "909808707", INVALID],
    ["İlk on rakam 1234567890.", "1234567890", INVALID]
  ],
  "overlong-candidates": [
    ["123456789012", "123456789012", INVALID],
    ["1 2 3 4 5 6 7 8 9 0 1 2 3", "1234567890123", INVALID],
    ["bir iki üç dört beş altı yedi sekiz dokuz sıfır bir iki", "123456789012", INVALID],
    ["99999999999999", "99999999999999", INVALID],
    ["dokuz dokuz dokuz dokuz dokuz dokuz dokuz dokuz dokuz dokuz dokuz dokuz", "999999999999", INVALID],
    ["123 456 789 012 345", "123456789012345", INVALID],
    ["sıfır bir iki üç dört beş altı yedi sekiz dokuz sıfır bir iki", "0123456789012", INVALID],
    ["T.C. diye 1111111111111 yazılmış.", "1111111111111", INVALID],
    ["iki yüz on, sekiz yüz altmış dört, on bir, dört yüz yetmiş, dokuz", "210864114709", INVALID],
    ["Fazla uzun olabilir: 9876543210987654.", "9876543210987654", INVALID]
  ],
  "no-number": [
    ["", "", MISSING, 400],
    ["T.C. kimlik numaramı hatırlamıyorum.", "", MISSING],
    ["Kimliğim şu anda yanımda değil.", "", MISSING],
    ["Adım Deniz Kaya.", "", MISSING],
    ["Daha sonra söylemek istiyorum.", "", MISSING],
    ["Bu alanı boş bırakabilir miyiz?", "", MISSING],
    ["Numarayı kartımdan kontrol etmem gerekiyor.", "", MISSING],
    ["Şu anda paylaşmak istemiyorum.", "", MISSING],
    ["Beni müşteri kaydı olmadan devam ettirin.", "", MISSING],
    ["Kimlik bilgilerim bende mevcut değil.", "", MISSING]
  ],
  "metadata-not-candidate": [
    ["On bir haneli numaramı hatırlamıyorum.", "", MISSING],
    ["Son dört haneyi bilmiyorum.", "", MISSING],
    ["Numarayı iki kez söylemem gerekiyor mu?", "", MISSING],
    ["Bir kimlik numarası vermek istemiyorum.", "", MISSING],
    ["T.C. numarası yüz ile başlamaz diye biliyorum.", "", MISSING],
    ["On bir rakam mı söylemeliyim?", "", MISSING],
    ["Bir dakika, kimliğimi bulamadım.", "", MISSING],
    ["İki saniye bekleyin, numaraya bakıyorum.", "", MISSING],
    ["Üç denemede de numarayı hatırlayamadım.", "", MISSING],
    ["Kimlik numarasının kaç hane olduğunu bilmiyorum.", "", MISSING]
  ],
  "explicit-id-with-distractors": [
    ["Sipariş numarası 42, T.C. kimlik numaram 12345678901.", "12345678901", VALID],
    ["Yaşım 35, T.C. numaram 98765432109.", "98765432109", VALID],
    ["Telefonum 05321234567 ama kimlik numaram 10000000001.", "10000000001", VALID],
    ["Adres numarası 18; T.C. ise 11111111111.", "11111111111", VALID],
    ["Ürün kodunda 55 yazıyor, benim T.C. numaram 22233344455.", "22233344455", VALID],
    ["Bugün 20 Temmuz, kimlik numaram 31415926535.", "31415926535", VALID],
    ["Müşteri sıra numaram 8, T.C. kimlik numaram 27182818284.", "27182818284", VALID],
    ["Kasada 2 ürün var; kayıt için T.C. 16180339887.", "16180339887", VALID],
    ["Fiyat 25000 lira, kimlik numaram 70707070707.", "70707070707", VALID],
    ["Önce 123 dedim, o işlem koduydu; T.C. numaram 90909090909.", "90909090909", VALID]
  ],
  "multiple-ambiguous-candidates": [
    ["12345678901 veya 98765432109, hangisi olduğunu bilmiyorum.", "", MISSING],
    ["Sistemde 10000000001 ve 11111111111 görünüyor.", "", MISSING],
    ["İki numara var: 22233344455, 31415926535.", "", MISSING],
    ["27182818284 mü 16180339887 mi emin değilim.", "", MISSING],
    ["Notta 70707070707 / 90909090909 yazıyor.", "", MISSING],
    ["Birinci olasılık 12345678901, ikinci olasılık 12345678902.", "", MISSING],
    ["Biri 55555555555, diğeri 66666666666.", "", MISSING],
    ["Kimliklerden biri 01234567890, öteki 09876543210.", "", MISSING],
    ["Aklımda iki seçenek kaldı: 21086411470 ve 21086411479.", "", MISSING],
    ["Numara ya 80800808008 ya da 80800808009.", "", MISSING]
  ],
  "transcription-variants": [
    ["bir iki uc dort bes alti yedi sekiz dokuz sifir bir", "12345678901", VALID],
    ["DOKUZ SEKIZ YEDI ALTI BES DORT UC IKI BIR SIFIR DOKUZ", "98765432109", VALID],
    ["bir,0,0,0,0,0,0,0,0,0,bir", "10000000001", VALID],
    ["1 bir 1 bir 1 bir 1 bir 1 bir 1", "11111111111", VALID],
    ["iki iki 2 uc uc 3 dort dort 4 bes bes", "22233344455", VALID],
    ["ucyuzondort yuzellidokuz ikiyuzaltmisbes otuzbes", "31415926535", VALID],
    ["TCkimliknumaram27182818284", "27182818284", VALID],
    ["t c kimlik no bir alti bir sekiz sifir uc uc dokuz sekiz sekiz yedi", "16180339887", VALID],
    ["yedi sıfır yedi sıfır 7 0 7 0 yedi sıfır yedi", "70707070707", VALID],
    ["9 sıfır dokuz 0 dokuz sıfır 9 0 dokuz sıfır 9", "90909090909", VALID]
  ],
  "group-boundaries": [
    ["123, 456, 789, 01", "12345678901", VALID],
    ["210 / 864 / 11 / 470", "21086411470", VALID],
    ["987 654 321 00", "98765432100", VALID],
    ["555-123-400-09", "55512340009", VALID],
    ["üçlü gruplar 314, 159, 265; son grup 35", "31415926535", VALID],
    ["İlk grup 271, sonra 828, sonra 182, son olarak 84.", "27182818284", VALID],
    ["161'in ardından 803, ardından 398 ve 87.", "16180339887", VALID],
    ["Gruplar: 707, 707, 707, 07.", "70770770707", VALID],
    ["Dokuz yüz dokuz / 909 / dokuz yüz dokuz / sıfır dokuz.", "90990990909", VALID],
    ["808, başında iki sıfır olan 008, başında bir sıfır olan 080, sonra 08.", "80800808008", VALID]
  ],
  "negated-or-uncertain": [
    ["12345678901 benim numaram değil.", "", MISSING],
    ["Örnek olarak 98765432109 yazmayın.", "", MISSING],
    ["Sistem 10000000001 önerdi ama bu yanlış.", "", MISSING],
    ["11111111111 başka müşterinin numarası.", "", MISSING],
    ["Kimlik numaramı tahmin edin.", "", MISSING],
    ["Numaram 22233344455 olabilir ama emin değilim.", "", MISSING],
    ["Numaranın tamamı değil, yalnızca 3141 kısmını biliyorum.", "3141", INVALID],
    ["İlk altı hanesi 271828, kalanını bilmiyorum.", "271828", INVALID],
    ["Son haneyi bilmiyorum; elimde 1618033988 var.", "1618033988", INVALID],
    ["Rastgele sayı 70707070707, bunu kimlik olarak kullanmayın.", "", MISSING]
  ]
};

const customerIdCases = Object.entries(groups).flatMap(([category, examples]) =>
  examples.map(([text, idNumber, error, status = 200], index) => ({
    id: `tc-${String(Object.keys(groups).indexOf(category) * 10 + index + 1).padStart(3, "0")}`,
    name: `${category}-${String(index + 1).padStart(2, "0")}`,
    category,
    set: index < 8 ? "tuning" : "holdout",
    text,
    expected: {
      status,
      success: error === VALID,
      idNumber,
      error
    }
  }))
);

export { customerIdCases };
