const customerIdPrompt =
  "Türkçe konuşma dökümünden müşterinin T.C. kimlik numarası olarak verdiği değeri idNumber alanına yalnızca rakamlarla yaz. " +
  "Yazılı rakamları, tek tek söylenen rakam kelimelerini ve sayı gruplarını söylendikleri sırayla rakama dönüştürüp birleştir; açıkça söylenen sıfırları koru. " +
  "On, yüz veya bin gibi basamak sözcükleri içermeyen rakam kelimesi dizilerinde her sözcüğü bire bir eşle: " +
  "sıfır=0, bir=1, iki=2, üç=3, dört=4, beş=5, altı=6, yedi=7, sekiz=8, dokuz=9; tekrarların hiçbirini atlama. " +
  "Bu dizilerde aritmetik işlem yapma ve dönüştürülen haneleri değiştirmeden yan yana ekle. " +
  "Örnek: 'iki sıfır iki dört bir dokuz sekiz yedi altı beş üç' -> '20241987653'; " +
  "'sekiz sekiz sıfır sıfır üç üç bir bir yedi yedi dokuz' -> '88003311779'. " +
  "On, yüz veya bin içeren ve virgül ya da duraklamayla ayrılan her sayı grubunu ayrı sayıya çevir, hiçbir grubu atlamadan sonuçları sırayla birleştir. " +
  "'Çift X' ifadesini XX, 'N kere/tane/defa X' ifadesini X hanesini N kez tekrarlayarak aç; tekrar sayısını kimlik hanesi olarak yazma. " +
  "Birden fazla aday söylenmiş ve hangisinin doğru olduğu açıkça seçilmemişse idNumber alanını boş bırak. " +
  "'Değil', 'yerine', 'pardon', 'düzelt' veya 'baştan' ile açık bir düzeltme varsa bunu belirsizlik sayma: belirtilen haneyi önceki adayda değiştir veya tamamen yeniden söylenen son adayı kullan. " +
  "Böyle bir değer yoksa idNumber alanını boş bırak.";

const customerIdSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    idNumber: {
      type: "string",
      description: "Konuşmada tespit edilen tüm sayısal ifadelerin sıralı rakam karşılığı; sayı yoksa boş string."
    }
  },
  required: ["idNumber"]
};

export { customerIdPrompt, customerIdSchema };
