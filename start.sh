#!/bin/bash
echo "=== Smart Document Verification System ==="
echo ""

# Backend
echo "[1/2] Starting FastAPI backend on :8000..."
cd backend
python -m venv venv 2>/dev/null || true
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
echo "    Backend PID: $BACKEND_PID"

cd ..

# Frontend
echo "[2/2] Starting React frontend on :5173..."
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
echo "    Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ System running:"
echo "   Frontend → http://localhost:5173"
echo "   Backend  → http://localhost:8000"
echo "   API Docs → http://localhost:8000/docs"
echo ""
echo "   Admin login: admin / Admin@1234"
echo ""
echo "Press Ctrl+C to stop all services."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
