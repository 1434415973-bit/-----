@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动本地预览（关掉弹出的黑窗口 = 停止服务）…
start "IdeaFlow Vite" cmd /k "cd /d \"%~dp0\" && npm run dev"
timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173/"
