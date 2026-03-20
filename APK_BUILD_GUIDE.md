# Guia Completo: Gerar APK e Publicar na Google Play Store

## 📱 Informações do Projeto
- **App Name:** Cofre Integrativo
- **Package Name:** space.manus.ebook.reader.app.native.t20260317084629
- **Version:** 1.0.0
- **Min SDK:** Android 7.0 (API 24)
- **Target SDK:** Android 14+ (API 34+)

---

## 🚀 Fase 1: Preparar Projeto para Build

### 1.1 Verificar Dependências
```bash
# Verificar Node.js
node --version  # Deve ser v18+

# Verificar pnpm
pnpm --version  # Deve ser v9+

# Instalar dependências
cd /home/ubuntu/ebook-reader-app-native
pnpm install
```

### 1.2 Verificar Configurações
- ✅ `app.config.ts` - Configurações do app (já verificadas)
- ✅ `package.json` - Dependências (já instaladas)
- ✅ `assets/images/` - Ícones e splash screen (já presentes)

---

## 🔨 Fase 2: Gerar APK Assinado

### Opção A: Usar EAS Build (Recomendado - Cloud Build)

#### 2A.1 Instalar EAS CLI
```bash
npm install -g eas-cli
```

#### 2A.2 Fazer Login na Expo
```bash
eas login
# Ou criar conta em https://expo.dev
```

#### 2A.3 Inicializar EAS
```bash
eas build:configure
# Selecione: Android
```

#### 2A.4 Gerar APK Assinado
```bash
# Build para Google Play Store (recomendado)
eas build --platform android --profile preview

# Ou build local (se tiver Android SDK instalado)
eas build --platform android --local
```

**Resultado:** Arquivo `.apk` será salvo em `dist/` ou fornecido via link de download

---

### Opção B: Build Local (Requer Android SDK)

#### 2B.1 Instalar Android SDK
```bash
# No macOS
brew install android-sdk

# No Windows
# Baixe em: https://developer.android.com/studio

# No Linux
sudo apt-get install android-sdk
```

#### 2B.2 Configurar Variáveis de Ambiente
```bash
export ANDROID_SDK_ROOT=/path/to/android-sdk
export ANDROID_HOME=$ANDROID_SDK_ROOT
export PATH=$PATH:$ANDROID_SDK_ROOT/tools:$ANDROID_SDK_ROOT/platform-tools
```

#### 2B.3 Gerar Keystore (Chave de Assinatura)
```bash
# Gerar chave (execute uma única vez)
keytool -genkey -v -keystore ~/my-release-key.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias my-key-alias

# Será solicitado:
# - Senha do keystore (salve em local seguro!)
# - Nome, organização, etc.
```

#### 2B.4 Configurar Gradle
Crie arquivo `android/gradle.properties`:
```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=sua_senha_aqui
MYAPP_RELEASE_KEY_PASSWORD=sua_senha_aqui
```

#### 2B.5 Gerar APK
```bash
cd /home/ubuntu/ebook-reader-app-native

# Build APK assinado
eas build --platform android --local

# Ou usando Expo CLI
expo build:android
```

---

## 📦 Fase 3: Preparar para Google Play Store

### 3.1 Criar Conta Google Play Developer
1. Acesse: https://play.google.com/console
2. Crie uma conta Google (se não tiver)
3. Pague taxa de registro ($25 USD - uma única vez)
4. Preencha informações de desenvolvedor

### 3.2 Criar Aplicativo no Console
1. Clique em "Criar aplicativo"
2. Preencha informações:
   - **Nome:** Cofre Integrativo
   - **Idioma padrão:** Português (Brasil)
   - **Tipo:** Aplicativo
   - **Categoria:** Livros e referência / Finanças

### 3.3 Preparar Informações do App

#### 3.3.1 Descrição
```
Cofre Integrativo - Sua biblioteca digital de transformação financeira

Bem-vinda ao Cofre Integrativo, um aplicativo revolucionário que une tecnologia, 
estética e experiência emocional para transformar sua relação com dinheiro.

Não é apenas um app de leitura. É um espaço exclusivo, profundo e seguro onde 
sua jornada financeira é tratada com respeito, consciência e poder.

✨ Características:
- Biblioteca de e-books sobre finanças integrativas para mulheres
- Jornadas guiadas: Dívidas Zero, Organização Financeira, Expansão
- Conteúdos exclusivos: exercícios práticos, rituais financeiros, PDFs
- Reflexões pós-leitura com perguntas guiadas
- Sistema de anotações e marcadores
- Suporte multilíngue: Português, Inglês, Espanhol
- Modo noturno para leitura confortável
- Sincronização de progresso entre dispositivos

🎯 Perfeito para:
- Mulheres que desejam transformar sua vida financeira
- Empreendedoras buscando expandir seus negócios
- Qualquer pessoa interessada em finanças integrativas

Comece sua jornada hoje. Seu futuro financeiro agradece.
```

#### 3.3.2 Screenshots (mínimo 2, máximo 8)
Crie screenshots em 1080x1920px mostrando:
1. Tela de boas-vindas
2. Home com carrosséis
3. Biblioteca de e-books
4. Jornadas guiadas
5. Leitor de e-books
6. Perfil do usuário

#### 3.3.3 Ícone do App
- Tamanho: 512x512px
- Formato: PNG
- Use: `assets/images/icon.png` (já preparado)

#### 3.3.4 Imagem de Destaque
- Tamanho: 1024x500px
- Formato: PNG/JPG
- Deve representar o conceito premium do app

---

## 📤 Fase 4: Upload e Publicação

### 4.1 Upload do APK

1. **No Google Play Console:**
   - Vá para: Versão de teste → Testes internos
   - Clique em "Criar versão"
   - Faça upload do arquivo `.apk`

2. **Preencha informações de versão:**
   - Nome da versão: "v1.0.0"
   - Notas de lançamento: "Lançamento inicial do Cofre Integrativo"

### 4.2 Revisar Conteúdo

- [ ] Classificação de conteúdo preenchida
- [ ] Política de privacidade fornecida
- [ ] Permissões justificadas
- [ ] Informações de contato corretas

### 4.3 Configurar Preços e Distribuição

1. **Preços:**
   - Gratuito (com compras in-app)
   - Ou pago: R$ 9,90 (se desejar)

2. **Distribuição:**
   - Selecione países onde deseja distribuir
   - Recomendado: Brasil, Portugal, países hispanohablantes

### 4.4 Enviar para Revisão

1. Clique em "Enviar para revisão"
2. Google Play revisará em 24-48 horas
3. Você receberá email de aprovação/rejeição

---

## ✅ Checklist Pré-Publicação

- [ ] APK gerado e testado em dispositivo real
- [ ] Versão do app atualizada em `app.config.ts`
- [ ] Ícones e splash screens em alta resolução
- [ ] Descrição e screenshots preparados
- [ ] Política de privacidade criada
- [ ] Contato de suporte configurado
- [ ] Informações de desenvolvedor preenchidas
- [ ] Testes de compra in-app realizados
- [ ] Permissões do app justificadas

---

## 🐛 Troubleshooting

### "APK não instala no dispositivo"
```bash
# Verificar se está assinado corretamente
jarsigner -verify -verbose dist/app.apk

# Reinstalar
adb uninstall space.manus.ebook.reader.app.native.t20260317084629
adb install dist/app.apk
```

### "Erro ao fazer upload no Google Play"
- Verifique se o APK está assinado
- Verifique se a versão é maior que a anterior
- Verifique se o package name está correto

### "App rejeitado por política"
- Revise a descrição (sem spam/clickbait)
- Verifique permissões solicitadas
- Certifique-se de ter política de privacidade

---

## 📞 Suporte

Para dúvidas sobre:
- **Expo:** https://docs.expo.dev
- **Google Play:** https://support.google.com/googleplay
- **Android:** https://developer.android.com

---

## 🎉 Próximos Passos

1. ✅ Gerar APK (este guia)
2. ⏭️ Publicar na Google Play Store
3. ⏭️ Configurar Firebase Analytics
4. ⏭️ Implementar Crash Reporting
5. ⏭️ Monitorar reviews e feedback

**Parabéns! Seu app está pronto para o mundo! 🚀**
