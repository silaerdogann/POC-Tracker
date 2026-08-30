import type { Customer, Poc, PocNote, PocTask, Product } from "../types";

// NOT: Bu dosya sadece backend hazır olana kadar UI'ı geliştirebilmek için var.
// İlerleyen fazda bunun yerini gerçek API çağrıları (src/api/*) alacak.
// Böylece frontend'i "gerçek veri gelecekmiş gibi" tasarlamayı öğreniyoruz.

export const PRODUCTS: Product[] = [
  { code: "TDM", name: "Test Data Management" },
  { code: "DATA_PRIVACY", name: "Data Privacy" },
  { code: "DATA_TOUCH", name: "Data Touch" },
];

export const mockCustomers: Customer[] = [
  {
    id: "c1",
    name: "Anadolu Sigorta",
    sector: "Sigorta",
    contactName: "Elif Kaya",
    contactEmail: "elif.kaya@anadolusigorta.example",
    createdAt: "2026-05-02",
  },
  {
    id: "c2",
    name: "Vakıf Katılım",
    sector: "Bankacılık",
    contactName: "Murat Demir",
    contactEmail: "murat.demir@vakifkatilim.example",
    createdAt: "2026-05-10",
  },
  {
    id: "c3",
    name: "Türk Telekom",
    sector: "Telekomünikasyon",
    contactName: "Ayşe Yıldız",
    contactEmail: "ayse.yildiz@turktelekom.example",
    createdAt: "2026-06-01",
  },
];

export const mockPocs: Poc[] = [
  {
    id: "p1",
    customerId: "c1",
    productCode: "DATA_PRIVACY",
    title: "Poliçe verisi maskeleme POC",
    startDate: "2026-06-15",
    endDate: "2026-07-31",
    status: "IN_PROGRESS",
    owners: ["Ahmet Yılmaz"],
    createdAt: "2026-06-10",
  },
  {
    id: "p2",
    customerId: "c2",
    productCode: "TDM",
    title: "Test ortamı veri üretimi POC",
    startDate: "2026-06-01",
    endDate: "2026-07-10",
    status: "AT_RISK",
    owners: ["Ahmet Yılmaz", "Zeynep Arslan"],
    createdAt: "2026-05-25",
  },
  {
    id: "p3",
    customerId: "c3",
    productCode: "DATA_TOUCH",
    title: "Müşteri veri kalitesi POC",
    startDate: "2026-04-01",
    endDate: "2026-05-15",
    status: "COMPLETED_WON",
    owners: ["Zeynep Arslan"],
    createdAt: "2026-03-20",
  },
];

export const mockTasks: PocTask[] = [
  { id: "t1", pocId: "p1", title: "Ortam erişimlerinin sağlanması", assignee: "Ahmet Yılmaz", dueDate: "2026-06-20", status: "DONE", createdAt: "2026-06-10" },
  { id: "t2", pocId: "p1", title: "Maskeleme kurallarının tanımlanması", assignee: "Ahmet Yılmaz", dueDate: "2026-07-05", status: "IN_PROGRESS", createdAt: "2026-06-12" },
  { id: "t3", pocId: "p2", title: "Kaynak veritabanı bağlantısı", assignee: "Zeynep Arslan", dueDate: "2026-06-10", status: "DONE", createdAt: "2026-06-01" },
  { id: "t4", pocId: "p2", title: "Performans testleri", assignee: "Ahmet Yılmaz", dueDate: "2026-07-01", status: "TODO", createdAt: "2026-06-15" },
];

export const mockNotes: PocNote[] = [
  { id: "n1", pocId: "p1", author: "Ahmet Yılmaz", content: "Müşteri tarafı VPN erişiminde gecikme yaşandı, IT ekibiyle görüşüldü.", createdAt: "2026-06-18" },
  { id: "n2", pocId: "p2", author: "Zeynep Arslan", content: "Müşteri beklenenden büyük veri seti istiyor, süre riskte.", createdAt: "2026-06-20" },
];
