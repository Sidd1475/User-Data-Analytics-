@echo off
echo Starting FlowLens Analytics Frontend Dashboard...
cd frontend
if not exist node_modules (
    echo node_modules not found. Installing dependencies...
    call npm install
)
npm run dev
