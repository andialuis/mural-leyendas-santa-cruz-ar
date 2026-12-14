@echo off
title Mural AR - Servidor Local Seguro v2.20 (Colegio Britanico)
cd /d "%~dp0"
echo ============================================================
echo   Iniciando Mural AR en http://127.0.0.1:8080
echo   (Servidor multihilo con soporte MIME para Service Worker PWA)
echo   Para probar en celular por Wi-Fi usa HTTPS con cloudflared:
echo   npx cloudflared tunnel --url http://127.0.0.1:8080
echo ============================================================
start "" http://127.0.0.1:8080
python scripts/dev_server.py 8080
pause
