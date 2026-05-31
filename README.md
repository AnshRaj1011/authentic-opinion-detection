# 🔍 Authentic Opinion Detection

A **DAA (Design and Analysis of Algorithms)** based review classification system that detects genuine, suspicious, and fake product reviews using multiple classic algorithms.

---

## 📁 Project Structure

```
authentic-opinion-detection/
├── api/
│   ├── server.js          # Express.js backend API
│   └── package.json       # Node.js dependencies
├── cpp/
│   ├── main.cpp           # C++ console application
│   ├── genuine.txt        # Genuine words dataset
│   └── fake.txt           # Fake words dataset
├── frontend/
│   ├── index.html         # Main UI
│   ├── style.css          # Stylesheet
│   └── script.js          # Frontend logic
└── README.md
```

---

## ⚙️ Algorithms Used

| Algorithm       | Purpose                                      |
|----------------|----------------------------------------------|
| Quick Sort      | Sort word arrays for efficient lookup        |
| Binary Search   | Search genuine/fake word lists               |
| Frequency Count | Detect word repetition (spam signals)        |
| Greedy Scoring  | Build score incrementally from signals       |
| KMP             | Detect positive phrases (e.g. "highly recommended") |
| Rabin-Karp      | Detect suspicious phrases (e.g. "scam seller") |
| Hashing         | Duplicate review detection via Set           |
| Merge Sort      | Sort products by average review score        |

---

## 🚀 How to Run

### Option 1: Web App (API + Frontend)

**Step 1 — Start the API server**
```bash
cd api
npm install
npm start
```
Server runs on: `http://localhost:3000`

**Step 2 — Open the frontend**

Open `frontend/index.html` directly in your browser, or use the Live Server extension in VS Code.

> ✅ Recommended: Install the **Live Server** VS Code extension, right-click `index.html` → *Open with Live Server*

---

### Option 2: C++ Console App

```bash
cd cpp
g++ -o main main.cpp
./main
```

> Make sure `genuine.txt` and `fake.txt` are in the same directory as the compiled binary.

---

## 📊 Score Classification

| Score Range | Classification |
|------------|---------------|
| 75 – 100   | ✅ Genuine     |
| 40 – 74    | ⚠️ Suspicious  |
| 0 – 39     | ❌ Fake        |

---

## 🛠️ Prerequisites

- **Node.js** v16+ (for API)
- **g++** / any C++11 compiler (for C++ app)
- A modern browser (Chrome/Firefox/Edge)

---

## 👥 Team

DAA Project — Graphic Era Hill University  
Subject: Design and Analysis of Algorithms
