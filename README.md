# KrushiRaah - Your Smart Farming Companion 🌱

Welcome to **KrushiRaah**, a comprehensive smart farming application designed to assist farmers and agricultural enthusiasts with modern, AI-driven solutions. Our goal is to empower users with actionable insights, market trends, crop recommendations, and real-time support.

---

## 🚀 Key Features

- **🌾 Crop Recommendation**: Receive tailored crop suggestions based on your region, soil type, and environmental data.
- **🔍 Disease Detection**: Upload photos of your crop leaves, and our AI will identify potential diseases and suggest actionable remedies.
- **📈 Market Prices**: Stay updated with the latest market prices for various commodities across different states and markets.
- **💬 AI Chatbot**: Get real-time answers to your farming-related queries using our advanced generative AI chatbot.
- **📰 News & Schemes**: Discover the latest agricultural news and government schemes beneficial to farmers.
- **🌍 Multi-language Support**: Experience the app in your native language with our robust i18n system.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18, Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS & shadcn-ui
- **State Management & Routing**: React Query (@tanstack/react-query), React Router DOM
- **Forms & Validation**: React Hook Form, Zod

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **AI Integration**: Google Generative AI (Gemini)
- **Server**: Uvicorn

---

## ⚙️ Prerequisites

Make sure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **Python** (v3.9 or higher)

---

## 📦 Getting Started & Installation

### 1. Clone the Repository
```bash
git clone <YOUR_GIT_URL>
cd "KrushiRaah - Your Smart Farming Companion"
```

### 2. Frontend Setup
Navigate to the project directory and install the dependencies:
```bash
npm install
```
Start the development server:
```bash
npm run dev
```
The frontend will typically run at `http://localhost:8080` (or `http://localhost:5173`).

### 3. Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
```
Create a virtual environment (optional but recommended):
```bash
python -m venv venv
```
Activate the virtual environment:
- **Windows**: `venv\Scripts\activate`
- **Mac/Linux**: `source venv/bin/activate`

Install the required Python packages:
```bash
pip install -r requirements.txt
```
Start the FastAPI server:
```bash
uvicorn app.main:app --reload
```
The backend API will run at `http://localhost:8000`. You can view the API documentation at `http://localhost:8000/docs`.

---

## 🔑 Environment Variables

### Frontend
Create a `.env` file in the root directory (if required by the project setup) for any specific VITE_ variables.

### Backend
Create a `.env` file in the `backend/` directory. You will need to add:
```env
# Example .env configuration
GEMINI_API_KEY=your_google_gemini_api_key_here
```

---

## 🤝 Team Members

The Team that made KrushiRaah Possible!

<div align="left">
  <table>
    <tr>
      <td align="center">
        <a href="https://github.com/Rudzzy">
          <img src="https://images.weserv.nl/?url=github.com/Rudzzy.png&mask=circle" width="100px;" alt="Rudra Patel"/><br />
          <sub><b>Rudra Patel</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/AnmolPatel20">
          <img src="https://images.weserv.nl/?url=github.com/AnmolPatel20.png&mask=circle" width="100px;" alt="Anmol Patel"/><br />
          <sub><b>Anmol Patel</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/VedantBPatel">
          <img src="https://images.weserv.nl/?url=github.com/VedantBPatel.png&mask=circle" width="100px;" alt="Vedant Patel"/><br />
          <sub><b>Vedant Patel</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/vanrajnizama">
          <img src="https://github.com/vanrajnizama.png" width="80px;" style="border-radius: 50%;" alt="Vanraj Nizama"/><br />
          <sub><b>Vanraj Nizama</b></sub>
        </a>
      </td>
    </tr>
  </table>
  <a href="https://github.com/Rudzzy">
        <img src="https://images.weserv.nl/?url=github.com/Rudzzy.png&mask=circle" width="100px;" alt="Rudra Patel"/><br />
        <sub><b>Rudra Patel</b></sub>
    </a>
    <a href="https://github.com/Rudzzy">
        <img src="https://images.weserv.nl/?url=github.com/Rudzzy.png&mask=circle" width="100px;" alt="Rudra Patel"/><br />
        <sub><b>Rudra Patel</b></sub>
    </a>
</div>