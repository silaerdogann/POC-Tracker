// Bu dosya, ileride Java tarafındaki Entity/DTO'larla birebir eşleşecek
// "domain model"i tanımlar. Frontend'i mock veriyle geliştirirken bile
// tipleri gerçek backend sözleşmesiymiş gibi düşünmek, API entegrasyonuna
// geçişi çok kolaylaştırır.

export type ProductCode = "TDM" | "DATA_PRIVACY" | "DATA_TOUCH";

export interface Product {
  code: ProductCode;
  name: string;
}

export interface Customer {
  id: number;
  name: string;
  sector: string;
  contactName: string;
  contactEmail: string;
  createdAt: string; // ISO date
}

export type PocStatus =
  | "PLANNED"       // Planlandı
  | "IN_PROGRESS"    // Devam ediyor
  | "AT_RISK"        // Riskli / gecikiyor
  | "COMPLETED_WON"  // Tamamlandı - başarılı
  | "COMPLETED_LOST" // Tamamlandı - kaybedildi
  | "CANCELLED";     // İptal

export interface Poc {
  id: number;
  customer: Customer;
  productCode: ProductCode | null;
  product: ManagedProduct | null;
  title: string;
  startDate: string; // ISO date
  endDate: string;   // ISO date
  status: PocStatus;
  owners: string[];  // sorumlu kişiler
  createdAt: string;
}

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export interface PocTask {
  id: number;
  poc: Poc;
  title: string;
  assignee: string;
  dueDate: string | null;
  status: TaskStatus;
  createdAt: string;
}

export interface PocNote {
  id: number;
  poc: Poc;
  author: string;
  content: string;
  createdAt: string;
}

export type UserRole = "ADMIN" | "USER";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export type MeetingStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

export interface Meeting {
  id: number;
  poc: Poc;
  meetingDate: string;
  notes: string;
  requirements: string;
  status: MeetingStatus;
  createdAt: string;
}

// Bu tipleri kendi src/types/index.ts dosyanın SONUNA ekle

export interface SuccessCriterion {
  id: number;
  poc: Poc; // Poc tipi zaten dosyanda tanımlı olduğu için ayrıca import etmene gerek yok
  description: string;
  done: boolean;
  createdAt: string;
}

export interface ManagedProduct {
  id: number;
  code: string;
  name: string;
  description: string | null;
}

