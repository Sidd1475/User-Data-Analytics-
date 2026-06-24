@echo off
echo Starting FlowLens Analytics Backend Server...
cd backend
if not exist node_modules (
    echo node_modules not found. Installing dependencies...
    call npm install
)
npm run dev
