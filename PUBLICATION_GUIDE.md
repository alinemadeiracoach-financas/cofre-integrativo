# Guia de Publicação - Cofre Integrativo

## 📱 Visão Geral

Este guia detalha os passos para publicar o app "Cofre Integrativo" no Google Play Store (Android) e Apple App Store (iOS).

---

## 🤖 Pré-requisitos

### Contas Necessárias
- **Google Play Developer Account** ($25 - pagamento único)
- **Apple Developer Account** ($99/ano)
- **Certificados e Assinaturas** (gerados durante o processo)

### Ferramentas Necessárias
```bash
# Instale o EAS CLI (Expo Application Services)
npm install -g eas-cli

# Ou com pnpm
pnpm add -g eas-cli
```

---

## 🔧 Configuração Inicial

### 1. Configurar EAS

```bash
cd /home/ubuntu/ebook-reader-app-native

# Login na conta Expo
eas login

# Inicializar EAS no projeto
eas build:configure
```

### 2. Atualizar app.config.ts

Certifique-se de que todos os campos estão preenchidos:

```typescript
const env = {
  appName: "Cofre Integrativo",
  appSlug: "cofre-integrativo",
  logoUrl: "https://...", // URL do logo
  scheme: "manusXXXXXXXXXX",
  iosBundleId: "space.manus.cofre.integrativo.tXXXXXXXXXX",
  androidPackage: "space.manus.cofre.integrativo.tXXXXXXXXXX",
};
```

---

## 📦 Gerar Builds

### Build para Android (APK/AAB)

```bash
# Build para Google Play (recomendado)
eas build --platform android --auto-submit

# Ou build local
eas build --platform android --local
```

**Saída:** `app-release.aab` (Android App Bundle)

### Build para iOS (IPA)

```bash
# Build para App Store
eas build --platform ios --auto-submit

# Ou build local
eas build --platform ios --local
```

**Saída:** `app.ipa`

---

## 🎯 Publicação no Google Play Store

### 1. Criar Aplicativo

1. Acesse [Google Play Console](https://play.google.com/console)
2. Clique em "Criar aplicativo"
3. Preencha:
   - **Nome do app:** Cofre Integrativo
   - **Descrição:** Biblioteca digital de e-books com foco em finanças integrativas para mulheres
   - **Categoria:** Educação/Livros
   - **Classificação etária:** 12+

### 2. Configurar Loja

**Seção: Informações do Aplicativo**
- Nome do app
- Descrição curta (80 caracteres)
- Descrição completa (4000 caracteres)
- Palavras-chave: finanças, mulheres, e-books, educação financeira, transformação
- URL de privacidade
- URL de suporte

**Seção: Gráficos**
- Ícone do app (512x512px)
- Screenshots (até 8, em 1080x1920px)
- Vídeo de apresentação (opcional)

### 3. Fazer Upload do Build

1. Navegue para **Versão > Produção**
2. Clique em **Criar versão**
3. Faça upload do arquivo `app-release.aab`
4. Preencha as notas de lançamento

### 4. Revisar Conteúdo

- Classificação de conteúdo
- Política de privacidade
- Permissões do app

### 5. Enviar para Revisão

- Clique em **Enviar para revisão**
- Tempo de revisão: 2-4 horas (geralmente)

---

## 🍎 Publicação na Apple App Store

### 1. Criar Aplicativo

1. Acesse [App Store Connect](https://appstoreconnect.apple.com)
2. Clique em **Meus Apps > +**
3. Preencha:
   - **Nome do app:** Cofre Integrativo
   - **SKU:** cofre-integrativo-001
   - **Bundle ID:** space.manus.cofre.integrativo.tXXXXXXXXXX

### 2. Configurar Informações

**Seção: Informações do App**
- Nome do app
- Subtitle (30 caracteres)
- Descrição (4000 caracteres)
- Palavras-chave
- URL de privacidade
- URL de suporte

**Seção: Ícone e Screenshots**
- Ícone do app (1024x1024px)
- Screenshots (até 5 por dispositivo)
- Vídeo de apresentação (opcional)

### 3. Configurar Preço e Distribuição

- **Preço:** Gratuito ou pago
- **Países:** Selecionar regiões de distribuição
- **Classificação etária:** 4+

### 4. Fazer Upload do Build

1. Navegue para **Versão > iOS**
2. Clique em **+Versão**
3. Faça upload do arquivo `.ipa`
4. Preencha as notas de lançamento

### 5. Revisar Conteúdo

- Informações de contato
- Informações de demonstração (se necessário)
- Notas para revisores (se necessário)

### 6. Enviar para Revisão

- Clique em **Enviar para revisão**
- Tempo de revisão: 24-48 horas (geralmente)

---

## 📝 Descrição Recomendada para as Lojas

### Título
**Cofre Integrativo - Transformação Financeira para Mulheres**

### Descrição Curta
Biblioteca premium de e-books sobre finanças integrativas, emocional e comportamental para mulheres.

### Descrição Completa

```
Bem-vinda ao Cofre Integrativo, sua biblioteca digital de transformação financeira, emocional e comportamental.

🔐 O QUE VOCÊ ENCONTRA:

📚 Biblioteca Premium
- E-books curados sobre finanças integrativas
- Categorias: Dívidas, Organização, Mentalidade, Prosperidade, Negócios
- Conteúdo exclusivo e atualizado regularmente

🌿 Jornadas Guiadas
- Trilhas de leitura estruturadas
- Jornada Dívidas Zero
- Jornada Reorganização Financeira
- Jornada Expansão

💎 Conteúdos Exclusivos
- Exercícios práticos
- Rituais financeiros
- PDFs complementares
- Reflexões pós-leitura

🧠 Integração Profunda
- Perguntas guiadas
- Campo para anotações
- Progresso personalizado

👑 Experiência Premium
- Design sofisticado e elegante
- Interface intuitiva e fluida
- Suporte multilíngue (PT, EN, ES)
- Modo noturno para leitura confortável

💰 Monetização Flexível
- Compre e-books individuais
- Acesso imediato após compra
- Preparado para assinatura mensal

---

## 🎨 Assets Necessários

### Imagens Obrigatórias

| Asset | Tamanho | Formato |
|-------|---------|---------|
| Ícone | 512x512px (Android) / 1024x1024px (iOS) | PNG |
| Screenshot 1 | 1080x1920px (Android) / 1170x2532px (iOS) | PNG/JPG |
| Screenshot 2 | 1080x1920px | PNG/JPG |
| Screenshot 3 | 1080x1920px | PNG/JPG |
| Screenshot 4 | 1080x1920px | PNG/JPG |
| Screenshot 5 | 1080x1920px | PNG/JPG |

### Recomendações

- Use screenshots que mostrem as 5 principais abas
- Inclua texto descritivo nos screenshots
- Mantenha consistência visual com a paleta premium
- Destaque as mulheres negras sofisticadas nas imagens

---

## 🚀 Comandos Rápidos

```bash
# Build completo para ambas plataformas
eas build --platform all

# Build apenas para Android
eas build --platform android

# Build apenas para iOS
eas build --platform ios

# Build local (mais rápido para testes)
eas build --platform android --local

# Ver status dos builds
eas build:list

# Download do build
eas build:download <build-id>
```

---

## ✅ Checklist de Publicação

### Antes de Enviar

- [ ] App.config.ts atualizado com todos os dados
- [ ] Ícone do app em todas as resoluções
- [ ] Screenshots em alta qualidade
- [ ] Descrição completa e atraente
- [ ] Política de privacidade publicada
- [ ] Termos de serviço (se aplicável)
- [ ] Contato de suporte configurado
- [ ] Testado em dispositivos reais
- [ ] Sem erros de console
- [ ] Versão incrementada (1.0.0)

### Após Publicação

- [ ] Monitorar comentários e avaliações
- [ ] Responder a feedback dos usuários
- [ ] Corrigir bugs reportados
- [ ] Planejar atualizações futuras
- [ ] Acompanhar métricas de download

---

## 📊 Métricas Importantes

Após publicação, monitore:

- **Downloads:** Total e por país
- **Avaliações:** Rating médio e comentários
- **Retenção:** Usuários ativos diários/mensais
- **Crashes:** Taxa de erros
- **Engajamento:** Tempo médio de uso

---

## 🆘 Suporte e Troubleshooting

### Problema: Build falha
```bash
# Limpar cache
eas build:cancel <build-id>

# Reconstruir
eas build --platform android --clean
```

### Problema: Certificado expirado (iOS)
- Renovar certificado no Apple Developer
- Atualizar no EAS

### Problema: App rejeitado na revisão
- Verificar diretrizes da loja
- Corrigir problemas indicados
- Reenviar para revisão

---

## 📞 Contatos Úteis

- **Google Play Support:** support.google.com/googleplay
- **Apple Support:** developer.apple.com/support
- **Expo Docs:** docs.expo.dev
- **EAS Docs:** docs.expo.dev/eas

---

## 🎉 Próximos Passos

Após publicação bem-sucedida:

1. Compartilhar links nas redes sociais
2. Criar campanha de marketing
3. Solicitar reviews aos primeiros usuários
4. Planejar atualizações futuras
5. Coletar feedback para melhorias

---

**Última atualização:** Março 2026
**Versão do app:** 1.0.0
**Status:** Pronto para publicação
