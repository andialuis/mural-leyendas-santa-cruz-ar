@echo off
title Mural AR - Servidor Local (Colegio Britanico)
cd /d "%~dp0"
echo ============================================================
echo   Iniciando Mural AR en http://localhost:8080
echo   (En PC con webcam funciona directo en localhost)
echo   Para probar en celular por Wi-Fi usa HTTPS con cloudflared:
echo   npx cloudflared tunnel --url http://localhost:8080
echo ============================================================
start "" http://localhost:8080
python -m http.server 8080 --bind 127.0.0.1
pause
