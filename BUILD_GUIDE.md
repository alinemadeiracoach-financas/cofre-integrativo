# Guia de Build e Publicação - E-book Reader App

Este guia fornece instruções passo a passo para gerar builds finais (APK para Android e IPA para iOS) e publicar nas lojas.

## Pré-requisitos

### Para Android (APK)
- Expo CLI instalado (`npm install -g expo-cli`)
- Conta Expo (gratuita em https://expo.dev)
- Android Studio (opcional, para testes locais)
- Chave de assinatura Android (será gerada automaticamente pelo Expo)

### Para iOS (IPA)
- Expo CLI instalado
- Conta Apple Developer ($99/ano)
- Xcode instalado (macOS apenas)
- Certificados e provisioning profiles da Apple

## Configuração Pré-Build

### 1. Verificar Configurações do App

```bash
cd /home/ubuntu/ebook-reader-app-native

# Verificar app.config.ts
cat app.config.ts
```

**Configurações importantes:**
- ✅ `appName`: "E-book Reader"
- ✅ `appSlug`: "ebook-reader-app-native"
- ✅ `version`: "1.0.0"
- ✅ `bundleIdentifier` (iOS): "space.manus.ebook.reader.app.native.t20260317084629"
- ✅ `package` (Android): "space.manus.ebook.reader.app.native.t20260317084629"

### 2. Verificar Ícones e Assets

```bash
# Verificar se todos os ícones existem
ls -la assets/images/
```

Arquivos necessários:
- `icon.png` - Ícone principal (1024x1024)
- `splash-icon.png` - Ícone da splash screen
- `favicon.png` - Favicon web
- `android-icon-foreground.png` - Ícone adaptativo Android (foreground)
- `android-icon-background.png` - Ícone adaptativo Android (background)
- `android-icon-monochrome.png` - Ícone monocromático Android

### 3. Atualizar Versão

```bash
# Editar versão em app.config.ts e package.json
# Exemplo: 1.0.0 -> 1.0.1
```

## Build para Android (APK)

### Opção 1: Build via Expo Cloud (Recomendado)

```bash
# Login na conta Expo
expo login

# Gerar build para Android
eas build --platform android

# Opções:
# - APK: Para instalação direta em dispositivos (testes)
# - App Bundle: Para publicação na Google Play Store (recomendado)
```

**Tempo estimado:** 10-15 minutos

**Saída:**
- APK: `app-release.apk` (pode instalar diretamente)
- App Bundle: `app.aab` (para Google Play Store)

### Opção 2: Build Local com Expo

```bash
# Gerar APK localmente (requer mais recursos)
expo build:android -t apk

# Ou App Bundle
expo build:android -t app-bundle
```

## Build para iOS (IPA)

### Pré-requisitos Adicionais

1. **Conta Apple Developer**
   - Acesse https://developer.apple.com
   - Inscreva-se no programa ($99/ano)
   - Crie App ID e provisioning profiles

2. **Certificados**
   ```bash
   # Gerar certificados via Expo
   eas credentials
   ```

### Build via Expo Cloud

```bash
# Gerar build para iOS
eas build --platform ios

# Opções:
# - Simulator build: Para testar em simulador
# - Archive: Para publicação na App Store
```

**Tempo estimado:** 15-20 minutos

**Saída:**
- IPA: `app.ipa` (para App Store ou TestFlight)

## Publicação nas Lojas

### Google Play Store (Android)

1. **Criar Conta Google Play**
   - Acesse https://play.google.com/console
   - Pague taxa de inscrição ($25 única)
   - Configure conta de desenvolvedor

2. **Preparar Aplicativo**
   - Criar novo app
   - Preencher informações:
     - Nome do app
     - Descrição
     - Categoria
     - Classificação de conteúdo
     - Screenshots (mínimo 2)
     - Ícone (512x512)
     - Banner promocional (1024x500)

3. **Upload do Build**
   - Ir para "Release" → "Production"
   - Upload do App Bundle (.aab)
   - Preencher notas de versão
   - Revisar política de privacidade
   - Submeter para revisão

4. **Revisão**
   - Google Play revisa em 24-48 horas
   - Pode solicitar ajustes
   - Após aprovação, publica automaticamente

### Apple App Store (iOS)

1. **Criar App no App Store Connect**
   - Acesse https://appstoreconnect.apple.com
   - Criar novo app
   - Preencher informações:
     - Nome do app
     - Descrição
     - Palavras-chave
     - Categoria
     - Screenshots (mínimo 2 por tamanho de tela)
     - Ícone (1024x1024)
     - Classificação de conteúdo

2. **Upload do Build**
   - Usar Xcode ou Transporter
   - Fazer upload do IPA
   - Selecionar build na versão do app

3. **Configurar Informações**
   - Descrever novidades da versão
   - Configurar preço (gratuito ou pago)
   - Selecionar países de distribuição
   - Aceitar contrato de desenvolvedor

4. **Submeter para Revisão**
   - Revisar todas as informações
   - Submeter para revisão da App Store
   - Apple revisa em 24-48 horas
   - Após aprovação, publica automaticamente

## Checklist Pré-Publicação

### Geral
- [ ] Versão atualizada em `app.config.ts` e `package.json`
- [ ] Todos os ícones e assets presentes
- [ ] Testes completos realizados
- [ ] Sem console errors ou warnings
- [ ] Privacy policy e terms of service prontos
- [ ] Contato de suporte configurado

### Android
- [ ] App Bundle (.aab) gerado com sucesso
- [ ] Screenshots em português (mínimo 2)
- [ ] Descrição clara e concisa
- [ ] Classificação de conteúdo preenchida
- [ ] Política de privacidade linkada

### iOS
- [ ] IPA gerado com sucesso
- [ ] Screenshots em português (mínimo 2 por tamanho)
- [ ] Descrição clara e concisa
- [ ] Classificação de conteúdo preenchida
- [ ] Política de privacidade linkada
- [ ] Certificados e provisioning profiles válidos

## Troubleshooting

### Build falha com erro de certificado
```bash
# Regenerar certificados
eas credentials --platform ios --clear
eas credentials --platform ios
```

### Build leva muito tempo
- Verificar conexão de internet
- Aguardar fila de builds do Expo
- Tentar novamente em alguns minutos

### App rejeitado na App Store
- Verificar feedback detalhado da Apple
- Corrigir problemas indicados
- Resubmeter nova versão

### Erro de versão já existe
- Incrementar número de versão
- Atualizar em `app.config.ts` e `package.json`
- Gerar novo build

## Monitoramento Pós-Publicação

### Google Play Store
- Monitorar avaliações e comentários
- Corrigir bugs reportados
- Responder comentários dos usuários

### Apple App Store
- Monitorar avaliações e comentários
- Corrigir bugs reportados
- Responder comentários dos usuários

### Ambas as Lojas
- Monitorar crashes e erros
- Analisar métricas de uso
- Planejar atualizações futuras

## Atualizações Futuras

Para publicar atualizações:

1. Incrementar versão em `app.config.ts` e `package.json`
2. Gerar novo build: `eas build --platform android --platform ios`
3. Fazer upload nas lojas
4. Submeter para revisão

## Recursos Adicionais

- [Expo Build Documentation](https://docs.expo.dev/build/introduction/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [App Store Connect Help](https://help.apple.com/app-store-connect/)
- [Expo EAS Documentation](https://docs.expo.dev/eas/)

## Suporte

Para problemas com builds:
- Verificar logs: `eas build --platform android --logs`
- Consultar documentação Expo
- Abrir issue no GitHub do Expo
