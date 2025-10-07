# Kuvaka - Backend Lead Scoring Service

This project is a backend API service that scores leads based on product/offers and prospect data.  
It uses **rule-based logic** + **AI reasoning** (OpenAI GPT model) to classify lead buying intent (High / Medium / Low) and assign a score.

---

## 🚀 Live Deployment
This backend is deployed at:  
**[https://kuvaka-zmdn.onrender.com](https://kuvaka-zmdn.onrender.com)**

---

## 📦 Features

- Accept product/offer details via API.
- Upload leads as CSV.
- Score leads combining rule-based logic and AI reasoning.
- Retrieve results in JSON format.
- Optional CSV export of scored leads.

---

## ⚙️ API Endpoints

### **1. POST `/offer`**
Add a product/offer for scoring.

**Request**
```bash
curl -X POST https://kuvaka-zmdn.onrender.com/offer \
  -H "Content-Type: application/json" \
  -d '{
    "name": "AI Outreach Automation",
    "value_props": ["24/7 outreach", "6x more meetings"],
    "ideal_use_cases": ["B2B SaaS mid-market"]
  }'
```

**Response**
```json
{
  "message": "Offer saved successfully"
}
```

---

### **2. POST `/leads/upload`**
Upload a CSV file containing leads.

**CSV format**
```csv
name,role,company,industry,location,linkedin_bio
Ava Patel,Head of Growth,FlowMetrics,B2B SaaS mid-market,NY,"Growth leader in SaaS automation"
John Doe,Engineer,Acme Corp,Manufacturing,CA,"Software developer"
```

**Request**
```bash
curl -X POST https://kuvaka-zmdn.onrender.com/leads/upload \
  -F "file=@leads.csv"
```

**Response**
```json
{
  "message": "Leads uploaded successfully"
}
```

---

### **3. POST `/score`**
Run scoring pipeline for uploaded leads.

**Request**
```bash
curl -X POST https://kuvaka-zmdn.onrender.com/score
```

**Response**
```json
{
  "message": "Scoring completed successfully"
}
```

---

### **4. GET `/results`**
Retrieve scored leads.

**Request**
```bash
curl https://kuvaka-zmdn.onrender.com/results
```

**Response**
```json
[
  {
    "name": "Ava Patel",
    "role": "Head of Growth",
    "company": "FlowMetrics",
    "intent": "High",
    "score": 85,
    "reasoning": "Fits ICP SaaS mid-market and role is decision maker."
  }
]
```

---

### **5. GET `/export`** (Optional)
Export scored results as CSV.

**Request**
```bash
curl https://kuvaka-zmdn.onrender.com/export > results.csv
```

**Response**
Downloads `results.csv` containing all scored leads.

---

## ⚙️ Setup Instructions (Local)

1. Clone the repo:
```bash
git clone https://github.com/kgaur032/kuvaka.git
cd kuvaka
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
PORT=3000
```

4. Run locally:
```bash
npm run dev
```

Server will start on `http://localhost:3000`.

---

## 📜 Scoring Logic

**Rule Layer (Max 50 points):**
- Role relevance:
  - Decision maker (+20)
  - Influencer (+10)
  - Else 0
- Industry match:
  - Exact ICP (+20)
  - Adjacent (+10)
  - Else 0
- Data completeness:
  - All fields present (+10)

**AI Layer (Max 50 points):**
- Sends prospect + offer details to OpenAI GPT model.
- AI returns intent label and reasoning.
- High = 50, Medium = 30, Low = 10.

**Final Score** = rule_score + ai_points

---

## 📌 Notes
- Ensure `.env` contains your `OPENAI_API_KEY` and model.
- If no API key is found, a heuristic fallback scoring will be used.
- Deploys tested on Render.com.

---

**Deployed Backend URL:**  
[https://kuvaka-zmdn.onrender.com](https://kuvaka-zmdn.onrender.com)
