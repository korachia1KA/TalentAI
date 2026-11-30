@echo off
setlocal enabledelayedexpansion


wt ^
; new-tab --title "Kafka" cmd /k "cd /d C:\kafka && .\bin\windows\kafka-server-start.bat .\config\server.properties" ^
; new-tab --title "Identity Service" cmd /k "cd /d "%~dp0backend\identity-service" && echo [Identity] Port 8081 && mvn spring-boot:run" ^
; new-tab --title "Offer Service" cmd /k "cd /d "%~dp0backend\offer-service" && echo [Offer] Port 8082 && mvn spring-boot:run" ^
; new-tab --title "Application Service" cmd /k "cd /d "%~dp0backend\application-service" && echo [Application] Port 8083 && mvn spring-boot:run" ^
; new-tab --title "messaging-service" cmd /k "cd /d "%~dp0backend\messaging-service" && echo [Messaging] Port 8089 && mvn spring-boot:run" ^
; new-tab --title "File Service" cmd /k "cd /d "%~dp0backend\file-service" && echo [File] Port 8084 && mvn spring-boot:run" ^
; new-tab --title "AI Service" cmd /k "cd /d "%~dp0backend\ai-service" && echo [AI] Port 8085 && mvn spring-boot:run" ^
; new-tab --title "ML Service" cmd /k "cd /d "%~dp0backend\ml_service" && echo [ML Service] Port 8001 && call .venv\Scripts\activate.bat && python main.py" ^
; new-tab --title "Notification Service" cmd /k "cd /d "%~dp0backend\notification-service" && echo [Notification] Port 8087 && mvn spring-boot:run" ^
; new-tab --title "Dashboard Service" cmd /k "cd /d "%~dp0backend\dashboard-service" && echo [Dashboard] Port 8086 && mvn spring-boot:run" ^
; new-tab --title "API Gateway" cmd /k "cd /d "%~dp0backend\api-gateway" && echo [Gateway] Port 8080 && mvn spring-boot:run" ^
; new-tab --title "Frontend" cmd /k "cd /d "%~dp0frontend\talentai-web" && echo [Frontend] Port 5173 && npm run dev"
; new-tab --title "ML Service" cmd /k "cd /d "%~dp0backend\ml_service" && python -m uvicorn app:app --host 0.0.0.0 --port 8001"