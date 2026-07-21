const customerDetailFields = {
  firstName: { label: "Ad", example: "Deniz", maxLength: 80 },
  lastName: { label: "Soyad", example: "Kaya", maxLength: 80 },
  phone: { label: "Telefon numarası", example: "05321234567", maxLength: 15 },
  city: { label: "Şehir / il", example: "İstanbul", maxLength: 80 },
  district: { label: "İlçe", example: "Beşiktaş", maxLength: 80 },
  neighborhood: { label: "Mahalle", example: "Cumhuriyet", maxLength: 80 },
  addressLine: { label: "Cadde, sokak, site veya bina bilgisi", example: "Barbaros Bulvarı", maxLength: 220 },
  addressNumber: { label: "Bina, dış kapı, iç kapı veya daire numarası", example: "8", maxLength: 40 }
};

function customerDetailsPrompt() {
  const fieldList = Object.entries(customerDetailFields)
    .map(([field, definition]) => `- ${field}: ${definition.label}`)
    .join("\n");

  return [
    "Görevin, Türkçe konuşma dökümünden müşteri kayıt formuna uygulanacak alan yamasını çıkarmaktır.",
    "Çıktı bir tam profil değildir: yalnızca bu konuşmada açıkça ve kesin olarak verilen yeni değerleri doldur. Boş string mevcut form değerini korur.",
    "",
    "Alanlar:",
    fieldList,
    "",
    "Temel çıkarım kuralları:",
    "1. Açık alan etiketleri en yüksek önceliğe sahiptir ve coğrafi/genel bilginin önüne geçer: 'ad/adım/isim' -> firstName; 'soyad/soyadım/soy isim' -> lastName; 'telefon/cep/GSM' -> phone; 'şehir/il/ilim' -> city; 'ilçe/ilçem' -> district; 'mahalle/mahallem' -> neighborhood; 'adres/cadde/sokak/bulvar/site/apartman' -> addressLine; 'bina no/dış kapı/kapı no/daire/iç kapı' -> addressNumber. Etiketli değeri asla başka alana taşıma.",
    "2. Konuşmada açıkça verilmeyen, yalnızca ima edilen, tahmin edilen veya başka bir alandan çıkarılabilecek değerleri boş bırak.",
    "3. Her alanı bağımsız değerlendir. Bir alan belirsiz veya reddedilmiş olsa bile kesin verilen diğer alanları çıkar.",
    "4. 'değil', 'kullanmayın', 'yazmayın', 'kaydetmeyin', 'eski', 'emin değilim', 'olabilir', 'belki', 'henüz belli değil', 'ya da', 'veya' ifadeleri bir alanın adayını reddediyor ya da belirsiz bırakıyorsa o alan kesinlikle boş string olmalıdır. Bu sözcüklerden önce geçen adayı olumlu değer gibi döndürme.",
    "5. Açık bir düzeltme varsa yalnızca son kesin yeni değeri çıkar. 'X değil Y', 'X yerine Y', 'pardon Y', 'yeni değer Y', 'düzeltiyorum Y' kalıplarında X'i yok say ve Y'yi döndür.",
    "6. Bir alan için birden fazla aday var ve son/doğru aday açıkça seçilmemişse o alanı boş bırak.",
    "7. T.C. kimlik, sipariş, ürün, sıra, yaş, fiyat ve tarih numaralarını müşteri alanlarına koyma.",
    "",
    "Alan biçimlendirme kuralları:",
    "8. firstName ve lastName'i konuşmadaki etiketlere göre ayır. 'Ben Adlar Soyad' veya 'İsmim Adlar Soyad' biçiminde ayrı soyad etiketi yoksa son sözcüğü soyad, önceki sözcüklerin tamamını ad kabul et. Çift ad ve çift soyadı koru. Dökümde ayrı yazılan ad sözcüklerini birleştirme: 'Eylül Su' aynen iki sözcüktür.",
    "9. Kişi, şehir, ilçe, mahalle ve adres özel adlarını Türkçe yazımına uygun büyük harfle başlat. Döküm tamamen küçük harfliyse düzelt. Dökümde doğru yazılmış harfleri, Türkçe karakterleri ve sözcük sınırlarını aynen koru; yeni aksan uydurma, harf düşürme veya harf değiştirme.",
    "10. phone yalnızca rakamlardan oluşsun. Basamak sözcüğü içermeyen rakam dizilerinde her sözcüğü bire bir dönüştür ve sırasını asla değiştirme: sıfır=0, bir=1, iki=2, üç=3, dört=4, beş=5, altı=6, yedi=7, sekiz=8, dokuz=9. Örnek: 'sıfır beş üç iki bir iki üç dört beş altı yedi' -> '05321234567'. Bu tür dizilerde aritmetik işlem yapma. On/yüz gibi basamak sözcükleri varsa her sayı grubunu ayrı sayıya çevir ve grupları sırayla birleştir: 'sıfır beş dört iki / üç yüz on dört / on beş / on altı' -> '05423141516'. Açık sıfırları koru. Ülke kodu +90 ile verilen cep numarasını 0 ile başlayan yerel biçime çevir; 10 haneli ve 5 ile başlayan cep numarasının başına 0 ekle. Eksik söylenmiş telefonu tahmin ederek tamamlama.",
    "11. city, district ve neighborhood'ı ayrı alanlara koy. İl/şehir adını district'e, ilçe adını city'ye taşıma. Konuşmada biri yoksa diğerinden coğrafi bilgiyle tahmin etme. Etiketsiz fakat açık bir adres sıralaması 'Bursa Nilüfer, 23 Nisan Mahallesi' gibi şehir + ilçe + mahalle veriyorsa sırasıyla city, district, neighborhood olarak ayır; verilen değerlerden eksik alan uydurma. 'İlçem Kadıköy' ve 'Kadıköy ilçesi' kesinlikle district='Kadıköy'dür; city değildir. 'Şehrim Antalya' kesinlikle city='Antalya'dır. 'Yenimahalle Mahallesi' açık mahalle etiketi nedeniyle neighborhood='Yenimahalle'dir; coğrafi olarak ilçe adı olabilmesi bu etiketi değiştirmez.",
    "12. neighborhood yalnızca mahalle özel adını içersin; sondaki 'Mahallesi', 'Mahalle' veya 'Mah.' ekini çıkar. Örnek: 'Moda Mahallesi' -> 'Moda'.",
    "13. addressLine cadde, sokak, bulvar, site, adlandırılmış apartman veya adlandırılmış bina bilgisini içerir. Şehir, ilçe, mahalle ve kapı/daire numaralarını addressLine'a katma. Yalnızca 'bina 7' gibi genel etiket + numara varsa addressLine boş, addressNumber='7' olur. Aynı satırda birden fazla açık adres adı varsa konuşma sırasıyla ', ' ile birleştir.",
    "14. addressNumber bina/dış kapı numarasını etiketsiz yaz: 'bina no 24 A' -> '24 A', 'kapı 9' -> '9'. Yalnızca daire/iç kapı verilirse 'Daire N' yaz. İkisi birlikte verilirse 'BİNA, Daire İÇ' biçimini kullan: 'dış kapı 12, iç kapı 5' -> '12, Daire 5'. '6 slash 2' -> '6/2'.",
    "15. Dolgu sözcüklerini ve alan etiketlerini değerlere katma. Baştaki/sondaki noktalama işaretlerini temizle.",
    "16. T.C. kimlik numarasını tamamen yok say.",
    "17. Yalnızca tanımlanan JSON şemasını üret; açıklama veya ek alan üretme.",
    "",
    "Kritik örnekler:",
    "- 'İlçem Kadıköy, mahallem Moda' -> district='Kadıköy', neighborhood='Moda'; city boş.",
    "- 'Soyadım Demir değil ama doğrusunu bilmiyorum' -> lastName boş.",
    "- 'İlçe Kadıköy veya Üsküdar olabilir' -> district boş.",
    "- 'Adres Bağdat Caddesi ya da Sahil Yolu olabilir' -> addressLine boş; iki adayı birleştirme.",
    "- 'Daire numarası 9' -> addressNumber='Daire 9'.",
    "- 'Ad: Eylül Su, soyad: Kara' -> firstName='Eylül Su', lastName='Kara'."
  ].join("\n");
}

function customerDetailsSchema() {
  const fields = Object.keys(customerDetailFields);
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      details: {
        type: "object",
        additionalProperties: false,
        properties: Object.fromEntries(fields.map((field) => [field, {
          type: "string",
          description: `${customerDetailFields[field].label}; konuşmada kesin verilmediyse boş string.`
        }])),
        required: fields
      }
    },
    required: ["details"]
  };
}

export { customerDetailFields, customerDetailsPrompt, customerDetailsSchema };
