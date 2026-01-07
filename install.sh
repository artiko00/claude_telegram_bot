#!/bin/bash

# Configuración - MODIFICAR SEGÚN TU SISTEMA
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVICE_NAME="claude-telegram-bot"

echo "Instalando $SERVICE_NAME..."
echo "Directorio del proyecto: $PROJECT_DIR"

# Verificar que existe .env
if [ ! -f "$PROJECT_DIR/.env" ]; then
    echo "Error: No existe .env. Copia .env.example y configúralo."
    exit 1
fi

# Crear archivo de servicio
SERVICE_FILE="/etc/systemd/system/$SERVICE_NAME.service"

sudo tee $SERVICE_FILE > /dev/null << EOF
[Unit]
Description=Claude Telegram Bot
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$PROJECT_DIR
ExecStart=$HOME/.bun/bin/bun run src/index.ts
Restart=always
RestartSec=10
Environment=PATH=$HOME/.local/bin:$HOME/.nvm/versions/node/v24.11.1/bin:$HOME/.bun/bin:$HOME/.claude/local:/usr/local/bin:/usr/bin:/bin
Environment=HOME=$HOME
EnvironmentFile=$PROJECT_DIR/.env

[Install]
WantedBy=multi-user.target
EOF

echo "Servicio creado en $SERVICE_FILE"

# Recargar systemd
sudo systemctl daemon-reload

# Habilitar e iniciar servicio
sudo systemctl enable $SERVICE_NAME
sudo systemctl start $SERVICE_NAME

echo "Servicio instalado y ejecutándose."
echo "Usa: sudo systemctl status $SERVICE_NAME"
