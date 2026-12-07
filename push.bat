@echo off
REM Double-clique ce fichier pour lancer push.ps1 (place-le dans le meme dossier)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0push.ps1" %*
pause
