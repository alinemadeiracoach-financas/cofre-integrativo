#!/bin/bash

# Script para gerar builds finais (APK e IPA)
# Uso: ./scripts/build.sh [android|ios|both]

set -e

PLATFORM=${1:-both}
PROJECT_DIR=$(cd "$(dirname "$0")/.." && pwd)

echo "📦 E-book Reader App - Build Script"
echo "=================================="
echo "Plataforma: $PLATFORM"
echo "Diretório: $PROJECT_DIR"
echo ""

# Verificar se Expo CLI está instalado
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI não encontrado. Instalando..."
    npm install -g eas-cli
fi

# Verificar se está logado no Expo
if ! eas whoami &> /dev/null; then
    echo "⚠️  Não logado no Expo. Faça login:"
    eas login
fi

cd "$PROJECT_DIR"

# Função para build Android
build_android() {
    echo ""
    echo "🤖 Iniciando build para Android..."
    echo ""
    
    # Opções de build
    echo "Escolha o tipo de build:"
    echo "1) APK (para testes diretos)"
    echo "2) App Bundle (para Google Play Store)"
    read -p "Opção (1 ou 2): " build_type
    
    if [ "$build_type" = "1" ]; then
        echo "Gerando APK..."
        eas build --platform android --local
    else
        echo "Gerando App Bundle..."
        eas build --platform android --local
    fi
    
    echo "✅ Build Android concluído!"
}

# Função para build iOS
build_ios() {
    echo ""
    echo "🍎 Iniciando build para iOS..."
    echo ""
    
    # Verificar se está em macOS
    if [[ "$OSTYPE" != "darwin"* ]]; then
        echo "⚠️  iOS builds requerem macOS com Xcode instalado"
        echo "Usando Expo Cloud para iOS build..."
        eas build --platform ios
    else
        echo "Gerando IPA via Expo Cloud..."
        eas build --platform ios
    fi
    
    echo "✅ Build iOS concluído!"
}

# Executar builds conforme solicitado
case $PLATFORM in
    android)
        build_android
        ;;
    ios)
        build_ios
        ;;
    both)
        build_android
        build_ios
        ;;
    *)
        echo "❌ Plataforma inválida. Use: android, ios ou both"
        exit 1
        ;;
esac

echo ""
echo "=================================="
echo "✅ Builds gerados com sucesso!"
echo ""
echo "Próximos passos:"
echo "1. Fazer download dos builds"
echo "2. Testar em dispositivos reais"
echo "3. Publicar nas lojas (veja BUILD_GUIDE.md)"
