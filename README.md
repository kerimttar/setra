## 🇬🇧 English

**Setra** is a dark-themed, full-stack fitness, nutrition, and body-tracking web application built for athletes who want clean, distraction-free control over their training logs, macros, hydration, daily steps, and strength progression.

### ✨ Key Features

* **🏋️ Workout & Set Tracking:** Log exercises, sets, weights, and reps by date; copy sets from your previous session with one click and track personal records (PR).
* **📋 Custom Workout Routines:** Build reusable training templates (e.g., *Push*, *Pull*, *Legs*) with target set counts and apply them to any workout day.
* **📈 1RM & Strength Analytics:** Interactive SVG charts visualizing estimated 1RM, max weight, and total volume progression per exercise.
* **🥗 Nutrition, Hydration & Steps:** Track daily calories, macros (protein, carbs, fat), water intake, and step count with customizable default or date-specific goals (*refeed / rest days*).
* **⚖️ Weight & Daily Journal:** Log body weight trends with a visual progress curve and keep daily training/energy notes.
* **🔐 Secure Auth & Account Tools:** JWT authentication, bcrypt password hashing, 6-digit OTP password reset via Gmail SMTP (or console fallback), and full **JSON / CSV** data export.

### 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Custom Dark UI), Vanilla JavaScript, Dynamic SVG Charts |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL (`pg`) |
| **Security & Mail** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `nodemailer` |

### 🚀 Setup & Running Steps

1. **Clone the repository and enter the project folder:**
   ```bash
   git clone <repository-url>
   cd kerimfit
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Create the PostgreSQL database and run the schema:**
   Create a database (for example `kerim_fit_db`) in PostgreSQL and execute your `.sql` schema file to create all tables and indexes.

4. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your PostgreSQL connection details and `JWT_SECRET`. You can optionally provide `SMTP_USER` and a Gmail App Password (`SMTP_PASS`) for password reset emails, or leave them blank to print 6-digit verification codes directly to the server console.

5. **Start the server:**
   ```bash
   npm start
   ```
   For development with automatic restarts on file changes:
   ```bash
   npm run dev
   ```

6. **Open the app in your browser:**
   Go to `http://localhost:3000`.

---

## 🇹🇷 Türkçe

**Setra**; antrenman kayıtlarını, makro hedeflerini, su ve adım takibini, vücut ağırlığı değişimini ve kuvvet gelişimini sade, koyu temalı ve dikkat dağıtmayan bir arayüzde yönetmek isteyen sporcular için geliştirilmiş full-stack bir takip uygulamasıdır.

### ✨ Öne Çıkan Özellikler

* **🏋️ Antrenman ve Set Takibi:** Tarih bazlı hareket, set, ağırlık ve tekrar kaydı; önceki antrenmandaki setleri tek tıkla kopyalama ve kişisel rekor (PR) takibi.
* **📋 Özel Antrenman Rutinleri:** Hedef set sayılarıyla kendi program şablonlarını (*Push*, *Pull*, *Bacak* vb.) oluşturma ve seçili güne tek tıkla uygulama.
* **📈 1RM ve Güç Gelişim Analizi:** Hareket bazlı tahmini 1RM, maksimum ağırlık ve toplam hacim değişimini gösteren interaktif SVG grafikler.
* **🥗 Beslenme, Su ve Adım Takibi:** Günlük kalori, makro (protein, karbonhidrat, yağ), su tüketimi ve adım sayısını genel hedeflere veya güne özel hedeflere (*refeed / dinlenme günü*) göre takip etme.
* **⚖️ Kilo Grafiği ve Gelişim Günlüğü:** Vücut ağırlığı değişimini çizgi grafik üzerinde izleme ve gün bazlı antrenman/enerji notları tutma.
* **🔐 Güvenli Kimlik Doğrulama ve Dışa Aktarma:** JWT tabanlı oturum yönetimi, bcrypt şifreleme, Gmail SMTP (veya terminal çıktısı) destekli 6 haneli şifre sıfırlama ve tüm verileri **JSON / CSV** olarak indirme.

### 🛠 Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Özel Koyu Tema), Vanilla JavaScript, Dinamik SVG Grafikler |
| **Backend** | Node.js, Express.js |
| **Veritabanı** | PostgreSQL (`pg`) |
| **Güvenlik ve E-posta** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `nodemailer` |

### 🚀 Kurulum ve Çalıştırma Adımları

1. **Depoyu klonlayın ve proje klasörüne girin:**
   ```bash
   git clone <repository-url>
   cd kerimfit
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **PostgreSQL veritabanını oluşturun ve şemayı çalıştırın:**
   PostgreSQL üzerinde veritabanınızı oluşturun (örneğin `kerim_fit_db`) ve tüm tablolar ile indeksleri oluşturmak için `.sql` şema dosyanızı çalıştırın.

4. **`.env.example` dosyasından `.env` oluşturun:**
   ```bash
   cp .env.example .env
   ```
   `.env` dosyasını açıp PostgreSQL bağlantı bilgilerinizi ve `JWT_SECRET` değerini girin. Şifre sıfırlama e-postaları için isteğe bağlı olarak `SMTP_USER` ve Gmail Uygulama Şifresi (`SMTP_PASS`) ekleyebilir veya 6 haneli doğrulama kodlarının doğrudan sunucu terminaline yazdırılması için bu alanları boş bırakabilirsiniz.

5. **Sunucuyu başlatın:**
   ```bash
   npm start
   ```
   Dosya değişikliklerinde otomatik yeniden başlatma ile geliştirme modunda çalıştırmak için:
   ```bash
   npm run dev
   ```
6. **Uygulamayı tarayıcıda açın:**
   Tarayıcınızdan `http://localhost:3000` adresine gidin.




DEMO:https://setra-kyfp.onrender.com/




 Developed by İbrahim Kerim Tatar
