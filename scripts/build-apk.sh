#!/bin/bash

# Script para gerar APK do Cofre Integrativo
# Uso: ./scripts/build-apk.sh

set -e

echo "🚀 Iniciando build do APK - Cofre Integrativo"
echo "=============================================="
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se EAS CLI está instalado
if ! command -v eas &> /dev/null; then
    echo -e "${RED}❌ EAS CLI não encontrado. Instalando...${NC}"
    npm install -g eas-cli
fi

# Verificar se está no diretório correto
if [ ! -f "app.config.ts" ]; then
    echo -e "${RED}❌ Erro: Execute este script do diretório raiz do projeto${NC}"
    exit 1
fi

# Verificar se está logado no Expo
echo -e "${YELLOW}📝 Verificando autenticação Expo...${NC}"
if ! eas whoami &> /dev/null; then
    echo -e "${YELLOW}⚠️  Você não está logado no Expo. Faça login:${NC}"
    eas login
fi

echo ""
echo -e "${GREEN}✅ Autenticação verificada${NC}"
echo ""

# Opções de build
echo "Escolha o tipo de build:"
echo "1) APK para testes (preview) - Mais rápido"
echo "2) APK para Google Play Store (production) - Assinado"
read -p "Opção (1 ou 2): " BUILD_TYPE

if [ "$BUILD_TYPE" = "1" ]; then
    PROFILE="preview"
    echo -e "${YELLOW}📦 Gerando APK de preview...${NC}"
elif [ "$BUILD_TYPE" = "2" ]; then
    PROFILE="production"
    echo -e "${YELLOW}📦 Gerando APK para Google Play Store...${NC}"
else
    echo -e "${RED}❌ Opção inválida${NC}"
    exit 1
fi

echo ""
echo "Iniciando build..."
echo ""

# Executar build
eas build --platform android --profile "$PROFILE"

echo ""
echo -e "${GREEN}✅ Build concluído com sucesso!${NC}"
echo ""
echo "📥 Seu APK está pronto para download."
echo "🔗 Verifique o link fornecido acima."
echo ""
echo "Próximos passos:"
echo "1. Baixe o arquivo APK"
echo "2. Instale em um dispositivo Android para testes"
echo "3. Se tudo estiver funcionando, publique na Google Play Store"
echo ""
echo "Para mais informações, veja: APK_BUILD_GUIDE.md"
