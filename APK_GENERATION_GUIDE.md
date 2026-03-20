# Guia Completo: Gerar APK do Cofre Integrativo

**Status**: Projeto pronto para publicação  
**App**: Cofre Integrativo (Premium E-book Reader)  
**Versão**: 1.0.0  
**Plataforma**: Android (APK)

---

## 📋 Sumário de Opções

| Opção | Tempo | Dificuldade | Requisitos | Melhor Para |
|-------|-------|-------------|-----------|-----------|
| **Opção 1: Expo Web UI** | 20-30 min | Fácil | Navegador + GitHub | Usuários sem experiência técnica |
| **Opção 2: EAS CLI Local** | 15-20 min | Médio | Terminal + Node.js | Desenvolvedores |
| **Opção 3: Seu PC Local** | 10-15 min | Médio | PC + Node.js + Android SDK | Máximo controle |

---

## ✅ Opção 1: Expo Web UI (Recomendado para Iniciantes)

### Pré-requisitos
- ✅ Conta Expo (já criada: `alinemadeirafinancas`)
- ✅ Conta GitHub (para conectar repositório)
- ✅ Navegador web

### Passo 1: Conectar GitHub ao Expo

1. Acesse: https://expo.dev/accounts/alinemadeirafinancas/projects/cofre-integrativo/github
2. Clique em "Get started"
3. Autorize Expo a acessar seu GitHub
4. Selecione o repositório do projeto

### Passo 2: Criar Build via Web UI

1. Vá para: https://expo.dev/accounts/alinemadeirafinancas/projects/cofre-integrativo/builds
2. Clique em "Build from GitHub"
3. Selecione:
   - **Platform**: Android
   - **Profile**: preview (para testes) ou production (para Play Store)
   - **Channel**: latest
4. Clique em "Build"

### Passo 3: Acompanhar Build

- O build levará 15-20 minutos
- Você receberá notificação quando estiver pronto
- Download automático do APK quando concluído

### Passo 4: Testar APK

```bash
# Instalar em dispositivo Android conectado via USB
adb install cofre-integrativo.apk

# Ou enviar para dispositivo via email/WhatsApp
# O arquivo estará em ~/Downloads/
```

---

## 🚀 Opção 2: EAS CLI Local (Recomendado para Desenvolvedores)

### Pré-requisitos
- ✅ Node.js 18+ instalado
- ✅ EAS CLI instalado: `npm install -g eas-cli`
- ✅ Token Expo: `8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV`

### Passo 1: Configurar Autenticação

```bash
# Usar token programático
export EXPO_TOKEN="8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV"

# Ou fazer login interativo
eas login
```

### Passo 2: Inicializar Projeto EAS

```bash
cd /home/ubuntu/ebook-reader-app-native

# Inicializar (modo interativo - responda com as opções padrão)
eas init

# Ou usar arquivo app.json já configurado
# (Pule este passo se já tem app.json)
```

### Passo 3: Gerar APK

```bash
# Build para testes (APK, mais rápido)
eas build --platform android --profile preview

# Build para Google Play Store (AAB, assinado)
eas build --platform android --profile production
```

### Passo 4: Monitorar Build

```bash
# Ver status em tempo real
eas build:list

# Ver logs do build específico
eas build:view <build-id>
```

### Passo 5: Download

- APK será disponível em: https://expo.dev/accounts/alinemadeirafinancas/projects/cofre-integrativo/builds
- Clique em "Download" quando o build estiver completo

---

## 💻 Opção 3: Seu PC Local (Máximo Controle)

### Pré-requisitos
- ✅ Node.js 18+ instalado
- ✅ Android SDK instalado (via Android Studio)
- ✅ Java JDK 11+ instalado
- ✅ Expo CLI: `npm install -g expo-cli`

### Passo 1: Preparar Ambiente

```bash
# Instalar Expo CLI
npm install -g expo-cli

# Instalar EAS CLI
npm install -g eas-cli

# Verificar instalação
expo --version
eas --version
```

### Passo 2: Clonar/Baixar Projeto

```bash
# Opção A: Clonar do GitHub
git clone <seu-repositorio> cofre-integrativo
cd cofre-integrativo

# Opção B: Extrair arquivo ZIP
unzip ebook-reader-app-native.zip
cd ebook-reader-app-native
```

### Passo 3: Instalar Dependências

```bash
npm install
# ou
pnpm install
```

### Passo 4: Configurar Autenticação

```bash
# Fazer login no Expo
eas login

# Ou usar token
export EXPO_TOKEN="8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV"
```

### Passo 5: Gerar APK Localmente

```bash
# Opção A: Usar script automatizado
./scripts/build-apk.sh

# Opção B: Usar EAS CLI
eas build --platform android --profile preview --local

# Opção C: Usar Gradle diretamente (mais avançado)
cd android
./gradlew assembleRelease
```

### Passo 6: Localizar APK

```bash
# APK estará em um destes locais:
# - ./android/app/build/outputs/apk/release/app-release.apk
# - ./build/outputs/apk/release/
# - Ou disponível no Expo Dashboard
```

---

## 🔐 Credenciais Necessárias

### Expo Account
- **Username**: alinemadeirafinancas
- **Email**: (associado à conta)
- **Token**: `8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV`

### Google Play Store (para publicação)
- **Service Account JSON**: Será necessário para submissão
- **Keystore**: Para assinatura de APK
- **Credenciais**: Configurar em `eas.json`

### GitHub (para Opção 1)
- **Repositório**: Conectar ao Expo
- **Branch**: main (padrão)
- **Permissões**: Ler código

---

## 📱 Testar APK Gerado

### No Emulador Android
```bash
# Iniciar emulador
emulator -avd <nome-emulador>

# Instalar APK
adb install -r cofre-integrativo.apk

# Abrir app
adb shell am start -n space.manus.ebook.reader.app.native.t20260317084629/.MainActivity
```

### Em Dispositivo Real
```bash
# Conectar via USB e ativar Debug
adb devices

# Instalar APK
adb install -r cofre-integrativo.apk

# Ou enviar arquivo para dispositivo
adb push cofre-integrativo.apk /sdcard/Download/
```

### Sem Ferramentas (Mais Simples)
1. Baixe o APK para seu PC
2. Envie para seu telefone via:
   - Email
   - WhatsApp
   - Google Drive
   - Bluetooth
3. Abra o arquivo no telefone
4. Toque em "Instalar"

---

## 🐛 Troubleshooting

### Erro: "EAS project not configured"
```bash
# Solução: Criar app.json e eas.json
# Já estão configurados no projeto!
# Se ainda der erro, execute:
eas init
```

### Erro: "Unauthorized" ou "Invalid token"
```bash
# Solução: Verificar token
export EXPO_TOKEN="8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV"

# Ou fazer login novamente
eas logout
eas login
```

### Erro: "Build failed"
```bash
# Verificar logs
eas build:view <build-id>

# Problemas comuns:
# 1. app.json inválido - Verifique sintaxe JSON
# 2. Dependências faltando - Execute: npm install
# 3. Versão do Node - Use Node 18+: nvm use 18
```

### APK muito grande (> 100 MB)
```bash
# Reduzir tamanho
# 1. Remover node_modules antes de build
# 2. Usar ProGuard/R8 (configurar em eas.json)
# 3. Remover assets desnecessários
```

---

## 📦 Arquivos Importantes

| Arquivo | Propósito |
|---------|-----------|
| `app.json` | Configuração do app (nome, versão, ícone) |
| `eas.json` | Configuração de build (perfis, plataformas) |
| `app.config.ts` | Configuração Expo (cores, fonts, plugins) |
| `package.json` | Dependências do projeto |
| `assets/images/icon.png` | Ícone do app (1024x1024) |

---

## ✨ Próximas Etapas Após Gerar APK

### 1. Testar em Dispositivos Reais
- [ ] Instalar em Android 10+
- [ ] Testar fluxo de login
- [ ] Testar compra de e-book
- [ ] Testar leitura com anotações
- [ ] Verificar multilíngue (PT/EN/ES)

### 2. Publicar na Google Play Store
- [ ] Criar conta Google Play Developer ($25)
- [ ] Preencher formulário de app
- [ ] Upload do APK/AAB
- [ ] Configurar screenshots e descrição
- [ ] Submeter para revisão (48-72 horas)

### 3. Publicar na Apple App Store (iOS)
- [ ] Gerar build iOS: `eas build --platform ios`
- [ ] Criar conta Apple Developer ($99/ano)
- [ ] Submeter para App Store
- [ ] Aguardar revisão

### 4. Monitorar Após Publicação
- [ ] Acompanhar downloads
- [ ] Responder avaliações
- [ ] Corrigir bugs reportados
- [ ] Lançar atualizações

---

## 📚 Recursos Adicionais

- **Documentação Expo**: https://docs.expo.dev
- **EAS Build Docs**: https://docs.expo.dev/build/introduction/
- **Google Play Console**: https://play.google.com/console
- **App Store Connect**: https://appstoreconnect.apple.com

---

## 🎯 Resumo Rápido

**Para gerar APK em 5 minutos:**

```bash
# 1. Autenticar
export EXPO_TOKEN="8BjDpeUyYSjRJfj14J4K6etgL9-zbTEFgS8OyZMV"

# 2. Ir para pasta do projeto
cd /home/ubuntu/ebook-reader-app-native

# 3. Gerar APK
eas build --platform android --profile preview

# 4. Aguardar 15-20 minutos
# 5. Download em: https://expo.dev/...

# 6. Testar no dispositivo
adb install cofre-integrativo.apk
```

---

**Versão**: 1.0  
**Última atualização**: 20 de Março de 2026  
**Status**: ✅ Pronto para Publicação
