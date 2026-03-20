# 🚀 Guia Rápido: Gerar APK e Publicar na Google Play Store

## ⚡ Resumo (5 minutos)

1. **Criar conta Expo** (gratuita)
2. **Executar script de build**
3. **Baixar APK**
4. **Publicar na Google Play Store**

---

## 📋 Pré-requisitos

- [ ] Node.js v18+ instalado
- [ ] Conta Google (para Google Play Store)
- [ ] $25 USD para taxa de desenvolvedor (Google Play Store)

---

## ✅ Passo 1: Criar Conta Expo (2 minutos)

### 1.1 Ir para https://expo.dev
- Clique em "Sign Up"
- Preencha email, senha e nome de usuário
- Confirme email

### 1.2 Fazer Login Local
```bash
cd /home/ubuntu/ebook-reader-app-native
eas login
# Digite seu email e senha Expo
```

---

## 🔨 Passo 2: Gerar APK (10-15 minutos)

### Opção A: Usar Script Automatizado (Recomendado)

```bash
cd /home/ubuntu/ebook-reader-app-native
./scripts/build-apk.sh
```

Escolha:
- **Opção 1:** APK de preview (para testes rápidos)
- **Opção 2:** APK para Google Play (assinado, pronto para publicação)

### Opção B: Comando Manual

```bash
# Build para Google Play Store
eas build --platform android --profile production

# Ou para testes rápidos
eas build --platform android --profile preview
```

---

## 📥 Passo 3: Baixar APK

1. Após o build concluir, você receberá um **link de download**
2. Copie e cole no navegador
3. Salve o arquivo `.apk` no seu PC

**Arquivo será algo como:** `Cofre-Integrativo-1.0.0.apk`

---

## 🧪 Passo 4: Testar no Android (Opcional)

### Instalar em Dispositivo Real

```bash
# Conecte seu Android via USB
adb install Cofre-Integrativo-1.0.0.apk

# Ou instale manualmente:
# 1. Copie o arquivo para seu telefone
# 2. Abra o gerenciador de arquivos
# 3. Toque no arquivo .apk
# 4. Clique em "Instalar"
```

### Testar Fluxo Completo

- [ ] App abre sem erros
- [ ] Tela de onboarding funciona
- [ ] Login/registro funciona
- [ ] Pode visualizar e-books
- [ ] Checkout funciona
- [ ] Modo noturno funciona

---

## 📱 Passo 5: Publicar na Google Play Store (30 minutos)

### 5.1 Criar Conta Google Play Developer

1. Acesse: https://play.google.com/console
2. Clique em "Criar conta"
3. Pague taxa de $25 USD (uma única vez)
4. Preencha informações de desenvolvedor

### 5.2 Criar Aplicativo

1. Clique em "Criar aplicativo"
2. Preencha:
   - **Nome:** Cofre Integrativo
   - **Descrição:** (veja `APK_BUILD_GUIDE.md`)
   - **Categoria:** Livros e referência / Finanças
   - **Idioma:** Português (Brasil)

### 5.3 Fazer Upload do APK

1. Vá para: **Versão de teste → Testes internos**
2. Clique em "Criar versão"
3. Faça upload do arquivo `.apk`
4. Preencha notas de lançamento: "Lançamento inicial"

### 5.4 Preencher Informações do App

**Conteúdo da loja:**
- [ ] Descrição completa
- [ ] Screenshots (mínimo 2)
- [ ] Ícone 512x512px
- [ ] Imagem de destaque 1024x500px

**Classificação:**
- [ ] Responda questionário de classificação
- [ ] Confirme que não há conteúdo impróprio

**Política de privacidade:**
- [ ] Forneça URL de política de privacidade

### 5.5 Enviar para Revisão

1. Clique em "Enviar para revisão"
2. Google Play revisará em 24-48 horas
3. Você receberá email de aprovação

---

## 🎯 Checklist Final

- [ ] APK gerado com sucesso
- [ ] Testado em dispositivo Android
- [ ] Conta Google Play Developer criada
- [ ] APK enviado para Google Play
- [ ] Informações do app preenchidas
- [ ] Screenshots e ícones carregados
- [ ] Política de privacidade fornecida
- [ ] Enviado para revisão

---

## 🔗 Links Úteis

- **Expo Docs:** https://docs.expo.dev
- **Google Play Console:** https://play.google.com/console
- **Android Developers:** https://developer.android.com
- **Guia Completo:** `APK_BUILD_GUIDE.md`

---

## ❓ Dúvidas Frequentes

### "Quanto tempo leva para ser aprovado?"
24-48 horas geralmente. Às vezes mais rápido.

### "Posso testar antes de publicar?"
Sim! Use "Testes internos" ou "Testes fechados" no Google Play Console.

### "Qual é o tamanho do APK?"
Cerca de 50-100MB (depende de assets inclusos).

### "Preciso renovar a taxa de $25?"
Não, é uma única vez. Depois é gratuito.

### "Como atualizar o app depois?"
Aumente a versão em `app.config.ts` e repita o processo.

---

## 🎉 Parabéns!

Seu app **Cofre Integrativo** está pronto para o mundo! 🚀

**Próximos passos:**
1. Monitorar reviews
2. Responder feedback dos usuários
3. Planejar atualizações
4. Implementar analytics

---

**Precisa de ajuda?** Consulte `APK_BUILD_GUIDE.md` para instruções detalhadas.
