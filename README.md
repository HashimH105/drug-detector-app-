# ChemPredict AI

A full-stack application combining a React frontend (Periodic Table UI) with a FastAPI backend (RandomForest Classifier) to predict chemical classes from formulas.

## Project Structure

- `src/` (Root): React Frontend code
- `backend/`: Python FastAPI code and Model training script

## Setup Instructions

### 1. Backend (Python/FastAPI)

Navigate to the `backend` folder and set up the environment.

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
```

**Train the Model:**
You must generate the model pickle file before running the server.
```bash
python model.py
```
This will create `model.pkl`.

**Run the Server:**
```bash
uvicorn main:app --reload
```
The server will start at `http://localhost:8000`.

### 2. Frontend (React)

Open a new terminal at the project root.

```bash
npm install
# Set your Gemini API Key if you want the Conclusion feature to work fully
# export React_APP_GEMINI_API_KEY="your_key" (or set in .env)
npm start
```
The app will run at `http://localhost:3000`.

*Note: The frontend includes a mock mode. If the Python backend is not running, the frontend will simulate a response so you can test the UI.*

## Deployment

### Backend (Render.com)
1. Create a repository on GitHub.
2. Link your repo to Render.
3. Select "Web Service".
4. Set Root Directory to `backend`.
5. Build Command: `pip install -r requirements.txt`
6. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
7. Ensure you commit the `model.pkl` or add a build step to run `python model.py`.

### Frontend (Vercel)
1. Link your GitHub repo to Vercel.
2. Vercel automatically detects Create React App / Vite.
3. Set the Environment Variable `API_KEY` for the Gemini integration.
4. Deploy.

## Features
- **Interactive Periodic Table**: Filtered and color-coded.
- **Formula Builder**: Click elements to append `Symbol` + `1`.
- **Hybrid AI**: 
    - **RandomForest** (Local/FastAPI) for rigid classification and feature extraction.
    - **Gemini 2.5 Flash** (Google Cloud) for textual analysis and conclusions.
