import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Keyboard,
  Mic,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Search,
  Tag,
  Users,
  UserPlus,
  X
} from "lucide-react";
import "./styles.css";

const products = [
  {
    id: "p1",
    code: "TV-SAM-55CU7000",
    name: 'Samsung UE55CU7000 55" 4K Crystal UHD TV',
    category: "Televizyon",
    brand: "Samsung",
    model: "UE55CU7000",
    specs: ['55"', "4K", "Crystal UHD", "Smart TV"],
    price: 28499,
    stock: 14
  },
  {
    id: "p2",
    code: "TV-SAM-55Q70C",
    name: 'Samsung QE55Q70C 55" QLED 4K TV',
    category: "Televizyon",
    brand: "Samsung",
    model: "QE55Q70C",
    specs: ['55"', "QLED", "4K", "120 Hz"],
    price: 38999,
    stock: 5
  },
  {
    id: "p3",
    code: "TV-LG-65C3",
    name: 'LG OLED65C34LA 65" OLED evo TV',
    category: "Televizyon",
    brand: "LG",
    model: "OLED65C34LA",
    specs: ['65"', "OLED", "4K", "WebOS"],
    price: 72999,
    stock: 3
  },
  {
    id: "p4",
    code: "TV-VES-50UA9630",
    name: 'Vestel 50UA9630 50" 4K Smart TV',
    category: "Televizyon",
    brand: "Vestel",
    model: "50UA9630",
    specs: ['50"', "4K", "Smart TV"],
    price: 19999,
    stock: 21
  },
  {
    id: "p5",
    code: "WM-BOS-WGG244A0TR",
    name: "Bosch WGG244A0TR Serie 6 9 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Bosch",
    model: "WGG244A0TR",
    specs: ["9 kg", "Serie 6", "1400 devir"],
    price: 31499,
    stock: 7
  },
  {
    id: "p6",
    code: "WM-BOS-WGA252X0TR",
    name: "Bosch WGA252X0TR Serie 4 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Bosch",
    model: "WGA252X0TR",
    specs: ["10 kg", "Serie 4", "1200 devir"],
    price: 26999,
    stock: 11
  },
  {
    id: "p7",
    code: "WM-ARC-10120M",
    name: "Arçelik 10120 M 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "10120 M",
    specs: ["10 kg", "1200 devir", "Buharlı yıkama"],
    price: 24999,
    stock: 8
  },
  {
    id: "p8",
    code: "TV-BEK-50B880B",
    name: 'Beko B50 B 880 B 50" 4K Smart TV',
    category: "Televizyon",
    brand: "Beko",
    model: "B50 B 880 B",
    specs: ['50"', "4K", "Smart TV", "HDR"],
    price: 21499,
    stock: 16
  },
  {
    id: "p9",
    code: "TV-BEK-55B970B",
    name: 'Beko B55 B 970 B 55" QLED Google TV',
    category: "Televizyon",
    brand: "Beko",
    model: "B55 B 970 B",
    specs: ['55"', "QLED", "4K", "Google TV"],
    price: 32999,
    stock: 10
  },
  {
    id: "p10",
    code: "TV-BEK-65B990B",
    name: 'Beko B65 B 990 B 65" QLED 4K TV',
    category: "Televizyon",
    brand: "Beko",
    model: "B65 B 990 B",
    specs: ['65"', "QLED", "4K", "Dolby Vision"],
    price: 45999,
    stock: 6
  },
  {
    id: "p11",
    code: "TV-BEK-43B670B",
    name: 'Beko B43 B 670 B 43" Full HD Smart TV',
    category: "Televizyon",
    brand: "Beko",
    model: "B43 B 670 B",
    specs: ['43"', "Full HD", "Smart TV"],
    price: 14999,
    stock: 18
  },
  {
    id: "p12",
    code: "WM-BEK-CM10140",
    name: "Beko CM 10140 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Beko",
    model: "CM 10140",
    specs: ["10 kg", "1400 devir", "Buharlı yıkama"],
    price: 27999,
    stock: 9
  },
  {
    id: "p13",
    code: "WM-BEK-CM9100",
    name: "Beko CM 9100 9 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Beko",
    model: "CM 9100",
    specs: ["9 kg", "1000 devir", "Hızlı program"],
    price: 20999,
    stock: 14
  },
  {
    id: "p14",
    code: "WM-BEK-CM8120",
    name: "Beko CM 8120 8 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Beko",
    model: "CM 8120",
    specs: ["8 kg", "1200 devir", "Inverter motor"],
    price: 18999,
    stock: 17
  },
  {
    id: "p15",
    code: "WM-BEK-CM12140",
    name: "Beko CM 12140 12 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Beko",
    model: "CM 12140",
    specs: ["12 kg", "1400 devir", "Büyük aile"],
    price: 32999,
    stock: 5
  },
  {
    id: "p16",
    code: "DW-BEK-BM6046",
    name: "Beko BM 6046 6 Programlı Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Beko",
    model: "BM 6046",
    specs: ["6 program", "14 kişilik", "AquaIntense"],
    price: 21999,
    stock: 12
  },
  {
    id: "p17",
    code: "DW-BEK-BM4044",
    name: "Beko BM 4044 4 Programlı Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Beko",
    model: "BM 4044",
    specs: ["4 program", "13 kişilik", "Yarım yük"],
    price: 16999,
    stock: 20
  },
  {
    id: "p18",
    code: "DW-BEK-BM6047I",
    name: "Beko BM 6047 I Ankastre Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Beko",
    model: "BM 6047 I",
    specs: ["6 program", "Ankastre", "Sessiz çalışma"],
    price: 24999,
    stock: 8
  },
  {
    id: "p19",
    code: "RF-BEK-RDNT470",
    name: "Beko RDNT 470 I No Frost Buzdolabı",
    category: "Buzdolabı",
    brand: "Beko",
    model: "RDNT 470 I",
    specs: ["No Frost", "470 L", "Inox"],
    price: 36499,
    stock: 7
  },
  {
    id: "p20",
    code: "RF-BEK-RCNA406",
    name: "Beko RCNA 406 E30ZXBN Kombi No Frost Buzdolabı",
    category: "Buzdolabı",
    brand: "Beko",
    model: "RCNA 406 E30ZXBN",
    specs: ["Kombi", "No Frost", "406 L"],
    price: 31999,
    stock: 10
  },
  {
    id: "p21",
    code: "RF-BEK-RCSA300",
    name: "Beko RCSA 300 K30WN Statik Buzdolabı",
    category: "Buzdolabı",
    brand: "Beko",
    model: "RCSA 300 K30WN",
    specs: ["Statik", "300 L", "Beyaz"],
    price: 20999,
    stock: 15
  },
  {
    id: "p22",
    code: "RF-BEK-RFNE270",
    name: "Beko RFNE 270 E23W Derin Dondurucu",
    category: "Derin dondurucu",
    brand: "Beko",
    model: "RFNE 270 E23W",
    specs: ["270 L", "No Frost", "Çekmeceli"],
    price: 23999,
    stock: 9
  },
  {
    id: "p23",
    code: "DR-BEK-KM90",
    name: "Beko KM 90 9 kg Isı Pompalı Kurutma Makinesi",
    category: "Kurutma makinesi",
    brand: "Beko",
    model: "KM 90",
    specs: ["9 kg", "Isı pompalı", "Sensörlü kurutma"],
    price: 28999,
    stock: 11
  },
  {
    id: "p24",
    code: "DR-BEK-KM80",
    name: "Beko KM 80 8 kg Kurutma Makinesi",
    category: "Kurutma makinesi",
    brand: "Beko",
    model: "KM 80",
    specs: ["8 kg", "Isı pompalı", "15 program"],
    price: 24999,
    stock: 13
  },
  {
    id: "p25",
    code: "AC-BEK-31225",
    name: "Beko 31225 A Ekolojik Inverter Klima",
    category: "Klima",
    brand: "Beko",
    model: "31225 A",
    specs: ["12000 BTU", "Inverter", "A++"],
    price: 28999,
    stock: 10
  },
  {
    id: "p26",
    code: "AC-BEK-51225",
    name: "Beko 51225 A Ekolojik Inverter Klima",
    category: "Klima",
    brand: "Beko",
    model: "51225 A",
    specs: ["18000 BTU", "Inverter", "A++"],
    price: 39999,
    stock: 6
  },
  {
    id: "p27",
    code: "OV-BEK-BIM25300",
    name: "Beko BIM 25300 X Ankastre Fırın",
    category: "Ankastre fırın",
    brand: "Beko",
    model: "BIM 25300 X",
    specs: ["72 L", "Multifonksiyon", "Inox"],
    price: 15999,
    stock: 14
  },
  {
    id: "p28",
    code: "OV-BEK-BFC320",
    name: "Beko BFC 320 B Mini Fırın",
    category: "Fırın",
    brand: "Beko",
    model: "BFC 320 B",
    specs: ["32 L", "Turbo", "Siyah"],
    price: 4999,
    stock: 24
  },
  {
    id: "p29",
    code: "CO-BEK-HIZG64120",
    name: "Beko HIZG 64120 SX Ankastre Ocak",
    category: "Ankastre ocak",
    brand: "Beko",
    model: "HIZG 64120 SX",
    specs: ["4 göz", "Gazlı", "Inox"],
    price: 8999,
    stock: 18
  },
  {
    id: "p30",
    code: "VAC-BEK-VCC34818",
    name: "Beko VCC 34818 Toz Torbasız Süpürge",
    category: "Süpürge",
    brand: "Beko",
    model: "VCC 34818",
    specs: ["Toz torbasız", "800 W", "HEPA filtre"],
    price: 5499,
    stock: 26
  },
  {
    id: "p31",
    code: "COF-BEK-TKM8961",
    name: "Beko TKM 8961 Telve Türk Kahvesi Makinesi",
    category: "Kahve makinesi",
    brand: "Beko",
    model: "TKM 8961",
    specs: ["Çift cezve", "Otomatik", "Telve"],
    price: 6999,
    stock: 21
  },
  {
    id: "p32",
    code: "BL-BEK-BKK2154",
    name: "Beko BKK 2154 Blender Seti",
    category: "Blender",
    brand: "Beko",
    model: "BKK 2154",
    specs: ["1000 W", "Doğrayıcı", "Çırpıcı"],
    price: 3499,
    stock: 32
  },
  {
    id: "p33",
    code: "TV-ARC-A43C685B",
    name: 'Arçelik A43 C 685 B 43" Full HD Smart TV',
    category: "Televizyon",
    brand: "Arçelik",
    model: "A43 C 685 B",
    specs: ['43"', "Full HD", "Smart TV"],
    price: 15999,
    stock: 15
  },
  {
    id: "p34",
    code: "TV-ARC-A50C795B",
    name: 'Arçelik A50 C 795 B 50" 4K Smart TV',
    category: "Televizyon",
    brand: "Arçelik",
    model: "A50 C 795 B",
    specs: ['50"', "4K", "Smart TV", "HDR"],
    price: 22999,
    stock: 12
  },
  {
    id: "p35",
    code: "TV-ARC-A55C985B",
    name: 'Arçelik A55 C 985 B 55" QLED Google TV',
    category: "Televizyon",
    brand: "Arçelik",
    model: "A55 C 985 B",
    specs: ['55"', "QLED", "4K", "Google TV"],
    price: 34999,
    stock: 9
  },
  {
    id: "p36",
    code: "TV-ARC-A65C985B",
    name: 'Arçelik A65 C 985 B 65" QLED 4K TV',
    category: "Televizyon",
    brand: "Arçelik",
    model: "A65 C 985 B",
    specs: ['65"', "QLED", "4K", "Dolby Audio"],
    price: 46999,
    stock: 6
  },
  {
    id: "p37",
    code: "WM-ARC-9100M",
    name: "Arçelik 9100 M 9 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "9100 M",
    specs: ["9 kg", "1000 devir", "Hızlı yıkama"],
    price: 21999,
    stock: 14
  },
  {
    id: "p38",
    code: "WM-ARC-10140PM",
    name: "Arçelik 10140 PM 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "10140 PM",
    specs: ["10 kg", "1400 devir", "Buharlı yıkama"],
    price: 28999,
    stock: 9
  },
  {
    id: "p39",
    code: "WM-ARC-8120M",
    name: "Arçelik 8120 M 8 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "8120 M",
    specs: ["8 kg", "1200 devir", "Inverter motor"],
    price: 19999,
    stock: 17
  },
  {
    id: "p40",
    code: "WM-ARC-12140PM",
    name: "Arçelik 12140 PM 12 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "12140 PM",
    specs: ["12 kg", "1400 devir", "Büyük tambur"],
    price: 33999,
    stock: 5
  },
  {
    id: "p41",
    code: "DW-ARC-6144",
    name: "Arçelik 6144 6 Programlı Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Arçelik",
    model: "6144",
    specs: ["6 program", "14 kişilik", "Ekstra kurutma"],
    price: 22999,
    stock: 11
  },
  {
    id: "p42",
    code: "DW-ARC-6244",
    name: "Arçelik 6244 I Ankastre Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Arçelik",
    model: "6244 I",
    specs: ["6 program", "Ankastre", "Sessiz çalışma"],
    price: 25999,
    stock: 8
  },
  {
    id: "p43",
    code: "DW-ARC-6384",
    name: "Arçelik 6384 8 Programlı Bulaşık Makinesi",
    category: "Bulaşık makinesi",
    brand: "Arçelik",
    model: "6384",
    specs: ["8 program", "15 kişilik", "Otomatik kapı"],
    price: 31999,
    stock: 6
  },
  {
    id: "p44",
    code: "RF-ARC-270482",
    name: "Arçelik 270482 MI No Frost Buzdolabı",
    category: "Buzdolabı",
    brand: "Arçelik",
    model: "270482 MI",
    specs: ["No Frost", "482 L", "Inox"],
    price: 38999,
    stock: 7
  },
  {
    id: "p45",
    code: "RF-ARC-570505",
    name: "Arçelik 570505 MB Kombi No Frost Buzdolabı",
    category: "Buzdolabı",
    brand: "Arçelik",
    model: "570505 MB",
    specs: ["Kombi", "No Frost", "505 L"],
    price: 42999,
    stock: 5
  },
  {
    id: "p46",
    code: "RF-ARC-2476CEI",
    name: "Arçelik 2476 CEI Çift Kapılı Buzdolabı",
    category: "Buzdolabı",
    brand: "Arçelik",
    model: "2476 CEI",
    specs: ["Çift kapılı", "Statik", "Inox"],
    price: 23999,
    stock: 12
  },
  {
    id: "p47",
    code: "FR-ARC-270531",
    name: "Arçelik 270531 EI Derin Dondurucu",
    category: "Derin dondurucu",
    brand: "Arçelik",
    model: "270531 EI",
    specs: ["270 L", "No Frost", "Çekmeceli"],
    price: 24999,
    stock: 8
  },
  {
    id: "p48",
    code: "DR-ARC-900KM",
    name: "Arçelik 900 KM 9 kg Kurutma Makinesi",
    category: "Kurutma makinesi",
    brand: "Arçelik",
    model: "900 KM",
    specs: ["9 kg", "Isı pompalı", "Sensörlü kurutma"],
    price: 29999,
    stock: 10
  },
  {
    id: "p49",
    code: "DR-ARC-800KM",
    name: "Arçelik 800 KM 8 kg Kurutma Makinesi",
    category: "Kurutma makinesi",
    brand: "Arçelik",
    model: "800 KM",
    specs: ["8 kg", "Isı pompalı", "15 program"],
    price: 25999,
    stock: 13
  },
  {
    id: "p50",
    code: "AC-ARC-12325",
    name: "Arçelik 12325 Ekolojik Inverter Klima",
    category: "Klima",
    brand: "Arçelik",
    model: "12325",
    specs: ["12000 BTU", "Inverter", "A++"],
    price: 29999,
    stock: 9
  },
  {
    id: "p51",
    code: "AC-ARC-18325",
    name: "Arçelik 18325 Ekolojik Inverter Klima",
    category: "Klima",
    brand: "Arçelik",
    model: "18325",
    specs: ["18000 BTU", "Inverter", "A++"],
    price: 41499,
    stock: 6
  },
  {
    id: "p52",
    code: "OV-ARC-9549CB",
    name: "Arçelik 9549 CB Ankastre Fırın",
    category: "Ankastre fırın",
    brand: "Arçelik",
    model: "9549 CB",
    specs: ["72 L", "Multifonksiyon", "Siyah cam"],
    price: 16999,
    stock: 13
  },
  {
    id: "p53",
    code: "OV-ARC-9621YB",
    name: "Arçelik 9621 YB Buharlı Ankastre Fırın",
    category: "Ankastre fırın",
    brand: "Arçelik",
    model: "9621 YB",
    specs: ["72 L", "Buharlı", "Teleskopik ray"],
    price: 22999,
    stock: 7
  },
  {
    id: "p54",
    code: "CO-ARC-OCDT651",
    name: "Arçelik OCD T 651 ES Ankastre Ocak",
    category: "Ankastre ocak",
    brand: "Arçelik",
    model: "OCD T 651 ES",
    specs: ["4 göz", "Gazlı", "Emaye ızgara"],
    price: 9499,
    stock: 16
  },
  {
    id: "p55",
    code: "VAC-ARC-S4240",
    name: "Arçelik S 4240 Toz Torbasız Süpürge",
    category: "Süpürge",
    brand: "Arçelik",
    model: "S 4240",
    specs: ["Toz torbasız", "800 W", "HEPA filtre"],
    price: 5999,
    stock: 24
  },
  {
    id: "p56",
    code: "COF-ARC-TKM9961",
    name: "Arçelik TKM 9961 Telve Türk Kahvesi Makinesi",
    category: "Kahve makinesi",
    brand: "Arçelik",
    model: "TKM 9961",
    specs: ["Çift cezve", "Otomatik", "Telve"],
    price: 7499,
    stock: 19
  },
  {
    id: "p57",
    code: "BL-ARC-K8140",
    name: "Arçelik K 8140 Blender Seti",
    category: "Blender",
    brand: "Arçelik",
    model: "K 8140",
    specs: ["1000 W", "Doğrayıcı", "Çırpıcı"],
    price: 3699,
    stock: 28
  }
];

const seedCustomers = [
  {
    idNumber: "12345678910",
    firstName: "Ayşe",
    lastName: "Yılmaz",
    phone: "05321234567",
    city: "İstanbul",
    state: "Kadıköy",
    neighborhood: "Moda",
    addressLine: "Bağdat Caddesi",
    addressNumber: "42"
  }
];

const ordinals = {
  birinci: 1,
  bir: 1,
  "1": 1,
  ikinci: 2,
  iki: 2,
  "2": 2,
  üçüncü: 3,
  üç: 3,
  "3": 3,
  dördüncü: 4,
  dört: 4,
  "4": 4
};

function normalize(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/ç/g, "c")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o");
}

function formatPrice(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function getTerminalId() {
  const stored = localStorage.getItem("salesTerminalId");
  if (stored) return stored;
  const id = window.crypto?.randomUUID?.() || `terminal-${Date.now()}`;
  localStorage.setItem("salesTerminalId", id);
  return id;
}

const transcriptionModeIds = new Set(["browser", "local", "openai"]);

function loadTranscriptionMode() {
  const stored = localStorage.getItem("salesTranscriptionMode");
  return transcriptionModeIds.has(stored) ? stored : "browser";
}

function maskId(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length < 4) return digits;
  return `${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

function formatPhoneNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 11) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
  if (digits.length === 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
  return value || "";
}

function formatRecordingTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function loadCustomers() {
  const stored = localStorage.getItem("customers");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.map(normalizeCustomerProfile).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  const seeded = seedCustomers.map(normalizeCustomerProfile).filter(Boolean);
  localStorage.setItem("customers", JSON.stringify(seeded));
  return seeded;
}

function saveCustomers(customers) {
  const normalized = Array.isArray(customers) ? customers.map(normalizeCustomerProfile).filter(Boolean) : [];
  localStorage.setItem("customers", JSON.stringify(normalized));
}

function loadDealerCustomerIds() {
  const stored = localStorage.getItem("dealerCustomerIds");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed.map((value) => String(value).replace(/\D/g, "").slice(0, 11)).filter(Boolean);
    } catch {
      return [];
    }
  }
  const seededIds = seedCustomers.map((customer) => customer.idNumber).filter(Boolean);
  localStorage.setItem("dealerCustomerIds", JSON.stringify(seededIds));
  return seededIds;
}

function saveDealerCustomerIds(ids) {
  const uniqueIds = [...new Set(ids.map((value) => String(value).replace(/\D/g, "").slice(0, 11)).filter(Boolean))];
  localStorage.setItem("dealerCustomerIds", JSON.stringify(uniqueIds));
  return uniqueIds;
}

function markDealerCustomer(idNumber) {
  const id = String(idNumber || "").replace(/\D/g, "").slice(0, 11);
  if (id.length !== 11) return loadDealerCustomerIds();
  return saveDealerCustomerIds([...loadDealerCustomerIds(), id]);
}

async function fetchCustomerProfiles() {
  const response = await fetch("/api/customers");
  if (!response.ok) throw new Error("Müşteri listesi alınamadı.");
  const customers = await response.json();
  return Array.isArray(customers) ? customers.map(normalizeCustomerProfile).filter(Boolean) : [];
}

async function fetchCustomerProfile(idNumber) {
  const response = await fetch(`/api/customers/${encodeURIComponent(idNumber)}`);
  if (!response.ok) return null;
  return normalizeCustomerProfile(await response.json());
}

async function createCustomerProfile(customer) {
  const response = await fetch("/api/customers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(customer)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "Müşteri profili oluşturulamadı.");
  }
  return normalizeCustomerProfile(await response.json());
}

function sanitizeCustomLabelProduct(value = {}) {
  const name = String(value.name || "").trim().slice(0, 180);
  const code = String(value.code || "").trim().toLocaleUpperCase("tr-TR").slice(0, 80);
  const category = String(value.category || "").trim().slice(0, 80);
  const brand = String(value.brand || "").trim().slice(0, 80);
  const model = String(value.model || "").trim().slice(0, 80);
  const price = roundMoney(value.price);
  if (!name || !code || !category || !brand || !model || !price) return null;
  return {
    id: String(value.id || `custom-${Date.now()}`).replace(/[^a-zA-Z0-9-]/g, "-"),
    code,
    name,
    category,
    brand,
    model,
    specs: String(value.specs || "")
      .split(/[,\n]+/)
      .map((spec) => spec.trim())
      .filter(Boolean)
      .slice(0, 6),
    price,
    stock: roundMoney(value.stock)
  };
}

function loadCustomLabelProducts() {
  try {
    const parsed = JSON.parse(localStorage.getItem("customLabelProducts") || "[]");
    return Array.isArray(parsed) ? parsed.map(sanitizeCustomLabelProduct).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function saveCustomLabelProducts(items) {
  const productsToSave = Array.isArray(items) ? items.map(sanitizeCustomLabelProduct).filter(Boolean) : [];
  localStorage.setItem("customLabelProducts", JSON.stringify(productsToSave));
  return productsToSave;
}

const discountOptions = [
  { id: "discount-5", label: "%5 indirim", percent: -5 },
  { id: "discount-10", label: "%10 indirim", percent: -10 },
  { id: "discount-15", label: "%15 indirim", percent: -15 },
  { id: "discount-20", label: "%20 indirim", percent: -20 }
];

const increaseOptions = [
  { id: "increase-5", label: "+%5 artış", percent: 5 },
  { id: "increase-10", label: "+%10 artış", percent: 10 },
  { id: "increase-15", label: "+%15 artış", percent: 15 },
  { id: "increase-20", label: "+%20 artış", percent: 20 }
];

const labelSizePresets = [
  { id: "small", label: "Küçük", meta: '2.13\" · 250 × 122 px', width: 250, height: 122 },
  { id: "medium", label: "Orta", meta: '2.9\" · 296 × 128 px', width: 296, height: 128 },
  { id: "large", label: "Büyük", meta: '4.2\" · 400 × 300 px', width: 400, height: 300 }
];

function roundMoney(value) {
  const numeric = Number(String(value || "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
}

const defaultInstallmentMonths = [3, 6, 9];

function installmentAmount(price, months) {
  const amount = roundMoney(price);
  const count = Math.max(1, roundMoney(months));
  return Math.ceil(amount / count);
}

function buildInstallmentPlans(price, months = defaultInstallmentMonths) {
  return months.map((count) => ({
    id: `plan-${count}`,
    months: count,
    amount: installmentAmount(price, count)
  }));
}

function normalizeInstallmentPlans(template, salePrice) {
  const source = Array.isArray(template?.installments) && template.installments.length
    ? template.installments
    : defaultInstallmentMonths.map((months) => ({
        id: `plan-${months}`,
        months,
        amount: template?.[`installment${months}`]
      }));

  const normalized = source
    .map((plan, index) => {
      const months = Math.max(1, roundMoney(plan?.months || defaultInstallmentMonths[index] || 1));
      return {
        id: String(plan?.id || `plan-${months}-${index}`),
        months,
        amount: roundMoney(plan?.amount || installmentAmount(salePrice, months))
      };
    })
    .filter((plan) => plan.months > 0);

  return normalized.length ? normalized : buildInstallmentPlans(salePrice);
}

function recalculateInstallmentPlans(installments, salePrice) {
  return normalizeInstallmentPlans({ installments }, salePrice).map((plan) => ({
    ...plan,
    amount: installmentAmount(salePrice, plan.months)
  }));
}

function installmentLegacyFields(installments) {
  const legacy = {};
  for (const count of defaultInstallmentMonths) {
    const match = installments.find((plan) => plan.months === count);
    legacy[`installment${count}`] = match ? match.amount : installmentAmount(0, count);
  }
  return legacy;
}

function withInstallments(template, installments) {
  return {
    ...template,
    installments,
    ...installmentLegacyFields(installments)
  };
}

function withRecalculatedInstallments(template, salePrice) {
  return withInstallments(
    { ...template, salePrice },
    recalculateInstallmentPlans(template.installments, salePrice)
  );
}

function getLabelSizePreset(id) {
  return labelSizePresets.find((preset) => preset.id === id) || labelSizePresets[1];
}

function buildDefaultLabelTemplate(product) {
  const listPrice = roundMoney(product.price);
  const installments = buildInstallmentPlans(listPrice);
  return {
    productId: product.id,
    productName: product.name,
    code: product.code,
    title: "",
    subtitle: `${product.category} · ${product.model}`,
    badge: "",
    sizePresetId: "medium",
    listPrice,
    salePrice: listPrice,
    note: "Taksit seçenekleri geçerlidir.",
    adjustmentId: "none",
    installments,
    ...installmentLegacyFields(installments)
  };
}

function normalizeLabelTemplate(template, product) {
  const fallback = buildDefaultLabelTemplate(product);
  const salePrice = roundMoney(template?.salePrice ?? template?.price ?? fallback.salePrice);
  const listPrice = roundMoney(template?.listPrice ?? fallback.listPrice);
  const installments = normalizeInstallmentPlans(template, salePrice);
  const note =
    template?.note === "3, 6 ve 9 taksit seçenekleri geçerlidir."
      ? fallback.note
      : template?.note ?? fallback.note;

  return {
    ...fallback,
    ...template,
    productId: product.id,
    productName: template?.productName || product.name,
    code: template?.code || product.code,
    title: template?.title || "",
    subtitle: template?.subtitle || fallback.subtitle,
    badge: template?.badge || "",
    sizePresetId: template?.sizePresetId || fallback.sizePresetId,
    note,
    listPrice,
    salePrice,
    installments,
    ...installmentLegacyFields(installments),
    adjustmentId: template?.adjustmentId || "none"
  };
}

function loadLabelTemplates() {
  try {
    return JSON.parse(localStorage.getItem("productLabelTemplates") || "{}");
  } catch {
    return {};
  }
}

function saveLabelTemplates(templates) {
  localStorage.setItem("productLabelTemplates", JSON.stringify(templates));
}

function getAdjustmentOption(id) {
  return [...discountOptions, ...increaseOptions].find((option) => option.id === id) || null;
}

function applyAdjustment(listPrice, percent) {
  return roundMoney(roundMoney(listPrice) * (1 + percent / 100));
}

function scoreProduct(product, command) {
  const source = normalize(
    [
      product.code,
      product.name,
      product.category,
      product.brand,
      product.model,
      ...product.specs
    ].join(" ")
  );
  const normalizedCommand = normalize(command);
  let score = 0;

  if (normalizedCommand.includes(normalize(product.code))) score += 80;
  if (normalizedCommand.includes(normalize(product.model))) score += 55;
  if (normalizedCommand.includes(normalize(product.brand))) score += 18;
  const categoryAliases = {
    "Televizyon": ["televizyon", "tv"],
    "Çamaşır makinesi": ["camasir", "camasir makinesi"],
    "Bulaşık makinesi": ["bulasik", "bulasik makinesi"],
    "Buzdolabı": ["buzdolabi", "buz dolabi"],
    "Derin dondurucu": ["dondurucu", "derin dondurucu"],
    "Kurutma makinesi": ["kurutma", "kurutma makinesi"],
    "Klima": ["klima"],
    "Ankastre fırın": ["ankastre firin", "firin"],
    "Fırın": ["firin"],
    "Ankastre ocak": ["ankastre ocak", "ocak"],
    "Süpürge": ["supurge"],
    "Kahve makinesi": ["kahve", "kahve makinesi"],
    "Blender": ["blender"]
  };
  if ((categoryAliases[product.category] || []).some((alias) => normalizedCommand.includes(alias))) score += 12;

  const terms = normalizedCommand
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !["urun", "kodu", "olan", "ekle", "sec"].includes(term));

  for (const term of terms) {
    if (source.includes(term)) score += term.length > 3 ? 7 : 3;
  }

  return score;
}

function findProducts(command) {
  return products
    .map((product) => ({ product, score: scoreProduct(product, command) }))
    .filter((item) => item.score > 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function productCatalogForInterpretation() {
  return products.map((product) => ({
    code: product.code,
    name: product.name,
    category: product.category,
    brand: product.brand,
    model: product.model,
    specs: product.specs
  }));
}

function exactProductFromCommand(command) {
  const normalizedCommand = normalize(command);
  return products.find((product) => normalizedCommand.includes(normalize(product.code)));
}

function productByCode(code) {
  if (!code) return null;
  return products.find((product) => normalize(product.code) === normalize(code)) || null;
}

function parseSelection(command) {
  const normalized = normalize(command);
  for (const [word, number] of Object.entries(ordinals)) {
    if (new RegExp(`(^|\\s)${word}(\\s|$)`).test(normalized)) return number;
  }
  return null;
}

function extractCustomerId(text) {
  const numericId = text.match(/\b\d{11}\b/)?.[0];
  if (numericId) return numericId;

  const digitWords = {
    sifir: "0",
    sıfır: "0",
    bir: "1",
    iki: "2",
    uc: "3",
    üç: "3",
    dort: "4",
    dört: "4",
    bes: "5",
    beş: "5",
    alti: "6",
    altı: "6",
    yedi: "7",
    sekiz: "8",
    dokuz: "9"
  };

  const tokens = normalize(text)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const digits = [];

  for (const token of tokens) {
    if (/^\d$/.test(token)) {
      digits.push(token);
    } else if (digitWords[token]) {
      digits.push(digitWords[token]);
    } else if (digits.length && digits.length < 11) {
      digits.length = 0;
    }

    if (digits.length === 11) return digits.join("");
  }

  return text.replace(/\D/g, "").slice(0, 11);
}

function cleanCustomerField(value) {
  return String(value || "")
    .replace(/^[,.:;\s-]+|[,.:;\s-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitCustomerName(value) {
  const parts = cleanCustomerField(value).split(/\s+/).filter(Boolean);
  if (!parts.length) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" ")
  };
}

function sanitizePhoneNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("5")) return `0${digits}`;
  if (digits.length === 12 && digits.startsWith("90")) return `0${digits.slice(2)}`;
  return digits.slice(0, 15);
}

function formatCustomerAddress(customer) {
  return [
    cleanCustomerField(customer.addressLine),
    cleanCustomerField(customer.addressNumber) ? `No: ${cleanCustomerField(customer.addressNumber)}` : "",
    cleanCustomerField(customer.neighborhood) ? `${cleanCustomerField(customer.neighborhood)} Mah.` : "",
    cleanCustomerField(customer.state),
    cleanCustomerField(customer.city)
  ]
    .filter(Boolean)
    .join(", ");
}

function normalizeCustomerProfile(value = {}) {
  if (!value) return null;
  const legacyName = cleanCustomerField(value.name);
  const legacyAddress = cleanCustomerField(value.address);
  const legacyNameParts = splitCustomerName(legacyName);
  const customer = {
    idNumber: String(value.idNumber || "").replace(/\D/g, "").slice(0, 11),
    firstName: cleanCustomerField(value.firstName) || legacyNameParts.firstName,
    lastName: cleanCustomerField(value.lastName) || legacyNameParts.lastName,
    phone: sanitizePhoneNumber(value.phone),
    city: cleanCustomerField(value.city),
    state: cleanCustomerField(value.state),
    neighborhood: cleanCustomerField(value.neighborhood),
    addressLine: cleanCustomerField(value.addressLine) || legacyAddress,
    addressNumber: cleanCustomerField(value.addressNumber)
  };

  customer.name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || legacyName;
  customer.address = formatCustomerAddress(customer) || legacyAddress;
  return customer.idNumber || customer.name || customer.address ? customer : null;
}

function customerDisplayName(customer) {
  return normalizeCustomerProfile(customer)?.name || "Müşteri";
}

function customerDisplayAddress(customer) {
  return normalizeCustomerProfile(customer)?.address || "";
}

function customerFormComplete(customer) {
  const profile = normalizeCustomerProfile(customer);
  return Boolean(
    profile &&
      profile.idNumber.length === 11 &&
      profile.firstName &&
      profile.lastName &&
      sanitizePhoneNumber(profile.phone).length >= 10 &&
      profile.city &&
      profile.state &&
      profile.neighborhood &&
      profile.addressLine &&
      profile.addressNumber
  );
}

function emptyCustomerDetails() {
  return {
    idNumber: "",
    firstName: "",
    lastName: "",
    phone: "",
    city: "",
    state: "",
    neighborhood: "",
    addressLine: "",
    addressNumber: "",
    name: "",
    address: ""
  };
}

function extractCustomerPhone(text) {
  const source = String(text || "");
  const markedPhone = source.match(/\b(?:telefon|tel|gsm)\s*(?:numarası|numarasi|no)?\s*[:：-]?\s*((?:\+?90[\s.-]*)?0?5(?:[\s.-]*\d){9})/iu);
  const loosePhone = source.match(/(?:^|[^\d])((?:\+?90[\s.-]*)?0?5(?:[\s.-]*\d){9})(?!\d)/u);
  return sanitizePhoneNumber(markedPhone?.[1] || loosePhone?.[1]);
}

function extractMarkedCustomerField(text, marker) {
  const stopMarkers =
    "(?:t\\.?\\s*c\\.?|tc|kimlik|ad\\s+soyad|adım|adim|ad|soyad|telefon|tel|gsm|şehir|sehir|ilçe|ilce|state|mahalle|mahallesi|adres\\s+satırı|adres\\s+satiri|adres|no|numara|kapı|kapi)";
  const match = String(text || "").match(
    new RegExp(`(?:^|[\\s,;])(?:${marker})\\s*(?:[:：-]?\\s*)(.+?)(?=\\s*(?:[,;]|\\b${stopMarkers}\\b)|$)`, "iu")
  );
  return cleanCustomerField(match?.[1]);
}

function stripCustomerIdentity(value, idNumber = "") {
  let next = String(value || "");
  const digitWord = "(?:sıfır|sifir|bir|iki|üç|uc|dört|dort|beş|bes|altı|alti|yedi|sekiz|dokuz)";
  const spokenId = `(?:(?:\\d|${digitWord})\\s*){11}`;
  const idMarker = "(?:t\\.?\\s*c\\.?|tc|kimlik)";

  next = next.replace(new RegExp(`\\b${idMarker}\\s*(?:kimlik)?\\s*(?:numarası|numarasi|numaram|no)?\\s+${spokenId}`, "giu"), " ");
  if (idNumber) next = next.replace(new RegExp(idNumber.split("").join("\\s*"), "g"), " ");
  next = next.replace(/\b\d{11}\b/g, " ");
  next = next.replace(/\b(?:t\.?\s*c\.?|tc)\s*(?:kimlik)?\s*(?:numarası|numarasi|numaram|no)?\b/giu, " ");
  next = next.replace(/\bkimlik\s*(?:numarası|numarasi|numaram|no)?\b/giu, " ");
  return cleanCustomerField(next);
}

function parseCustomerDetails(text) {
  const cleaned = cleanCustomerField(text);
  if (!cleaned) return emptyCustomerDetails();

  const idNumber = extractCustomerId(cleaned);
  const searchable = stripCustomerIdentity(cleaned, idNumber);
  const addressMarker = "(?:(?:ev\\s+)?adres(?:im|ım)?|ikametgah(?:ım|im)?|oturduğum\\s+adres|oturdugum\\s+adres)";
  const nameMarker = "(?:benim\\s+)?(?:ad\\s+soyad(?:ım|im)?|ad(?:ım|im)?|adim|ismim|isim|ben)";

  const nameMatch = searchable.match(new RegExp(`${nameMarker}\\s+(.+?)(?=\\s+${addressMarker}\\b|$)`, "iu"));
  const addressMatch = searchable.match(new RegExp(`${addressMarker}\\s+(.+)$`, "iu"));

  let name = cleanCustomerField(nameMatch?.[1]);
  let address = cleanCustomerField(addressMatch?.[1]);

  if ((!name || !address) && /[,;]\s*/.test(cleaned)) {
    const parts = cleaned
      .split(/[,;\n]+/)
      .map((part) => stripCustomerIdentity(part, idNumber))
      .filter(Boolean);
    let nameIndex = -1;

    if (!name) {
      nameIndex = parts.findIndex((part) => /\p{L}/u.test(part) && part.split(/\s+/).length <= 5);
      if (nameIndex >= 0) name = parts[nameIndex];
    }

    if (!address) {
      const addressParts = parts.filter((_, index) => index !== nameIndex);
      if (addressParts.length) address = addressParts.join(", ");
    }
  }

  const fullName = cleanCustomerField(extractMarkedCustomerField(searchable, "ad\\s+soyad(?:ım|im)?|\\bisim\\b|\\bismim\\b")) || name;
  const splitName = splitCustomerName(fullName);
  const firstName = extractMarkedCustomerField(searchable, "\\bad(?:ım|im)?\\b|\\badim\\b") || splitName.firstName;
  const lastName = extractMarkedCustomerField(searchable, "\\bsoyad(?:ım|im)?\\b|\\bsoyadim\\b") || splitName.lastName;
  const phone = extractCustomerPhone(cleaned);
  const city = extractMarkedCustomerField(searchable, "şehir|sehir|il(?=\\s|[:：-])");
  const state = extractMarkedCustomerField(searchable, "\\bilçe\\b|\\bilce\\b|\\bstate\\b");
  const neighborhood = extractMarkedCustomerField(searchable, "\\bmahalle\\b|\\bmahallesi\\b|\\bneighborhood\\b");
  const addressNumber = extractMarkedCustomerField(searchable, "adres\\s+no|\\bno\\b|\\bnumara\\b|kapı\\s+no|kapi\\s+no");
  const addressWithoutNumber = addressNumber
    ? address.replace(new RegExp(`\\b(?:no|numara)\\s*:?\\s*${escapeRegExp(addressNumber)}\\b`, "iu"), "")
    : address;
  const addressLine =
    extractMarkedCustomerField(searchable, "adres\\s+satırı|adres\\s+satiri|\\badres\\b") ||
    cleanCustomerField(addressWithoutNumber);
  const profile = normalizeCustomerProfile({
    idNumber,
    firstName,
    lastName,
    phone,
    city,
    state,
    neighborhood,
    addressLine,
    addressNumber,
    name: fullName,
    address
  });

  return profile || emptyCustomerDetails();
}

async function interpretTranscript(text, mode, context = {}) {
  const response = await fetch("/api/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, mode, ...context })
  });
  if (!response.ok) return null;
  return response.json();
}

function useVoiceCapture(onText, onError, transcriptionMode = "browser") {
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const animationRef = useRef(null);
  const analyserRef = useRef(null);
  const speechRecognitionRef = useRef(null);
  const speechTextRef = useRef("");
  const speechEndResolverRef = useRef(null);
  const speechOnlyRef = useRef(false);
  const pendingStopRef = useRef(false);
  const recordingStartedAtRef = useRef(0);
  const stopTimerRef = useRef(null);
  const durationTimerRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Çözümleniyor");
  const [duration, setDuration] = useState(0);
  const [liveText, setLiveText] = useState("");
  const [browserSpeechAvailable, setBrowserSpeechAvailable] = useState(false);
  const minimumRecordingMs = 700;
  const minimumAudioBytes = 2048;
  const activeTranscriptionMode = transcriptionModeIds.has(transcriptionMode) ? transcriptionMode : "browser";

  function cleanSpeechTranscript(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stopVisualizer() {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    analyserRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
  }

  function cleanupStream() {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    durationTimerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopVisualizer();
  }

  async function startVisualizer(stream) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;
    source.connect(analyser);
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    if (audioContext.state === "suspended") await audioContext.resume();
  }

  function speechRecognitionClass() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function resultTextFromSpeechEvent(event) {
    return cleanSpeechTranscript(
      Array.from(event.results || [])
        .map((result) => result?.[0]?.transcript || "")
        .filter(Boolean)
        .join(" ")
    );
  }

  function startBrowserSpeechRecognition() {
    const SpeechRecognition = speechRecognitionClass();
    if (!SpeechRecognition) {
      setBrowserSpeechAvailable(false);
      return false;
    }

    try {
      const recognition = new SpeechRecognition();
      speechRecognitionRef.current = recognition;
      speechTextRef.current = "";
      setLiveText("");
      recognition.lang = "tr-TR";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const nextText = resultTextFromSpeechEvent(event);
        if (!nextText) return;
        speechTextRef.current = nextText;
        setLiveText(nextText);
      };

      recognition.onerror = (event) => {
        if (!["aborted", "no-speech"].includes(event.error || "") && !speechTextRef.current) {
          setBrowserSpeechAvailable(false);
        }
      };

      recognition.onend = () => {
        if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
        const resolve = speechEndResolverRef.current;
        speechEndResolverRef.current = null;
        if (resolve) resolve();
      };

      recognition.start();
      setBrowserSpeechAvailable(true);
      return true;
    } catch {
      speechRecognitionRef.current = null;
      setBrowserSpeechAvailable(false);
      return false;
    }
  }

  function stopBrowserSpeechRecognition(timeoutMs = 700) {
    const recognition = speechRecognitionRef.current;
    if (!recognition) return Promise.resolve(cleanSpeechTranscript(speechTextRef.current));

    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        speechEndResolverRef.current = null;
        resolve(cleanSpeechTranscript(speechTextRef.current));
      };

      speechEndResolverRef.current = finish;
      setTimeout(finish, timeoutMs);
      try {
        recognition.stop();
      } catch {
        finish();
      }
    });
  }

  async function applyTranscript(text, label = "Yazılıyor") {
    const cleanedText = cleanSpeechTranscript(text);
    if (!cleanedText) return;
    setLoadingLabel(label);
    setLoading(true);
    try {
      await onText(cleanedText);
    } catch (error) {
      onError(error.message || "Ses metne çevrilemedi.");
    } finally {
      setLoading(false);
    }
  }

  async function transcribeBlob(blob, filename, provider) {
    setLoadingLabel(provider === "local" ? "Yerel Whisper çözümlüyor" : "OpenAI çözümlüyor");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, filename);
      formData.append("provider", provider);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ses çözümlenemedi.");
      await onText(data.text || "");
    } catch (error) {
      onError(error.message || "Ses çözümlenemedi.");
    } finally {
      setLoading(false);
    }
  }

  function supportedRecordingType() {
    return [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/mpeg"
    ].find((type) => MediaRecorder.isTypeSupported(type));
  }

  function recordingFilename(mimeType) {
    if (mimeType.includes("webm")) return "speech.webm";
    if (mimeType.includes("mp4")) return "speech.m4a";
    if (mimeType.includes("mpeg")) return "speech.mp3";
    if (mimeType.includes("wav")) return "speech.wav";
    return "speech.audio";
  }

  function startDurationTimer() {
    stopDurationTimer();
    recordingStartedAtRef.current = Date.now();
    setDuration(0);
    durationTimerRef.current = setInterval(() => {
      setDuration(Date.now() - recordingStartedAtRef.current);
    }, 100);
  }

  function stopDurationTimer() {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    durationTimerRef.current = null;
  }

  function startSpeechOnlyRecording() {
    if (!startBrowserSpeechRecognition()) {
      onError("Bu tarayıcı canlı konuşma yazımını desteklemiyor.");
      return;
    }

    speechOnlyRef.current = true;
    startDurationTimer();
    setRecording(true);
  }

  async function stopSpeechOnlyRecording() {
    const browserTranscript = await stopBrowserSpeechRecognition();
    speechOnlyRef.current = false;
    stopDurationTimer();
    setRecording(false);
    if (browserTranscript) {
      await applyTranscript(browserTranscript);
      return;
    }
    onError("Ses algılanamadı. Biraz daha uzun konuşmayı deneyin.");
  }

  async function startRecording() {
    if (recording || loading) return;
    pendingStopRef.current = false;
    speechOnlyRef.current = false;
    speechTextRef.current = "";
    setLiveText("");

    const localHostnames = new Set(["localhost", "127.0.0.1", "::1"]);
    if (!window.isSecureContext && !localHostnames.has(window.location.hostname)) {
      onError("Mikrofon için müşteri ekranını HTTPS veya localhost üzerinden açın.");
      return;
    }

    const canRecordAudio = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    const canUseBrowserSpeech = Boolean(speechRecognitionClass());
    const selectedMode = activeTranscriptionMode;
    const useBrowserSpeech = selectedMode === "browser";

    if (useBrowserSpeech && !canUseBrowserSpeech) {
      onError("Bu tarayıcı canlı konuşma yazımını desteklemiyor. Yerel Whisper veya OpenAI seçin.");
      return;
    }

    if (!canRecordAudio && useBrowserSpeech) {
      startSpeechOnlyRecording();
      return;
    }

    if (!canRecordAudio) {
      onError("Bu tarayıcı mikrofon kaydını desteklemiyor.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      await startVisualizer(stream);
      if (useBrowserSpeech) startBrowserSpeechRecognition();
      const preferredType = supportedRecordingType() || "";
      const recorder = new MediaRecorder(stream, preferredType ? { mimeType: preferredType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        const browserTranscript = useBrowserSpeech ? await stopBrowserSpeechRecognition() : "";
        cleanupStream();
        setRecording(false);
        if (useBrowserSpeech) {
          if (browserTranscript) {
            await applyTranscript(browserTranscript);
            return;
          }
          onError("Tarayıcı konuşmayı metne çeviremedi. Başka bir model seçin veya tekrar deneyin.");
          return;
        }

        const mimeType = recorder.mimeType || preferredType || "application/octet-stream";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < minimumAudioBytes) {
          onError("Kayıt çok kısa. Biraz daha uzun basılı tutun.");
          return;
        }
        await transcribeBlob(blob, recordingFilename(mimeType), selectedMode);
      };

      recorderRef.current = recorder;
      recorder.start();
      startDurationTimer();
      setRecording(true);
      if (pendingStopRef.current) stopRecording();
    } catch (error) {
      const denied = error.name === "NotAllowedError" || /denied/i.test(error.message || "");
      onError(
        denied
          ? "Mikrofon izni reddedildi. Tarayıcı ayarlarından mikrofon izni verin."
          : error.message || "Mikrofon izni alınamadı."
      );
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      stopBrowserSpeechRecognition();
      cleanupStream();
      setRecording(false);
    }
  }

  function stopRecording() {
    pendingStopRef.current = true;
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);

    if (speechOnlyRef.current) {
      const elapsed = Date.now() - recordingStartedAtRef.current;
      if (elapsed < minimumRecordingMs) {
        stopTimerRef.current = setTimeout(stopRecording, minimumRecordingMs - elapsed);
        return;
      }
      stopSpeechOnlyRecording();
      return;
    }

    if (recorderRef.current?.state === "recording") {
      const elapsed = Date.now() - recordingStartedAtRef.current;
      if (elapsed < minimumRecordingMs) {
        stopTimerRef.current = setTimeout(stopRecording, minimumRecordingMs - elapsed);
        return;
      }
      recorderRef.current.requestData?.();
      recorderRef.current.stop();
      return;
    }
    if (!recording) return;

    cleanupStream();
    stopBrowserSpeechRecognition();
    setRecording(false);
  }

  function toggleRecording() {
    if (recording) {
      stopRecording();
      return;
    }
    startRecording();
  }

  return {
    recording,
    loading,
    loadingLabel,
    duration,
    liveText,
    browserSpeechAvailable,
    getAnalyser: () => analyserRef.current,
    startRecording,
    stopRecording,
    toggleRecording
  };
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [salesResetKey, setSalesResetKey] = useState(0);
  const [transcriptionMode, setTranscriptionMode] = useState(loadTranscriptionMode);
  const [transcriptionModels, setTranscriptionModels] = useState({
    local: "Whisper (yerel)",
    openai: "OpenAI"
  });

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.ok ? response.json() : null)
      .then((health) => {
        if (!health) return;
        setTranscriptionModels({
          local: `Whisper ${health.localWhisperModel || "yerel"}`,
          openai: health.transcriptionModel || "OpenAI"
        });
      })
      .catch(() => {});

    const handleStorage = (event) => {
      if (event.key === "salesTranscriptionMode" && transcriptionModeIds.has(event.newValue)) {
        setTranscriptionMode(event.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function updateTranscriptionMode(nextMode) {
    if (!transcriptionModeIds.has(nextMode)) return;
    localStorage.setItem("salesTranscriptionMode", nextMode);
    setTranscriptionMode(nextMode);
  }

  function navigate(href, event, options = {}) {
    if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      return;
    }

    event?.preventDefault();
    if (options.resetSales) setSalesResetKey((key) => key + 1);
    if (window.location.pathname !== href) {
      window.history.pushState({}, "", href);
      setPath(href);
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (options.resetSales) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  const transcriptionProps = {
    transcriptionMode,
    transcriptionModels,
    onTranscriptionModeChange: updateTranscriptionMode
  };

  if (path.startsWith("/customer")) return <CustomerScreen transcriptionMode={transcriptionMode} />;
  if (path.startsWith("/rep/labels")) return <LabelWorkspace onNavigate={navigate} {...transcriptionProps} />;
  if (path.startsWith("/rep/customers")) return <CustomerDirectoryWorkspace onNavigate={navigate} {...transcriptionProps} />;
  return <RepScreen onNavigate={navigate} resetKey={salesResetKey} {...transcriptionProps} />;
}

function RepNavigation({ active, onNavigate }) {
  return (
    <nav className="rep-navigation" aria-label="Temsilci araçları">
      <a className={active === "sales" ? "active" : ""} href="/rep" title="Satış" onClick={(event) => onNavigate?.("/rep", event, { resetSales: true })}>
        <Mic size={15} />
        Satış
      </a>
      <a className={active === "labels" ? "active" : ""} href="/rep/labels" title="Etiketler" onClick={(event) => onNavigate?.("/rep/labels", event)}>
        <Tag size={15} />
        Etiketler
      </a>
      <a className={active === "customers" ? "active" : ""} href="/rep/customers" title="Müşteriler" onClick={(event) => onNavigate?.("/rep/customers", event)}>
        <Users size={15} />
        Müşteriler
      </a>
    </nav>
  );
}

function TranscriptionSelector({ disabled = false, models, onChange, value }) {
  return (
    <label className="transcription-selector" title="Transkripsiyon modeli">
      <AudioLines size={16} />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label="Transkripsiyon modeli"
      >
        <option value="browser">Tarayıcı</option>
        <option value="local">{models.local}</option>
        <option value="openai">{models.openai}</option>
      </select>
    </label>
  );
}

function RepShell({
  active,
  action,
  children,
  eyebrow,
  meta,
  onNavigate,
  onTranscriptionModeChange,
  title,
  transcriptionDisabled = false,
  transcriptionMode,
  transcriptionModels,
  workspaceClassName = ""
}) {
  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-primary">
            <div className="brand-lockup">
              <span className="brand-mark">R</span>
              <div><strong>RapidAI</strong><span>Satış terminali</span></div>
            </div>
            <RepNavigation active={active} onNavigate={onNavigate} />
          </div>
          <div className="rep-header-actions">
            <TranscriptionSelector
              disabled={transcriptionDisabled}
              models={transcriptionModels}
              onChange={onTranscriptionModeChange}
              value={transcriptionMode}
            />
            {action}
          </div>
        </div>
      </header>

      <section className={`workspace ${workspaceClassName}`}>
        <div className="rep-page-bar">
          <div>
            <p className="stage-label">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
          {meta && <span>{meta}</span>}
        </div>
        {children}
      </section>
    </main>
  );
}

function RepScreen({
  onNavigate,
  onTranscriptionModeChange,
  resetKey,
  transcriptionMode,
  transcriptionModels
}) {
  const [customers, setCustomers] = useState(loadCustomers);
  const [step, setStep] = useState("customer_id");
  const [transcript, setTranscript] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [saleConfirmed, setSaleConfirmed] = useState(false);
  const [terminalId] = useState(getTerminalId);
  const [session, setSession] = useState(null);
  const [productTextMode, setProductTextMode] = useState(false);
  const [productText, setProductText] = useState("");

  const repVoice = useVoiceCapture(handleRepTranscript, (error) => setMessage(error), transcriptionMode);
  const customerDisplayUrl = `/customer?terminal=${encodeURIComponent(terminalId)}`;

  function applySession(nextSession) {
    if (!nextSession) return;
    setSession(nextSession);
    if (nextSession.product) setSelectedProduct(nextSession.product);
    if (nextSession.status === "product_input" && !nextSession.product) setSelectedProduct(null);
    if (nextSession.customerLookupId) setCustomerId(nextSession.customerLookupId);
    if (nextSession.customer) setCustomer(nextSession.customer);

    if (nextSession.status === "product_input") setStep("product_input");
    if (nextSession.status === "product_confirm" && nextSession.product) setStep("product_confirm");
    if (nextSession.status === "customer_lookup") setStep("customer_id");
    if (nextSession.status === "customer_confirm") setStep("customer_confirm");
    if (["customer_onboarding", "customer_review"].includes(nextSession.status)) setStep("customer_wait");
    if (nextSession.status === "customer_complete" && nextSession.customer) {
      replaceCustomerProfile(nextSession.customer);
      setCustomer(nextSession.customer);
      setMessage("Müşteri kaydı tamamlandı. Ürün seçin.");
      setStep("product_input");
    }
    if (nextSession.status === "sale_review") setStep("sale_summary");
    if (nextSession.status === "sale_complete") {
      setSaleConfirmed(true);
      setStep("sale_summary");
    }
  }

  function replaceCustomerProfile(customerProfile) {
    if (!customerProfile?.idNumber) return;
    markDealerCustomer(customerProfile.idNumber);
    setCustomers((currentCustomers) => {
      const updatedCustomers = [
        ...currentCustomers.filter((item) => item.idNumber !== customerProfile.idNumber),
        customerProfile
      ];
      saveCustomers(updatedCustomers);
      return updatedCustomers;
    });
  }

  async function createSession() {
    const response = await fetch("/api/sales-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terminalId })
    });
    if (!response.ok) throw new Error("Satış oturumu başlatılamadı.");
    const nextSession = await response.json();
    localStorage.setItem("activeSalesSessionId", nextSession.id);
    applySession(nextSession);
    return nextSession;
  }

  async function patchSession(patch) {
    if (!session?.id) return null;
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) throw new Error("Satış oturumu güncellenemedi.");
    const nextSession = await response.json();
    applySession(nextSession);
    return nextSession;
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      if (!cancelled) await resetSale();
    }

    initialize().catch((error) => setMessage(error.message));
    return () => {
      cancelled = true;
    };
  }, [resetKey]);

  useEffect(() => {
    let cancelled = false;

    fetchCustomerProfiles()
      .then((profiles) => {
        if (cancelled) return;
        setCustomers(profiles);
        saveCustomers(profiles);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session?.id) return undefined;
    const events = new EventSource(`/api/sales-sessions/${session.id}/events`);
    events.onmessage = (event) => applySession(JSON.parse(event.data));
    events.onerror = () => setMessage("Ekran bağlantısı yeniden kuruluyor.");
    return () => events.close();
  }, [session?.id]);

  async function handleRepTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (step === "customer_id") {
      setTranscript(trimmed);
      const interpreted = await interpretTranscript(trimmed, "customer");
      const apiId = String(interpreted?.customer?.idNumber || "")
        .replace(/\D/g, "")
        .slice(0, 11);
      const fallbackId = extractCustomerId(trimmed);
      const extractedId = apiId.length === 11 ? apiId : fallbackId;
      setCustomerId(extractedId);
      if (extractedId.length === 11) {
        setMessage("Kimlik numarası hazır. Kontrol edip devam edin.");
      } else {
        setMessage("Kimlik numarası bulunamadı.");
      }
      return;
    }

    await processProductText(trimmed);
  }

  async function processProductText(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setTranscript(trimmed);
    setProductText(trimmed);
    setProductTextMode(true);
    setSaleConfirmed(false);
    setMessage("");

    const interpreted = await interpretTranscript(trimmed, "product", {
      products: productCatalogForInterpretation()
    });
    const selection = parseSelection(trimmed);
    if (selection && matches[selection - 1]) {
      await selectProduct(matches[selection - 1].product);
      return;
    }

    const productQuery = interpreted?.productQuery || trimmed;
    const interpretedProduct = productByCode(interpreted?.matchedProductCode);
    if (interpretedProduct && (interpreted.matchConfidence || interpreted.confidence || 0) >= 0.55) {
      setMatches([{ product: interpretedProduct, score: Math.round((interpreted.matchConfidence || 0.75) * 100) }]);
      await selectProduct(interpretedProduct);
      return;
    }

    const found = findProducts(productQuery);
    const exactProduct = exactProductFromCommand(productQuery);
    setMatches(found);
    if (exactProduct) {
      await selectProduct(exactProduct);
    } else if (found.length === 1 && found[0].score > 70) {
      await selectProduct(found[0].product);
    } else {
      setSelectedProduct(null);
      setStep(found.length ? "product_choose" : "product_input");
      if (!found.length) setMessage("Katalogda eşleşme bulunamadı.");
    }
  }

  async function selectProduct(product) {
    setSelectedProduct(product);
    setSaleConfirmed(false);
    setStep("product_confirm");
    await patchSession({ status: "product_confirm", product });
  }

  async function checkCustomer(idOverride) {
    const id = String(idOverride || customerId).trim();
    if (id.length !== 11) return;
    setCustomerId(id);
    let found = customers.find((item) => item.idNumber === id) || null;
    if (!found) found = await fetchCustomerProfile(id);
    setCustomer(found || null);
    setSaleConfirmed(false);
    if (found) {
      replaceCustomerProfile(found);
      setMessage("Müşteri kayıtlı.");
      setStep("customer_confirm");
      await patchSession({ status: "customer_confirm", customerLookupId: id, customer: found });
    } else {
      await startCustomerSignup(id);
    }
  }

  async function startCustomerSignup(idOverride) {
    const id = String(idOverride || customerId).replace(/\D/g, "").slice(0, 11);
    if (id.length !== 11) {
      setMessage("Kayıt başlatmak için 11 haneli T.C. kimlik numarası girin.");
      return;
    }

    setCustomerId(id);
    setCustomer(null);
    setSaleConfirmed(false);
    setMessage("Müşteri kaydı ekranına gönderildi.");
    setStep("customer_wait");
    await patchSession({
      status: "customer_onboarding",
      customerLookupId: id,
      customer: null,
      displayProgress: "ready"
    });
  }

  async function cancelOnboarding() {
    setCustomer(null);
    setTranscript("");
    setMessage("");
    setStep("customer_id");
    await patchSession({ status: "customer_lookup", customer: null, displayProgress: "waiting" });
  }

  async function resetSale() {
    setStep("customer_id");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setCustomerId("");
    setCustomer(null);
    setMessage("");
    setSaleConfirmed(false);
    setProductText("");
    setProductTextMode(false);
    await createSession();
  }

  async function confirmSale() {
    setSaleConfirmed(true);
    await patchSession({ status: "sale_complete", displayProgress: "complete" });
  }

  async function continueToProduct() {
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setMessage("");
    setProductText("");
    setProductTextMode(false);
    setStep("product_input");
    await patchSession({ status: "product_input", product: null });
  }

  async function retryProduct() {
    setStep("product_input");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setMessage("");
    setProductText("");
    await patchSession({ status: "product_input", product: null });
  }

  async function retryCustomerId() {
    setCustomerId("");
    setCustomer(null);
    setTranscript("");
    setMessage("");
    await patchSession({ status: "customer_lookup", customerLookupId: "", customer: null });
  }

  async function reviewSale() {
    setStep("sale_summary");
    await patchSession({ status: "sale_review" });
  }

  async function backToCustomer() {
    setStep("customer_id");
    setCustomer(null);
    setCustomerId("");
    setSelectedProduct(null);
    setProductText("");
    setProductTextMode(false);
    setMatches([]);
    setTranscript("");
    setMessage("");
    await patchSession({ status: "customer_lookup", customer: null, customerLookupId: "", product: null });
  }

  function submitProductText(event) {
    event.preventDefault();
    processProductText(productText);
  }

  const phase = ["customer_id", "customer_confirm", "customer_wait"].includes(step)
      ? "customer"
      : ["product_input", "product_choose", "product_confirm"].includes(step)
        ? "product"
        : "confirm";

  return (
    <RepShell
      active="sales"
      eyebrow="Satış akışı"
      title="Temsilci çalışma alanı"
      onNavigate={onNavigate}
      onTranscriptionModeChange={onTranscriptionModeChange}
      transcriptionDisabled={repVoice.recording || repVoice.loading}
      transcriptionMode={transcriptionMode}
      transcriptionModels={transcriptionModels}
      action={(
        <a className={`display-status ${session?.displayConnected ? "connected" : ""}`} href={customerDisplayUrl} target="_blank" rel="noreferrer">
            <span className="connection-dot" /><Monitor size={17} />
            {session?.displayConnected ? "Müşteri ekranı bağlı" : "Müşteri ekranını aç"}
        </a>
      )}
    >
        <PhaseIndicator phase={phase} />
        {customer && phase === "product" && <CustomerContext customer={customer} />}
        {selectedProduct && phase === "confirm" && <ProductContext product={selectedProduct} />}

        {step === "product_input" && (
          <div className="stage-content voice-content">
            <p className="stage-label">Ürün</p>
            <h1>Hangi ürünü ekliyorsunuz?</h1>
            <p className="stage-copy">Seçili müşteri için modeli, varyantı veya ürün kodunu söyleyin.</p>
            <HoldToTalk voice={repVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
            {transcript && <Transcript text={transcript} />}
            {message && <StatusMessage message={message} />}
            {transcript && <button className="text-action" onClick={retryProduct}><RotateCcw size={17} /> Tekrar söyle</button>}
            {productTextMode ? (
              <form className="inline-entry" onSubmit={submitProductText}>
                <label htmlFor="product-code">Ürün kodu veya model</label>
                <div className="input-action">
                  <input id="product-code" value={productText} onChange={(event) => setProductText(event.target.value)} autoFocus />
                  <button className="icon-button primary" disabled={!productText.trim()} aria-label="Ürünü ara"><ArrowRight size={19} /></button>
                </div>
              </form>
            ) : (
              <button className="text-action" onClick={() => setProductTextMode(true)}><Keyboard size={17} /> Kodla gir</button>
            )}
          </div>
        )}

        {step === "product_choose" && (
          <div className="stage-content wide-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürünü netleştirin</h1>
            <p className="stage-copy">Söylediğinize en yakın katalog kayıtları.</p>
            {transcript && <Transcript text={transcript} />}
            <ProductResults matches={matches} selectedProduct={selectedProduct} onSelect={selectProduct} />
            <HoldToTalk voice={repVoice} idleText="Basılı tut, numarayı söyle" activeText="Bırakınca seçilecek" compact />
            <button className="text-action" onClick={retryProduct}><ArrowLeft size={17} /> Baştan söyle</button>
          </div>
        )}

        {step === "product_confirm" && selectedProduct && (
          <div className="stage-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürün doğru mu?</h1>
            {transcript && <Transcript text={transcript} />}
            <ProductCard product={selectedProduct} />
            <div className="stage-actions">
              <button className="primary" onClick={reviewSale}><Check size={16} /> Doğru, onaya geç</button>
              <button onClick={retryProduct}><RotateCcw size={16} /> Tekrar söyle</button>
            </div>
          </div>
        )}

        {step === "customer_id" && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteriyi bulun</h1>
            <div className="customer-lookup-layout">
              <form className="customer-id-form" onSubmit={(event) => { event.preventDefault(); checkCustomer(); }}>
                <label htmlFor="customer-id">T.C. kimlik numarası</label>
                <div className="customer-id-control">
                  <input id="customer-id" inputMode="numeric" autoComplete="off" value={customerId} onChange={(event) => setCustomerId(event.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="11 hane" />
                  <button className="primary" disabled={customerId.length < 11}><Search size={18} /> Kontrol et</button>
                </div>
              </form>

              <button className="secondary-action signup-trigger" onClick={() => startCustomerSignup()} disabled={customerId.length < 11}><UserPlus size={18} /> Kaydı başlat</button>

              <div className="customer-voice-utility">
                <span>Kimliği sesle al</span>
                <HoldToTalk voice={repVoice} idleText="Basılı tut, kimliği söyle" activeText="Bırakınca kontrol edilecek" compact />
              </div>
            </div>
            {transcript && <Transcript text={transcript} />}
            {message && <StatusMessage message={message} />}
            {transcript && <button className="text-action" onClick={retryCustomerId}><RotateCcw size={17} /> Tekrar söyle</button>}
          </div>
        )}

        {step === "customer_confirm" && customer && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteri bulundu</h1>
            <CustomerCard customer={customer} masked />
            <div className="stage-actions">
              <button className="primary" onClick={continueToProduct}><Check size={16} /> Doğru, ürün seç</button>
              <button onClick={backToCustomer}><ArrowLeft size={16} /> Farklı müşteri</button>
            </div>
          </div>
        )}

        {step === "customer_wait" && (
          <div className="stage-content waiting-content">
            <p className="stage-label">Müşteri</p>
            <div className={`connection-illustration ${session?.displayConnected ? "connected" : ""}`}><Monitor size={30} /></div>
            <h1>{session?.displayConnected ? "Müşteri bilgilerini giriyor" : "Müşteri ekranını açın"}</h1>
            <p className="stage-copy">
              {session?.displayConnected
                ? session?.displayProgress === "review" ? "Müşteri bilgilerini kontrol ediyor." : "Kayıt müşteri ekranında devam ediyor."
                : "Kayıt formunu ikinci ekranda açarak devam edin."}
            </p>
            {!session?.displayConnected && <a className="primary button-link" href={customerDisplayUrl} target="_blank" rel="noreferrer"><Monitor size={18} /> Müşteri ekranını aç</a>}
            <button className="text-action" onClick={cancelOnboarding}><X size={17} /> Kaydı iptal et</button>
          </div>
        )}

        {step === "sale_summary" && (
          <div className="stage-content">
            <p className="stage-label">Onay</p>
            {saleConfirmed ? (
              <div className="completion-state">
                <CheckCircle2 size={48} />
                <h1>Satış tamamlandı</h1>
                <p className="stage-copy">Müşteri ekranındaki bilgiler temizlendi.</p>
                <button className="primary" onClick={resetSale}><RotateCcw size={17} /> Yeni satış başlat</button>
              </div>
            ) : (
              <>
                <h1>Satışı kontrol edin</h1>
                <Summary selectedProduct={selectedProduct} customer={customer} />
                <div className="stage-actions">
                  <button className="primary" onClick={confirmSale}><Check size={17} /> Satışı onayla</button>
                  <button onClick={retryProduct}><RotateCcw size={17} /> Ürünü değiştir</button>
                  <button onClick={backToCustomer}><ArrowLeft size={17} /> Müşteriyi değiştir</button>
                </div>
              </>
            )}
          </div>
        )}
    </RepShell>
  );
}

function ProductResults({ matches, selectedProduct, onSelect }) {
  if (!matches.length) {
    return <div className="empty">Ürün komutu işlenmedi.</div>;
  }

  return (
    <div className="results">
      {matches.map(({ product }, index) => (
        <button
          className={`result ${selectedProduct?.id === product.id ? "selected" : ""}`}
          key={product.id}
          onClick={() => onSelect(product)}
        >
          <span className="rank">{index + 1}</span>
          <span className="result-main">
            <small className="product-code">{product.code}</small>
            <strong>{product.name}</strong>
            <small>{product.specs.join(" · ")}</small>
            <small>{formatPrice(product.price)} · Stok: {product.stock}</small>
          </span>
          <ArrowRight className="result-arrow" size={18} />
        </button>
      ))}
      <p className="hint">Numaraya dokunun veya “birinci ürünü seç” deyin.</p>
    </div>
  );
}

function PhaseIndicator({ phase }) {
  const phases = [
    ["customer", "Müşteri"],
    ["product", "Ürün"],
    ["confirm", "Onay"]
  ];
  const activeIndex = phases.findIndex(([key]) => key === phase);

  return (
    <ol className="phase-indicator" aria-label="Satış ilerlemesi">
      {phases.map(([key, label], index) => (
        <li
          aria-current={index === activeIndex ? "step" : undefined}
          className={index < activeIndex ? "done" : index === activeIndex ? "active" : ""}
          key={key}
        >
          <span className="phase-marker" aria-hidden="true">
            {index < activeIndex ? <Check size={13} /> : index + 1}
          </span>
          <span className="phase-label">{label}</span>
        </li>
      ))}
    </ol>
  );
}

function ProductContext({ product }) {
  return (
    <div className="product-context">
      <span>Seçili ürün</span>
      <strong>{product.model}</strong>
      <small>{product.code} · {formatPrice(product.price)}</small>
    </div>
  );
}

function CustomerContext({ customer }) {
  return (
    <div className="product-context">
      <span>Seçili müşteri</span>
      <strong>{customerDisplayName(customer)}</strong>
      <small>{maskId(customer.idNumber)}</small>
    </div>
  );
}

function Transcript({ text }) {
  return <div className="transcript" aria-live="polite"><span>Algılanan</span><strong>{text}</strong></div>;
}

function StatusMessage({ message }) {
  return <div className="status-message" role="status">{message}</div>;
}

function HoldToTalk({ voice, idleText, activeText, compact = false }) {
  const busyLabel = voice.loadingLabel || "Çözümleniyor";
  const liveText = voice.liveText?.trim();

  function start(event) {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    voice.startRecording();
  }

  function stop(event) {
    event.preventDefault();
    voice.stopRecording();
  }

  function handleKeyDown(event) {
    if (event.repeat) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      voice.startRecording();
    }
  }

  function handleKeyUp(event) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      voice.stopRecording();
    }
  }

  return (
    <div className={`hold-area ${compact ? "compact-hold" : "voice-dock"}`}>
      <button
        type="button"
        className={`hold-button ${voice.recording ? "recording" : ""}`}
        disabled={voice.loading}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        aria-pressed={voice.recording}
        aria-label={voice.loading ? busyLabel : voice.recording ? activeText : idleText}
      >
        <span className="mic-mark">
          <Mic size={compact ? 20 : 28} />
        </span>
        {compact && <span className="hold-label">{voice.loading ? busyLabel : voice.recording ? activeText : idleText}</span>}
      </button>
      <div className="voice-readout">
        {!compact && (
          <div className="voice-readout-top">
            <span className="hold-label">{voice.loading ? busyLabel : voice.recording ? activeText : idleText}</span>
            <span className="hold-state" aria-live="polite">
              {voice.loading ? "İşleniyor" : voice.recording ? `Dinleniyor ${formatRecordingTime(voice.duration)}` : "Hazır"}
            </span>
          </div>
        )}
        <Waveform voice={voice} compact={compact} />
        {liveText && (
          <div className="voice-live-preview" aria-live="polite">
            <span>Canlı</span>
            <strong>{liveText}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

function Waveform({ voice, compact }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    let rafId = 0;
    const data = new Uint8Array(2048);

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const analyser = voice.getAnalyser();
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#eef1f2";
      context.fillRect(0, 0, width, height);

      context.lineWidth = compact ? 2 : 3;
      context.lineCap = "round";
      context.strokeStyle = voice.recording ? "#0f5c5e" : "#96a3a8";
      context.beginPath();

      if (voice.recording && analyser) {
        analyser.getByteTimeDomainData(data);
        const slice = data.length / width;
        for (let x = 0; x < width; x += 1) {
          const sample = data[Math.floor(x * slice)] / 128 - 1;
          const y = height / 2 + sample * height * 0.42;
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
      } else {
        context.moveTo(0, height / 2);
        context.lineTo(width, height / 2);
      }

      context.stroke();

      rafId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [voice, compact]);

  return <canvas className={`waveform ${voice.recording ? "active" : ""}`} ref={canvasRef} aria-hidden="true" />;
}

function ProductCard({ product }) {
  return (
    <div className="focus-card">
      <span className="product-code">{product.code}</span>
      <strong>{product.name}</strong>
      <span>{product.specs.join(" · ")}</span>
      <span>
        {formatPrice(product.price)} · Stok: {product.stock}
      </span>
    </div>
  );
}

function CustomerCard({ customer, masked = false }) {
  const profile = normalizeCustomerProfile(customer);
  return (
    <div className="focus-card">
      <strong>{customerDisplayName(profile)}</strong>
      <span>{masked ? maskId(profile?.idNumber) : profile?.idNumber}</span>
      {profile?.phone && <span>{formatPhoneNumber(profile.phone)}</span>}
      <span>{customerDisplayAddress(profile)}</span>
    </div>
  );
}

function Summary({ selectedProduct, customer }) {
  return (
    <div className="summary">
      <div>
        <span>Ürün</span>
        <strong>{selectedProduct ? selectedProduct.name : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kod</span>
        <strong>{selectedProduct ? selectedProduct.code : "-"}</strong>
      </div>
      <div>
        <span>Müşteri</span>
        <strong>{customer ? customerDisplayName(customer) : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kimlik</span>
        <strong>{customer ? maskId(customer.idNumber) : "-"}</strong>
      </div>
      <div>
        <span>Tutar</span>
        <strong>{selectedProduct ? formatPrice(selectedProduct.price) : "-"}</strong>
      </div>
    </div>
  );
}

function CustomerDirectoryWorkspace({ onNavigate, onTranscriptionModeChange, transcriptionMode, transcriptionModels }) {
  return (
    <RepShell
      active="customers"
      eyebrow="Müşteri yönetimi"
      title="Müşteri listesi"
      onNavigate={onNavigate}
      onTranscriptionModeChange={onTranscriptionModeChange}
      transcriptionMode={transcriptionMode}
      transcriptionModels={transcriptionModels}
      workspaceClassName="customer-directory-workspace"
    >
      <CustomerDirectoryScreen />
    </RepShell>
  );
}

function CustomerDirectoryScreen() {
  const [allCustomers, setAllCustomers] = useState(() => loadCustomers());
  const [dealerCustomerIds, setDealerCustomerIds] = useState(loadDealerCustomerIds);
  const [scope, setScope] = useState("dealer");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchCustomerProfiles()
      .then((profiles) => {
        if (cancelled) return;
        setAllCustomers(profiles);
        saveCustomers(profiles);
      })
      .catch(() => {
        if (!cancelled) setMessage("Müşteri listesi yenilenemedi.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function refreshCustomers() {
    setMessage("");
    fetchCustomerProfiles()
      .then((profiles) => {
        setAllCustomers(profiles);
        saveCustomers(profiles);
        setDealerCustomerIds(loadDealerCustomerIds());
        setMessage("Liste güncellendi.");
      })
      .catch(() => setMessage("Müşteri listesi yenilenemedi."));
  }

  const normalizedQuery = normalize(query.trim());
  const dealerIdSet = new Set(dealerCustomerIds);
  const visibleCustomers = allCustomers
    .filter((customer) => scope === "all" || dealerIdSet.has(customer.idNumber))
    .filter((customer) => {
      if (!normalizedQuery) return true;
      return normalize([
        customerDisplayName(customer),
        customer.idNumber,
        customer.phone,
        customer.city,
        customer.state,
        customer.neighborhood,
        customerDisplayAddress(customer)
      ].filter(Boolean).join(" ")).includes(normalizedQuery);
    })
    .sort((left, right) => customerDisplayName(left).localeCompare(customerDisplayName(right), "tr-TR"));

  return (
    <div className="customer-directory">
      <section className="directory-toolbar">
        <div className="segmented-control" aria-label="Müşteri filtresi">
          <button type="button" className={scope === "dealer" ? "active" : ""} onClick={() => setScope("dealer")}>
            Bayimin müşterileri
          </button>
          <button type="button" className={scope === "all" ? "active" : ""} onClick={() => setScope("all")}>
            Tüm müşteriler
          </button>
        </div>
        <div className="directory-search">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Müşteri ara" aria-label="Müşteri ara" />
        </div>
        <button type="button" onClick={refreshCustomers}><RotateCcw size={16} /> Yenile</button>
      </section>

      <section className="directory-summary">
        <div><span>Gösterilen</span><strong>{visibleCustomers.length}</strong></div>
        <div><span>Bayimin müşterileri</span><strong>{allCustomers.filter((customer) => dealerIdSet.has(customer.idNumber)).length}</strong></div>
        <div><span>Tüm müşteriler</span><strong>{allCustomers.length}</strong></div>
      </section>

      {message && <StatusMessage message={message} />}

      <section className="customer-directory-list">
        {visibleCustomers.map((customer) => (
          <article className="customer-directory-row" key={customer.idNumber}>
            <div>
              <strong>{customerDisplayName(customer)}</strong>
              <span>{maskId(customer.idNumber)}</span>
            </div>
            <div>
              <span>{formatPhoneNumber(customer.phone) || "-"}</span>
              <small>Telefon</small>
            </div>
            <div>
              <span>{[customer.state, customer.city].filter(Boolean).join(" / ") || "-"}</span>
              <small>Konum</small>
            </div>
            <p>{customerDisplayAddress(customer) || "-"}</p>
          </article>
        ))}
        {!visibleCustomers.length && <div className="label-empty">Müşteri bulunamadı.</div>}
      </section>
    </div>
  );
}

function LabelWorkspace({ onNavigate, onTranscriptionModeChange, transcriptionMode, transcriptionModels }) {
  return (
    <RepShell
      active="labels"
      eyebrow="Etiket yönetimi"
      title="Ürün etiketleri"
      onNavigate={onNavigate}
      onTranscriptionModeChange={onTranscriptionModeChange}
      transcriptionMode={transcriptionMode}
      transcriptionModels={transcriptionModels}
      workspaceClassName="label-workspace"
    >
      <LabelManagementScreen />
    </RepShell>
  );
}

function LabelManagementScreen() {
  const [savedTemplates, setSavedTemplates] = useState(loadLabelTemplates);
  const [customProducts, setCustomProducts] = useState(loadCustomLabelProducts);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    code: "",
    brand: "",
    category: "",
    model: "",
    specs: "",
    price: "",
    stock: ""
  });
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkAdjustmentId, setBulkAdjustmentId] = useState("");
  const [customDiscountAmount, setCustomDiscountAmount] = useState("");
  const [customDiscountMode, setCustomDiscountMode] = useState("percent");
  const [customIncreaseAmount, setCustomIncreaseAmount] = useState("");
  const [customIncreaseMode, setCustomIncreaseMode] = useState("percent");

  const labelProducts = [...products, ...customProducts];
  const brandOptions = [...new Set(labelProducts.map((product) => product.brand))];
  const categoryOptions = [...new Set(labelProducts.map((product) => product.category))];
  const filteredProducts = labelProducts.filter((product) => {
    if (brandFilter && product.brand !== brandFilter) return false;
    if (categoryFilter && product.category !== categoryFilter) return false;
    if (!searchQuery.trim()) return true;
    const query = normalize(searchQuery);
    return normalize(`${product.name} ${product.code} ${product.brand} ${product.category} ${product.model}`).includes(query);
  });

  const selectedProduct = labelProducts.find((product) => product.id === selectedProductId) || null;
  const savedTemplate = selectedProduct
    ? normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct)
    : null;
  const activeSizePreset = getLabelSizePreset(draft?.sizePresetId);
  const selectedDiscountOption = discountOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const selectedIncreaseOption = increaseOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const isDirty = Boolean(selectedProduct && draft && JSON.stringify(draft) !== JSON.stringify(savedTemplate));

  useEffect(() => {
    if (!selectedProduct) {
      setDraft(null);
      return;
    }
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }, [selectedProductId]);

  function persistTemplate(productId, updater, successMessage = "") {
    const product = labelProducts.find((item) => item.id === productId);
    if (!product) return;
    const current = normalizeLabelTemplate(savedTemplates[productId], product);
    const updated = typeof updater === "function" ? updater(current) : updater;
    const normalized = normalizeLabelTemplate(updated, product);
    const nextTemplates = { ...savedTemplates, [productId]: normalized };
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId === productId) setDraft(normalized);
    if (successMessage) setMessage(successMessage);
  }

  function updateDraftField(key, value) {
    setDraft((current) => {
      if (!current) return current;
      if (key === "salePrice") {
        const salePrice = roundMoney(value);
        return withRecalculatedInstallments({ ...current, adjustmentId: "custom" }, salePrice);
      }
      if (key === "listPrice") {
        const listPrice = roundMoney(value);
        const option = getAdjustmentOption(current.adjustmentId);
        if (option) {
          const salePrice = applyAdjustment(listPrice, option.percent);
          return withRecalculatedInstallments({ ...current, listPrice }, salePrice);
        }
        if (current.salePrice === current.listPrice) {
          return withRecalculatedInstallments({ ...current, listPrice }, listPrice);
        }
        return { ...current, listPrice };
      }
      return { ...current, [key]: value };
    });
    setMessage("");
  }

  function updateInstallmentPlan(planId, field, value) {
    setDraft((current) => {
      if (!current) return current;
      const installments = current.installments.map((plan) => {
        if (plan.id !== planId) return plan;
        if (field === "months") {
          const months = Math.max(1, roundMoney(value));
          return { ...plan, months, amount: installmentAmount(current.salePrice, months) };
        }
        return { ...plan, amount: roundMoney(value) };
      });
      return withInstallments({ ...current, adjustmentId: "custom" }, installments);
    });
    setMessage("");
  }

  function addInstallmentPlan() {
    setDraft((current) => {
      if (!current) return current;
      const existingMonths = current.installments.map((plan) => plan.months);
      const months = [12, 18, 24].find((count) => !existingMonths.includes(count)) || Math.max(...existingMonths, 9) + 3;
      const installments = [
        ...current.installments,
        {
          id: `plan-custom-${Date.now()}`,
          months,
          amount: installmentAmount(current.salePrice, months)
        }
      ];
      return withInstallments({ ...current, adjustmentId: "custom" }, installments);
    });
    setMessage("");
  }

  function removeInstallmentPlan(planId) {
    setDraft((current) => {
      if (!current || current.installments.length <= 1) return current;
      return withInstallments(
        { ...current, adjustmentId: "custom" },
        current.installments.filter((plan) => plan.id !== planId)
      );
    });
    setMessage("");
  }

  function updateQuickPrice(productId, value) {
    const salePrice = roundMoney(value);
    persistTemplate(productId, (current) => ({
      ...withRecalculatedInstallments(current, salePrice),
      adjustmentId: "custom"
    }));
  }

  function applyPriceOption(option) {
    setDraft((current) => {
      if (!current) return current;
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...withRecalculatedInstallments(current, salePrice), adjustmentId: option.id };
    });
    setMessage("");
  }

  function commitBulkUpdate(update, successMessage) {
    if (!filteredProducts.length) return;
    const nextTemplates = { ...savedTemplates };
    for (const product of filteredProducts) {
      const current = normalizeLabelTemplate(nextTemplates[product.id], product);
      nextTemplates[product.id] = normalizeLabelTemplate(update(current), product);
    }
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId && nextTemplates[selectedProductId]) setDraft(nextTemplates[selectedProductId]);
    setMessage(successMessage);
  }

  function applyBulkOption(option) {
    if (!option) return;
    commitBulkUpdate((current) => {
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...withRecalculatedInstallments(current, salePrice), adjustmentId: option.id };
    }, `${filteredProducts.length} ürüne ${option.label.toLocaleLowerCase("tr-TR")} uygulandı.`);
  }

  function applyCustomBulkAdjustment(direction, mode, rawAmount) {
    const amount = roundMoney(rawAmount);
    if (!amount) return;
    commitBulkUpdate((current) => {
      const delta = mode === "percent" ? current.listPrice * (amount / 100) : amount;
      const salePrice = roundMoney(current.listPrice + (direction === "discount" ? -delta : delta));
      return {
        ...withRecalculatedInstallments(current, salePrice),
        adjustmentId: `custom-${direction}-${mode}-${amount}`
      };
    }, `${filteredProducts.length} ürüne ${amount} ${mode === "percent" ? "%" : "TL"} ${direction === "discount" ? "indirim" : "artış"} uygulandı.`);
  }

  function saveTemplate() {
    if (!selectedProduct || !draft) return;
    persistTemplate(selectedProduct.id, draft, "Etiket kaydedildi.");
  }

  function resetDraft() {
    if (!selectedProduct) return;
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }

  function resetToBasePrice() {
    setDraft((current) => current ? {
      ...withRecalculatedInstallments(current, current.listPrice),
      adjustmentId: "none"
    } : current);
    setMessage("");
  }

  function updateNewProductField(key, value) {
    setNewProduct((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function addCustomProduct(event) {
    event.preventDefault();
    const product = sanitizeCustomLabelProduct({
      ...newProduct,
      id: `custom-${Date.now()}`
    });
    if (!product) {
      setMessage("Ürün adı, kod, marka, grup, model ve fiyat alanlarını tamamlayın.");
      return;
    }
    if (labelProducts.some((item) => normalize(item.code) === normalize(product.code))) {
      setMessage("Bu ürün kodu zaten kullanılıyor.");
      return;
    }
    const nextProducts = saveCustomLabelProducts([...customProducts, product]);
    setCustomProducts(nextProducts);
    setSelectedProductId(product.id);
    setShowProductForm(false);
    setNewProduct({ name: "", code: "", brand: "", category: "", model: "", specs: "", price: "", stock: "" });
    setMessage("Ürün eklendi.");
  }

  function removeCustomProduct(productId) {
    const nextProducts = saveCustomLabelProducts(customProducts.filter((product) => product.id !== productId));
    const nextTemplates = { ...savedTemplates };
    delete nextTemplates[productId];
    setCustomProducts(nextProducts);
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    setSelectedProductId("");
    setDraft(null);
    setMessage("Ürün kaldırıldı.");
  }

  return (
    <div className={`labels-layout ${selectedProduct ? "is-detail" : ""}`}>
      <aside className="label-product-panel">
        <div className="label-panel-title">
          <strong>Ürünler</strong>
          <div>
            <button type="button" className="label-panel-action" onClick={() => setShowProductForm((visible) => !visible)}>
              <Plus size={15} /> Ürün ekle
            </button>
            <span>{filteredProducts.length}</span>
          </div>
        </div>
        {showProductForm && (
          <form className="label-new-product" onSubmit={addCustomProduct}>
            <label htmlFor="new-product-name">Ürün adı</label>
            <input id="new-product-name" value={newProduct.name} onChange={(event) => updateNewProductField("name", event.target.value)} />

            <div className="label-new-product-grid">
              <div>
                <label htmlFor="new-product-code">Kod</label>
                <input id="new-product-code" value={newProduct.code} onChange={(event) => updateNewProductField("code", event.target.value)} />
              </div>
              <div>
                <label htmlFor="new-product-price">Fiyat</label>
                <input id="new-product-price" inputMode="numeric" value={newProduct.price} onChange={(event) => updateNewProductField("price", event.target.value.replace(/[^\d]/g, ""))} />
              </div>
            </div>

            <div className="label-new-product-grid">
              <div>
                <label htmlFor="new-product-brand">Marka</label>
                <input id="new-product-brand" value={newProduct.brand} onChange={(event) => updateNewProductField("brand", event.target.value)} />
              </div>
              <div>
                <label htmlFor="new-product-category">Grup</label>
                <input id="new-product-category" value={newProduct.category} onChange={(event) => updateNewProductField("category", event.target.value)} />
              </div>
            </div>

            <label htmlFor="new-product-model">Model</label>
            <input id="new-product-model" value={newProduct.model} onChange={(event) => updateNewProductField("model", event.target.value)} />
            <label htmlFor="new-product-specs">Özellikler</label>
            <input id="new-product-specs" value={newProduct.specs} onChange={(event) => updateNewProductField("specs", event.target.value)} placeholder="Virgülle ayırın" />
            <button className="primary"><Plus size={15} /> Ekle</button>
          </form>
        )}
        <input
          className="label-product-search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Kod veya ürün ara"
          aria-label="Ürün ara"
        />
        <div className="label-product-list">
          {filteredProducts.map((product) => (
            <button
              type="button"
              key={product.id}
              className={`label-product-option ${selectedProductId === product.id ? "active" : ""}`}
              onClick={() => setSelectedProductId(product.id)}
            >
              <strong>{product.name}</strong>
              <small>{product.code}</small>
            </button>
          ))}
          {!filteredProducts.length && <div className="label-empty">Ürün bulunamadı.</div>}
        </div>
      </aside>

      <section className="label-main-panel">
        {!selectedProduct && (
          <div className="label-overview">
            <section className="label-section label-bulk-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Toplu işlem</p>
                  <h2>Fiyatları düzenle</h2>
                </div>
                <strong>{filteredProducts.length} ürün</strong>
              </div>

              <div className="label-filter-grid">
                <div>
                  <label htmlFor="brand-filter">Marka</label>
                  <select id="brand-filter" value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)}>
                    <option value="">Tüm markalar</option>
                    {brandOptions.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="category-filter">Ürün grubu</label>
                  <select id="category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value="">Tüm ürün grupları</option>
                    {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>

              <div className="label-adjustment-columns">
                <div className="label-adjustment-group">
                  <h3>İndirim</h3>
                  <div className="label-adjustment-options">
                    {discountOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        %{Math.abs(option.percent)}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customDiscountAmount}
                      onChange={(event) => setCustomDiscountAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel indirim"
                    />
                    <select value={customDiscountMode} onChange={(event) => setCustomDiscountMode(event.target.value)} aria-label="İndirim türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedDiscountOption && !customDiscountAmount)}
                      onClick={() => selectedDiscountOption ? applyBulkOption(selectedDiscountOption) : applyCustomBulkAdjustment("discount", customDiscountMode, customDiscountAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>

                <div className="label-adjustment-group">
                  <h3>Artış</h3>
                  <div className="label-adjustment-options">
                    {increaseOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        +%{option.percent}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customIncreaseAmount}
                      onChange={(event) => setCustomIncreaseAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel artış"
                    />
                    <select value={customIncreaseMode} onChange={(event) => setCustomIncreaseMode(event.target.value)} aria-label="Artış türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedIncreaseOption && !customIncreaseAmount)}
                      onClick={() => selectedIncreaseOption ? applyBulkOption(selectedIncreaseOption) : applyCustomBulkAdjustment("increase", customIncreaseMode, customIncreaseAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>
              </div>
              {message && <StatusMessage message={message} />}
            </section>

            <section className="label-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Ürün bazında</p>
                  <h2>Etiket fiyatları</h2>
                </div>
              </div>
              <div className="label-price-list">
                {filteredProducts.map((product) => {
                  const template = normalizeLabelTemplate(savedTemplates[product.id], product);
                  return (
                    <div className="label-price-row" key={product.id}>
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.code}</small>
                      </div>
                      <span>{formatPrice(template.listPrice)}</span>
                      <div className="label-price-input">
                        <input
                          inputMode="numeric"
                          value={template.salePrice}
                          onChange={(event) => updateQuickPrice(product.id, event.target.value)}
                          aria-label={`${product.name} etiket fiyatı`}
                        />
                        <span>TL</span>
                      </div>
                      <button type="button" onClick={() => setSelectedProductId(product.id)}>Düzenle</button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {selectedProduct && draft && (
          <div className="label-detail">
            <div className="label-detail-toolbar">
              <button type="button" className="label-back-button" onClick={() => setSelectedProductId("")}>
                <ArrowLeft size={17} /> Ürün listesi
              </button>
              <div>
                <strong>{selectedProduct.name}</strong>
                <span>{selectedProduct.code}</span>
              </div>
              {selectedProduct.id.startsWith("custom-") && (
                <button type="button" className="label-remove-product" onClick={() => removeCustomProduct(selectedProduct.id)}>
                  <X size={16} /> Ürünü kaldır
                </button>
              )}
            </div>

            <div className="label-editor-grid">
              <div className="label-editor-fields">
                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">İçerik</p><h2>Etiket metinleri</h2></div>
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="label-product-name">Ürün adı</label>
                      <input id="label-product-name" value={draft.productName} onChange={(event) => updateDraftField("productName", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-code">Ürün kodu</label>
                      <input id="label-code" value={draft.code} onChange={(event) => updateDraftField("code", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-title">Üst başlık</label>
                      <input id="label-title" value={draft.title} onChange={(event) => updateDraftField("title", event.target.value)} placeholder="Örn. Haftanın ürünü" />
                    </div>
                    <div>
                      <label htmlFor="label-badge">Rozet</label>
                      <input id="label-badge" value={draft.badge} onChange={(event) => updateDraftField("badge", event.target.value)} placeholder="Örn. Yeni" />
                    </div>
                  </div>
                  <label htmlFor="label-subtitle">Alt başlık</label>
                  <input id="label-subtitle" value={draft.subtitle} onChange={(event) => updateDraftField("subtitle", event.target.value)} />
                  <label htmlFor="label-note">Etiket notu</label>
                  <textarea id="label-note" rows={3} value={draft.note} onChange={(event) => updateDraftField("note", event.target.value)} />
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Format</p><h2>Boyut ve fiyat</h2></div>
                  </div>
                  <div className="label-size-options">
                    {labelSizePresets.map((preset) => (
                      <button
                        type="button"
                        key={preset.id}
                        className={draft.sizePresetId === preset.id ? "active" : ""}
                        onClick={() => updateDraftField("sizePresetId", preset.id)}
                      >
                        <strong>{preset.label}</strong>
                        <small>{preset.meta}</small>
                      </button>
                    ))}
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="list-price">Liste fiyatı</label>
                      <input id="list-price" inputMode="numeric" value={draft.listPrice} onChange={(event) => updateDraftField("listPrice", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="sale-price">Etiket fiyatı</label>
                      <input id="sale-price" inputMode="numeric" value={draft.salePrice} onChange={(event) => updateDraftField("salePrice", event.target.value)} />
                    </div>
                  </div>
                  <div className="label-adjustment-options detail-options">
                    {[...discountOptions, ...increaseOptions].map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={draft.adjustmentId === option.id ? "active" : ""}
                        onClick={() => applyPriceOption(option)}
                      >
                        {option.percent > 0 ? `+%${option.percent}` : `%${Math.abs(option.percent)}`}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Ödeme</p><h2>Taksit tutarları</h2></div>
                    <button type="button" className="label-add-installment" onClick={addInstallmentPlan}>
                      <Plus size={16} /> Taksit ekle
                    </button>
                  </div>
                  <div className="installment-editor-list">
                    {draft.installments.map((plan) => (
                      <div className="installment-editor-row" key={plan.id}>
                        <label htmlFor={`installment-months-${plan.id}`}>Taksit</label>
                        <div className="label-inline-unit">
                          <input
                            id={`installment-months-${plan.id}`}
                            inputMode="numeric"
                            value={plan.months}
                            onChange={(event) => updateInstallmentPlan(plan.id, "months", event.target.value)}
                          />
                          <span>ay</span>
                        </div>
                        <label htmlFor={`installment-amount-${plan.id}`}>Aylık tutar</label>
                        <div className="label-price-input">
                          <input
                            id={`installment-amount-${plan.id}`}
                            inputMode="numeric"
                            value={plan.amount}
                            onChange={(event) => updateInstallmentPlan(plan.id, "amount", event.target.value)}
                          />
                          <span>TL</span>
                        </div>
                        <button
                          type="button"
                          className="icon-button"
                          disabled={draft.installments.length <= 1}
                          onClick={() => removeInstallmentPlan(plan.id)}
                          aria-label={`${plan.months} taksiti kaldır`}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="label-preview-column">
                <div className="label-preview-heading">
                  <div><p className="stage-label">Canlı önizleme</p><strong>{activeSizePreset.label}</strong></div>
                  <span>{activeSizePreset.meta}</span>
                </div>

                <div
                  className={`eink-label-preview label-size-${activeSizePreset.id}`}
                  style={{ aspectRatio: `${activeSizePreset.width} / ${activeSizePreset.height}` }}
                >
                  <div className="label-preview-header">
                    <div>
                      {draft.title && <p className="label-preview-eyebrow">{draft.title}</p>}
                      {draft.badge && <span className="label-preview-badge">{draft.badge}</span>}
                    </div>
                    <span className="label-preview-code">{draft.code}</span>
                  </div>
                  <div className="label-preview-product">
                    <h3>{draft.productName}</h3>
                    <p>{draft.subtitle}</p>
                  </div>
                  <div className="label-preview-price">
                    {draft.salePrice !== draft.listPrice && <span>{formatPrice(draft.listPrice)}</span>}
                    <strong>{formatPrice(draft.salePrice)}</strong>
                  </div>
                  <div className="label-preview-installments">
                    {draft.installments.map((plan) => (
                      <div key={plan.id}>
                        <span>{plan.months} taksit</span>
                        <strong>{formatPrice(plan.amount)}</strong>
                      </div>
                    ))}
                  </div>
                  {draft.note.trim() && <p className="label-preview-note">{draft.note}</p>}
                </div>

                <div className="label-save-actions">
                  <button type="button" className="primary" onClick={saveTemplate} disabled={!isDirty}>
                    <Save size={17} /> Etiketi kaydet
                  </button>
                  <button type="button" onClick={resetDraft} disabled={!isDirty}>
                    <RotateCcw size={17} /> Değişiklikleri geri al
                  </button>
                  <button type="button" className="text-action" onClick={resetToBasePrice}>
                    Liste fiyatına dön
                  </button>
                </div>
                {message && <StatusMessage message={message} />}
              </aside>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CustomerScreen({ transcriptionMode }) {
  const [terminalId] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("terminal");
    if (fromUrl) localStorage.setItem("salesTerminalId", fromUrl);
    return fromUrl || localStorage.getItem("salesTerminalId") || "";
  });
  const [session, setSession] = useState(null);
  const [idNumber, setIdNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [customerStep, setCustomerStep] = useState("voice");
  const [customerTranscript, setCustomerTranscript] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [privacyCleared, setPrivacyCleared] = useState(false);
  const [independentMode, setIndependentMode] = useState(() => !terminalId);
  const [independentComplete, setIndependentComplete] = useState(false);
  const activeSessionRef = useRef("");
  const previousStatusRef = useRef("");
  const customerVoice = useVoiceCapture(handleCustomerTranscript, (error) => setFormMessage(error), transcriptionMode);
  const currentCustomerDraft = {
    idNumber,
    firstName,
    lastName,
    phone,
    city,
    state,
    neighborhood,
    addressLine,
    addressNumber
  };

  useEffect(() => {
    if (!terminalId) return undefined;
    const events = new EventSource(`/api/terminals/${terminalId}/events`);
    events.onmessage = (event) => setSession(JSON.parse(event.data));
    events.onerror = () => setFormMessage("Temsilci ekranına yeniden bağlanılıyor.");
    return () => events.close();
  }, [terminalId]);

  function resetCustomerFields(nextIdNumber = "") {
    setIdNumber(nextIdNumber);
    setFirstName("");
    setLastName("");
    setPhone("");
    setCity("");
    setState("");
    setNeighborhood("");
    setAddressLine("");
    setAddressNumber("");
    setCustomerStep("voice");
    setCustomerTranscript("");
    setFormMessage("");
    setPrivacyCleared(false);
  }

  useEffect(() => {
    if (!session?.id || activeSessionRef.current === session.id) return;
    activeSessionRef.current = session.id;
    if (!["customer_onboarding", "customer_review"].includes(session.status)) return;
    setIndependentMode(false);
    setIndependentComplete(false);
    resetCustomerFields(session.customerLookupId || "");
  }, [session?.id]);

  useEffect(() => {
    if (!session) return;
    const enteringOnboarding =
      session.status === "customer_onboarding" && previousStatusRef.current !== "customer_onboarding";
    previousStatusRef.current = session.status;
    if (!enteringOnboarding) return;
    setIndependentMode(false);
    setIndependentComplete(false);
    resetCustomerFields(session.customerLookupId || "");
  }, [session?.status, session?.customerLookupId]);

  useEffect(() => {
    const pairedComplete = session && ["customer_complete", "sale_complete"].includes(session.status);
    if (!pairedComplete && !independentComplete) return undefined;
    const timer = setTimeout(() => {
      setIdNumber("");
      setFirstName("");
      setLastName("");
      setPhone("");
      setCity("");
      setState("");
      setNeighborhood("");
      setAddressLine("");
      setAddressNumber("");
      setCustomerTranscript("");
      setPrivacyCleared(true);
    }, 10_000);
    return () => clearTimeout(timer);
  }, [session?.status, independentComplete]);

  async function updateSession(patch) {
    if (!session?.id) return;
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) throw new Error("Kayıt durumu güncellenemedi.");
  }

  function startIndependentProfile() {
    setIndependentMode(true);
    setIndependentComplete(false);
    resetCustomerFields("");
    setFormMessage("Kimlik, ad, telefon ve adres alanlarını söyleyin ya da elle girin.");
  }

  async function openManualForm() {
    setCustomerStep("review");
    setFormMessage(independentMode ? "Müşteri ve adres alanlarını ayrı ayrı doldurun." : "Eksik alanları ayrı ayrı doldurun.");
    if (!independentMode) {
      await updateSession({ status: "customer_review", displayProgress: "review" });
    }
  }

  function applyProfileToForm(profile, includeEmpty = false) {
    const next = normalizeCustomerProfile(profile) || emptyCustomerDetails();
    const nextIdNumber = String(next.idNumber || "").replace(/\D/g, "").slice(0, 11);
    if (nextIdNumber || includeEmpty) setIdNumber(nextIdNumber);
    if (next.firstName || includeEmpty) setFirstName(next.firstName || "");
    if (next.lastName || includeEmpty) setLastName(next.lastName || "");
    if (next.phone || includeEmpty) setPhone(sanitizePhoneNumber(next.phone));
    if (next.city || includeEmpty) setCity(next.city || "");
    if (next.state || includeEmpty) setState(next.state || "");
    if (next.neighborhood || includeEmpty) setNeighborhood(next.neighborhood || "");
    if (next.addressLine || includeEmpty) setAddressLine(next.addressLine || "");
    if (next.addressNumber || includeEmpty) setAddressNumber(next.addressNumber || "");
  }

  async function handleCustomerTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomerTranscript(trimmed);

    const interpreted = await interpretTranscript(trimmed, "customer");
    const fallback = parseCustomerDetails(trimmed);
    const interpretedId = String(interpreted?.customer?.idNumber || "").replace(/\D/g, "").slice(0, 11);
    const interpretedName = splitCustomerName(interpreted?.customer?.name);
    const parsed = {
      idNumber: interpretedId.length === 11 ? interpretedId : fallback.idNumber,
      firstName: cleanCustomerField(interpreted?.customer?.firstName) || interpretedName.firstName || fallback.firstName,
      lastName: cleanCustomerField(interpreted?.customer?.lastName) || interpretedName.lastName || fallback.lastName,
      phone: sanitizePhoneNumber(interpreted?.customer?.phone) || fallback.phone,
      city: cleanCustomerField(interpreted?.customer?.city) || fallback.city,
      state: cleanCustomerField(interpreted?.customer?.state) || fallback.state,
      neighborhood: cleanCustomerField(interpreted?.customer?.neighborhood) || fallback.neighborhood,
      addressLine: cleanCustomerField(interpreted?.customer?.addressLine) || fallback.addressLine,
      addressNumber: cleanCustomerField(interpreted?.customer?.addressNumber) || fallback.addressNumber
    };
    const nextProfile = normalizeCustomerProfile({ ...currentCustomerDraft, ...parsed });
    applyProfileToForm(parsed);

    const filled = [
      nextProfile?.idNumber?.length === 11,
      nextProfile?.firstName,
      nextProfile?.lastName,
      sanitizePhoneNumber(nextProfile?.phone).length >= 10,
      nextProfile?.city,
      nextProfile?.state,
      nextProfile?.neighborhood,
      nextProfile?.addressLine,
      nextProfile?.addressNumber
    ].filter(Boolean).length;
    setFormMessage(filled === 9 ? "Bilgileri kontrol edip onaylayın." : "Eksik alanları tekrar söyleyin veya elle düzeltin.");
    setCustomerStep("review");
    if (!independentMode) {
      await updateSession({ status: "customer_review", displayProgress: "review" });
    }
  }

  async function submitCustomer(event) {
    event.preventDefault();
    const customer = normalizeCustomerProfile(currentCustomerDraft);
    if (!customerFormComplete(customer)) {
      setFormMessage("Kimlik, ad, soyad, telefon ve adres alanlarını tamamlayın.");
      return;
    }

    try {
      setFormMessage("Kaydediliyor.");
      if (independentMode) {
        const savedCustomer = await createCustomerProfile(customer);
        applyProfileToForm(savedCustomer, true);
        setIndependentComplete(true);
        setCustomerStep("complete");
        setFormMessage("Profil oluşturuldu.");
        return;
      }

      await updateSession({ status: "customer_complete", customer, displayProgress: "complete" });
    } catch (error) {
      setFormMessage(error.message || "Kayıt tamamlanamadı.");
    }
  }

  const formReady = customerFormComplete(currentCustomerDraft);
  const pairedOnboardingActive = session && ["customer_onboarding", "customer_review"].includes(session.status);
  const profileActive = independentMode || pairedOnboardingActive;
  const pairedCompleted = session && ["customer_complete", "sale_complete"].includes(session.status);
  const completed = independentComplete || (!independentMode && pairedCompleted);
  const connectionLabel = terminalId ? "Bağlı" : "Bağımsız";
  const voiceTitle = independentMode ? "Müşteri bilgilerinizi söyleyin" : "Ad, telefon ve adres bilgilerini söyleyin";
  const voiceCopy = independentMode
    ? "T.C. kimlik, ad, soyad, telefon, şehir, state/ilçe, mahalle, adres satırı ve adres numarasını tek seferde söyleyebilir ya da formda ayrı ayrı düzeltebilirsiniz."
    : `Kimlik numarası ${maskId(idNumber)} olarak hazır. Kalan bilgileri söyleyebilir ya da formda ayrı ayrı düzeltebilirsiniz.`;

  return (
    <main className="customer-shell">
      <header className="customer-header">
        <div className="brand-lockup"><span className="brand-mark">R</span><div><strong>RapidAI</strong><span>Müşteri ekranı</span></div></div>
        <span className={`customer-connection ${terminalId ? "connected" : "standalone"}`}><span className="connection-dot" /> {connectionLabel}</span>
      </header>

      <section className="customer-workspace">
        {!profileActive && !completed && (
          <div className="customer-state waiting">
            {terminalId ? <Monitor size={38} /> : <UserPlus size={38} />}
            <h1>{terminalId ? "Satış temsilcisi bekleniyor" : "Müşteri profilinizi oluşturun"}</h1>
              <p>
                {terminalId
                  ? "Kayıt gerektiğinde bu ekran otomatik açılır. İsterseniz müşteri profilini bağımsız olarak da oluşturabilirsiniz."
                  : "Kimlik, iletişim ve adres bilgilerinizi ayrı alanlarla güvenli şekilde kaydedebilirsiniz."}
              </p>
            <button type="button" className="primary" onClick={startIndependentProfile}><UserPlus size={17} /> Müşteri profili oluştur</button>
          </div>
        )}

        {profileActive && !completed && customerStep === "voice" && (
          <div className="customer-stage">
            <p className="stage-label">{independentMode ? "Bağımsız müşteri profili" : "Müşteri kaydı"}</p>
            <h1>{voiceTitle}</h1>
            <p className="stage-copy">{voiceCopy}</p>
            {independentMode && (
              <div className="identity-entry customer-identity-entry">
                <label htmlFor="customer-id-voice">T.C. kimlik numarası</label>
                <input
                  id="customer-id-voice"
                  inputMode="numeric"
                  autoComplete="off"
                  value={idNumber}
                  onChange={(event) => setIdNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
                  placeholder="11 hane"
                />
              </div>
            )}
            <HoldToTalk voice={customerVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
            {customerTranscript && <Transcript text={customerTranscript} />}
            {formMessage && <StatusMessage message={formMessage} />}
            <button type="button" className="text-action" onClick={openManualForm}><Keyboard size={17} /> Formu elle doldur</button>
          </div>
        )}

        {profileActive && !completed && customerStep === "review" && (
          <form onSubmit={submitCustomer} className="customer-stage customer-review">
            <p className="stage-label">Bilgileri kontrol edin</p>
            <h1>Kayıt bilgileri</h1>
            <HoldToTalk voice={customerVoice} idleText="Basılı tut, bilgileri söyle" activeText="Bırakınca güncellenecek" compact />
            {customerTranscript && <Transcript text={customerTranscript} />}
            <label htmlFor="customer-id">T.C. kimlik numarası</label>
            <input
              id="customer-id"
              inputMode="numeric"
              autoComplete="off"
              className={idNumber.length !== 11 ? "needs-attention" : ""}
              value={idNumber}
              disabled={!independentMode}
              onChange={(event) => setIdNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="11 hane"
            />

            <div className="customer-field-grid">
              <label htmlFor="first-name">
                Ad
                <input
                  id="first-name"
                  autoComplete="given-name"
                  className={!firstName.trim() ? "needs-attention" : ""}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>
              <label htmlFor="last-name">
                Soyad
                <input
                  id="last-name"
                  autoComplete="family-name"
                  className={!lastName.trim() ? "needs-attention" : ""}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </label>
            </div>

            <label htmlFor="phone">Telefon numarası</label>
            <input
              id="phone"
              inputMode="tel"
              autoComplete="tel"
              className={sanitizePhoneNumber(phone).length < 10 ? "needs-attention" : ""}
              value={phone}
              onChange={(event) => setPhone(sanitizePhoneNumber(event.target.value))}
              placeholder="05xx xxx xx xx"
            />

            <div className="customer-field-grid triple">
              <label htmlFor="city">
                Şehir
                <input
                  id="city"
                  autoComplete="address-level1"
                  className={!city.trim() ? "needs-attention" : ""}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </label>
              <label htmlFor="state">
                State / İlçe
                <input
                  id="state"
                  autoComplete="address-level2"
                  className={!state.trim() ? "needs-attention" : ""}
                  value={state}
                  onChange={(event) => setState(event.target.value)}
                />
              </label>
              <label htmlFor="neighborhood">
                Mahalle
                <input
                  id="neighborhood"
                  className={!neighborhood.trim() ? "needs-attention" : ""}
                  value={neighborhood}
                  onChange={(event) => setNeighborhood(event.target.value)}
                />
              </label>
            </div>

            <div className="customer-address-grid">
              <label htmlFor="address-line">
                Adres satırı
                <input
                  id="address-line"
                  autoComplete="street-address"
                  className={!addressLine.trim() ? "needs-attention" : ""}
                  value={addressLine}
                  onChange={(event) => setAddressLine(event.target.value)}
                  placeholder="Cadde, sokak, site veya bina"
                />
              </label>
              <label htmlFor="address-number">
                Adres no
                <input
                  id="address-number"
                  className={!addressNumber.trim() ? "needs-attention" : ""}
                  value={addressNumber}
                  onChange={(event) => setAddressNumber(event.target.value)}
                  placeholder="No"
                />
              </label>
            </div>

            {formMessage && <StatusMessage message={formMessage} />}
            <div className="stage-actions">
              <button className="primary" disabled={!formReady}><UserPlus size={17} /> {independentMode ? "Profili oluştur" : "Kaydı tamamla"}</button>
              <button type="button" onClick={() => setCustomerStep("voice")}><RotateCcw size={17} /> Tekrar söyle</button>
            </div>
          </form>
        )}

        {completed && !privacyCleared && (
          <div className="customer-state complete">
            <CheckCircle2 size={48} />
            <h1>{independentComplete ? "Profil oluşturuldu" : "Kayıt tamamlandı"}</h1>
            <p>{independentComplete ? "Bilgileriniz kaydedildi. Bu ekran 10 saniye içinde temizlenecek." : "Satış temsilcisi işlemi tamamlıyor. Bu ekran 10 saniye içinde temizlenecek."}</p>
          </div>
        )}

        {completed && privacyCleared && (
          <div className="customer-state waiting">
            <Check size={38} />
            <h1>Ekran temizlendi</h1>
            <p>Bilgileriniz artık bu ekranda gösterilmiyor.</p>
            <button type="button" className="primary" onClick={startIndependentProfile}><UserPlus size={17} /> Yeni profil oluştur</button>
          </div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
