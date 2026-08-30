# 🚀 POC Tracker

POC Tracker, kurumsal ekiplerin Proof of Concept (POC) süreçlerini, müşteri ilişkilerini, ürünlerini ve aşamalarını uçtan uca takip etmelerini sağlayan full-stack bir yönetim platformudur.

---

## 🛠️ Mimari ve Teknolojiler

- **Backend:** Java 21, Spring Boot 4.1.0, Spring Security, Spring Data JPA, JJWT (0.12.5), MySQL Connector/J
- **Frontend:** React 19, TypeScript, Vite 8, React Router v7, Recharts, Axios, PostCSS & Autoprefixer
- **Veritabanı:** MySQL 8.0
- **Sunucu & Konteynerizasyon:** Docker, Docker Compose, Nginx

---

## ⚡ Hızlı Başlangıç (Docker ile Çalıştırma)

Projeyi yerel bağımlılık (Java, Node.js, MySQL) kurmadan tek komutla ayağa kaldırabilirsiniz.

### 1. Gereksinimler
- Docker Desktop (veya Docker Engine & Docker Compose)

### 2. Konteynerleri Başlatın
Proje ana dizininde aşağıdaki komutu çalıştırın:

docker compose up --build

---

## 🌐 Erişim Adresi

http://localhost

---

## 🔑 Varsayılan Giriş Bilgileri

Sistem ilk kez başlatıldığında varsayılan yönetici hesabı otomatik tanımlanır:

- E-posta: admin@test.com
- Şifre: admin123

---

## 📋 Temel Özellikler

- Dashboard: POC süreçlerinin durum dağılımı ve grafiklerle görselleştirilmiş metrik analizi (Recharts).
- POC Yönetimi: Müşteri, sorumlu ekip üyesi, başlangıç ve bitiş tarihlerine göre süreç takibi.
- Müşteri & Ürün Yönetimi: Dinamik kayıt, listeleme ve filtreleme altyapısı.
- Takvim Görünümü: Süreçlerin takvim üzerinden zaman çizelgesi takibi.
- Güvenlik & Rol Yönetimi: JJWT tabanlı güvenli oturum ve rol bazlı yetkilendirme.

---