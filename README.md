# 🐦 BirdSense — Smart Bird Sound Recognition & Information System

## 📌 Project Overview

BirdSense is an AI-powered web application designed to identify bird species from audio recordings. The system uses machine learning techniques to analyze sound patterns and classify bird species with high accuracy. It also provides detailed information about Indian bird species including habitat, images, and scientific classification.

---

## 🎯 Objectives

* To develop an intelligent system for bird sound recognition
* To provide a centralized database of Indian bird species
* To enable real-time audio-based predictions
* To enhance user interaction through dashboards and analytics

---

## ✨ Key Features

### 🎤 Smart Sound Recognition

* Upload audio (MP3/WAV) or record live
* Fast prediction (< 2 seconds)
* Handles raw audio input for better accuracy

### 📊 Confidence-Based Prediction

* Displays prediction with confidence score
* Uses threshold (≥ 75%) to ensure accuracy
* Detects unknown sounds as **“Unrecognized”**

### 🐦 Bird Information System

* Bird images (Unsplash / Wikimedia)
* Habitat, region, and scientific details
* Easy browsing and filtering

### 🔍 Search & Filter

* Search by bird name (common/scientific)
* Filter by category and region

### 👤 Authentication System

* Secure login/register using JWT
* Role-based access:

  * User
  * Admin

### 🛠️ Admin Panel

* Manage bird data
* Upload datasets
* Monitor system logs

### 📈 User Dashboard

* View prediction history
* Track usage

### 🌊 Audio Visualization

* Real-time waveform animation during recording

---

## 🏗️ System Architecture

### 🔹 Frontend

* React 18
* Tailwind CSS
* Framer Motion (animations)
* Zustand (state management)
* TanStack Query (API handling)

### 🔹 Backend

* FastAPI (Python)
* SQLAlchemy ORM
* Alembic (migrations)

### 🔹 Database

* PostgreSQL (Production)
* SQLite (Development)

### 🔹 Machine Learning

* Librosa (Audio Processing)
* Scikit-learn (SVM Model)

---

## 📁 Project Structure

```
bird-sound-system/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── context/
│   └── tailwind.config.js
│
├── backend/
│   ├── main.py
│   ├── core/
│   ├── models/
│   ├── routers/
│   ├── ml/
│   └── seed.py
│
└── model/
    ├── train.py
    ├── bird_classifier.joblib
    └── scaler.joblib
```

---

## 🚀 Working Process (Step-by-Step)

1. User uploads or records audio
2. Audio is sent to backend API
3. Feature extraction using Librosa:

   * MFCC
   * Chroma
   * Spectral Features
4. Feature vector passed to SVM model
5. Model predicts bird species
6. Confidence score is calculated
7. Result is displayed:

   * If confidence ≥ 75% → Bird Name
   * Else → “Unrecognized”
8. Result stored in database

---

## 🧠 Machine Learning Details

### Feature Extraction

* MFCC (80 features)
* Chroma (24 features)
* Spectral Contrast (14 features)
* Additional features (18)

👉 Total: **136 features**

### Model Used

* Algorithm: Support Vector Machine (SVM)
* Kernel: RBF

---

## 🔐 Security Features

* JWT Authentication
* Password hashing using bcrypt
* Role-based access control

---

## 🗄️ Database Design (Example Table)

### Users Table

| Column Name   | Data Type    | Description |
| ------------- | ------------ | ----------- |
| user_id       | INT          | Primary Key |
| username      | VARCHAR(50)  | Unique      |
| password_hash | VARCHAR(255) | Encrypted   |
| role          | VARCHAR(20)  | Admin/User  |
| created_at    | DATETIME     | Timestamp   |

---

## 📊 Advantages

* Fast and accurate predictions
* User-friendly interface
* Scalable architecture
* Real-time processing

---

## ⚠️ Limitations

* Requires quality audio for best results
* Limited dataset may affect accuracy
* Background noise may impact predictions

---

## 🔮 Future Scope

* Deep Learning (CNN models)
* Mobile application
* Real-time bird detection using live streaming
* Larger dataset integration

---

## 👨‍💻 Author

**Indrajeet Pawar**

---

## 📌 Conclusion

BirdSense is an intelligent and scalable solution that combines machine learning with modern web technologies to create a powerful bird sound recognition system. It demonstrates real-world application of AI in environmental and wildlife domains.
