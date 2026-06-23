# 🩺 Çocuklar İçin Diyabet Risk Tahmin Uygulaması

Çocuklarda ve bireylerde diyabet riskini tahmin etmek, takip etmek ve aile içi sağlık yönetimini kolaylaştırmak için geliştirilmiş **Full-Stack** mobil uygulamadır.

---

## 🏗 Proje Yapısı

| Katman | Teknoloji |
|--------|-----------|
| 📱 Mobil (Frontend) | React Native (CLI) + TypeScript |
| ⚙️ Backend API | Node.js & Express.js |
| 🤖 Yapay Zeka (ML) | Python + FastAPI + Scikit-learn |
| 🗄️ Veritabanı | Supabase (PostgreSQL) |
| 🔐 Kimlik Doğrulama | Supabase Auth |

---

## 📱 Uygulama Ekranları & Kullanıcı Akışı

```
Giriş Ekranı (LoginScreen)
    ├── Kayıt Ol → RegisterScreen
    └── Giriş Yap → PanelSelectionScreen
                        ├── 👶 Çocuk Paneli (ChildDashboard)
                        │       ├── Sağlık durumu testi (tahmin)
                        │       ├── Besin / Spor / Su ekleme
                        │       └── Onaya gönder → Ebeveyn Paneli
                        │
                        └── 🧑 Yetişkin Seçim Ekranı (AdultChoiceScreen)
                                ├── 👤 Bireysel → PredictionScreen → IndividualDashboard
                                │       ├── Risk tahmini (Güncel Durum)
                                │       ├── Besin / Spor / Su geçmişi
                                │       └── Diyabet rehberi (Ne yemeli / Kaçınılması gerekenler)
                                │
                                └── 👨‍👩‍👧 Ebeveyn → ParentDashboard
                                        ├── Çocuğun sağlık verisi & toplam puanı
                                        ├── Onay bekleyen aktiviteler
                                        └── Geçmiş aktiviteler
```

---

## 🛠 Kurulum

### 1. Depoyu Klonlayın
```bash
git clone <repo-url>
cd ChildDbts
```

### 2. Mobil Uygulama Bağımlılıkları
```bash
npm install
```

### 3. Backend Bağımlılıkları
```bash
cd backend
npm install
```

### 4. Python (ML Servisi) Bağımlılıkları
```bash
cd ml-service
pip install -r requirements.txt
```

> Gerekli kütüphaneler: `fastapi`, `uvicorn`, `scikit-learn`, `pandas`, `numpy`, `pydantic`

---

## ⚙️ Ortam Değişkenleri (.env)

`backend/.env` dosyası oluşturun:

```env
PORT=3001
SUPABASE_URL=SİZİN_SUPABASE_URL_ADRESİNİZ
SUPABASE_KEY=SİZİN_SUPABASE_ANON_KEY_ANAHTARINIZ
```

---

## 🗄️ Supabase Veritabanı Şeması

Supabase SQL Editor'da şu komutları çalıştırın:

```sql
-- Tahminler tablosu
ALTER TABLE predictions ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'adult';
ALTER TABLE predictions ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Aktiviteler tablosu
ALTER TABLE activities ADD COLUMN IF NOT EXISTS duration TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS quantity TEXT;
ALTER TABLE activities ALTER COLUMN user_id DROP NOT NULL;
```

---

## 🚀 Çalıştırma (3 Terminal Gerekir)

### Terminal 1 — 🤖 Python ML Servisi
```bash
cd ml-service
python main.py
```
Terminalde şunu görmelisiniz:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```
> ML servisi, diyabet risk tahminlerini makine öğrenmesi modeli ile hesaplar.  
> `main.py` çalıştığında FastAPI sunucusu `http://127.0.0.1:8000` adresinde ayağa kalkar.  
> Node.js backend bu servise `POST /predict` ile istek gönderir.

> ⚠️ **Not:** `model.pkl` ve `model_columns.pkl` dosyaları boyutu nedeniyle repoya dahil edilmemiştir.  
> Modeli yeniden oluşturmak için:
> ```bash
> cd ml-service
> python train_model.py
> ```

### Terminal 2 — ⚙️ Node.js Backend
```bash
cd backend
node index.js
```
Terminalde şunu görmelisiniz:
```
Supabase client initialized.
Server is running on http://localhost:3001
```

### Terminal 3 — 📱 Mobil Uygulama
```bash
# Önce Android Emülatörünüzü açın (Android Studio)
npm run android
```

---

## 🤖 Python ML Servisi Detayları

`ml-service/main.py` dosyası **FastAPI** ile çalışan bir REST API sunucusudur.

### Nasıl Çalışır?
1. Node.js backend, kullanıcının girdiği sağlık verilerini (yaş, BMI, HbA1c, kan şekeri vb.) Python servisine gönderir.
2. Python servisi bu verileri eğitilmiş **Scikit-learn** modeline besler.
3. Model, diyabet olasılığını `0.0 - 1.0` arasında bir skor olarak döndürür.
4. Bu skor `%0 - %100` risk puanına dönüştürülür ve kullanıcıya gösterilir.

### Endpoint
```
POST http://127.0.0.1:8000/predict
Content-Type: application/json

{
  "age": 12,
  "bmi": 22.5,
  "HbA1c_level": 5.7,
  "blood_glucose_level": 120,
  "hypertension": 0,
  "heart_disease": 0,
  "gender_Female": 1,
  "gender_Male": 0,
  ...
}
```

### ⚠️ Pydantic Uyarısı
Terminalde şu uyarıyı görebilirsiniz, bu zararsızdır:
```
PydanticDeprecatedSince20: The `dict` method is deprecated; use `model_dump` instead.
```
Servisi güncellemek isterseniz `main.py` içindeki `data.dict()` satırını `data.model_dump()` ile değiştirin.

---

## 📝 Önemli Notlar

- **Android Emülatör**: `localhost` yerine `10.0.2.2` IP'si kullanılır. Uygulama buna göre yapılandırılmıştır.
- **Port 8081 Çakışması**: `npm run android` öncesinde eski Metro süreçlerini sonlandırın: `taskkill /F /IM node.exe`
- **IDE Uyarıları**: `shared-testutil.jar` eksikliğine dair uyarılar yalnızca editör seviyesindedir, derlemeyi etkilemez.
- **Oturum**: Veriler kullanıcı `user_id`'sine göre Supabase'de ayrı tutulur. Farklı hesaplar birbirinin verilerini göremez.

---

## 👥 Kullanıcı Rolleri

| Rol | Açıklama |
|-----|----------|
| 👤 Bireysel Yetişkin | Risk tahmini yapar, kendi sağlık geçmişini takip eder |
| 👶 Çocuk | Besin/spor/su girer, ebeveynden onay bekler, puan kazanır |
| 👨‍👩‍👧 Ebeveyn | Çocuğun sağlık verilerini görür, aktiviteleri onaylar/reddeder |

---

## 📊 Veri Kaynakları

Makine öğrenmesi modelini eğitmek için kullanılan veri setleri:

| Veri Seti | Kaynak | Dosya Adı |
|-----------|--------|-----------|
| Diabetes Prediction Dataset | [Kaggle — iammustafatz](https://www.kaggle.com/datasets/iammustafatz/diabetes-prediction-dataset) | `diabetes_prediction_dataset.csv` |
| Diabetes Dataset (diabetes_dataset00) | [Kaggle — ankitbatra1210](https://www.kaggle.com/datasets/ankitbatra1210/diabetes-dataset) | `diabetes_dataset00.csv` |

> 📁 İndirilen CSV dosyalarını `ml-service/` klasörüne yerleştirin:
> ```
> ml-service/
> ├── diabetes_prediction_dataset.csv
> ├── diabetes_dataset00.csv
> ├── main.py
> └── train_model.py
> ```
> Ardından modeli eğitmek için `python train_model.py` komutunu çalıştırın.

---

Geliştiren: Aysenur Sariot
