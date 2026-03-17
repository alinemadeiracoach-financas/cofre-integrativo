# Design do E-book Reader App

## Visão Geral
Aplicativo móvel nativo para leitura de e-books com suporte a anotações, atividades interativas e integração de pagamento. O design segue as diretrizes de interface humana da Apple (HIG) para se parecer com um aplicativo iOS de primeira classe.

## Orientação e Uso
- **Orientação**: Portrait (9:16)
- **Uso**: Uma mão (botões e controles acessíveis na metade inferior da tela)
- **Suporte**: iPhone e iPad

---

## Lista de Telas

1. **Splash/Onboarding** - Tela inicial com branding
2. **Login/Registro** - Autenticação de usuário
3. **Home** - Biblioteca de e-books (comprados e disponíveis)
4. **Loja** - Catálogo de e-books para compra
5. **Detalhes do E-book** - Informações, avaliações e opção de compra
6. **Leitor de E-book** - Visualização do conteúdo com navegação
7. **Telas de Anotações** - Telas em branco para anotações e percepções
8. **Atividades/Questões** - Formulários interativos e questões
9. **Perfil do Usuário** - Dados da conta, histórico de compras
10. **Configurações** - Preferências de leitura, tema, logout

---

## Funcionalidades Principais por Tela

### 1. Splash/Onboarding
- **Conteúdo**: Logo do app, nome da marca, mensagem de boas-vindas
- **Funcionalidade**: Transição automática para Login após 2-3 segundos
- **Layout**: Centralizado, fundo com gradiente suave

### 2. Login/Registro
- **Conteúdo**: 
  - Campos de email e senha
  - Botão "Entrar"
  - Link "Criar conta"
  - Opção "Esqueceu a senha?"
- **Funcionalidade**: Validação de credenciais, autenticação via backend
- **Layout**: Formulário centralizado com espaçamento confortável

### 3. Home (Biblioteca)
- **Conteúdo**:
  - Seção "Meus E-books" (grid de capas de livros)
  - Seção "Recomendados" (carousel horizontal)
  - Botão flutuante para acessar a Loja
- **Funcionalidade**: Toque em um livro abre o leitor
- **Layout**: ScrollView com múltiplas seções, ícones de ação (favoritos, compartilhar)

### 4. Loja
- **Conteúdo**:
  - Barra de pesquisa
  - Filtros (categoria, preço, avaliação)
  - Grid de e-books disponíveis
  - Cada card mostra: capa, título, autor, preço, avaliação
- **Funcionalidade**: Toque abre detalhes do livro
- **Layout**: FlatList com grid de 2 colunas

### 5. Detalhes do E-book
- **Conteúdo**:
  - Capa grande do livro
  - Título, autor, descrição
  - Avaliações e comentários
  - Preço e botão "Comprar" ou "Ler" (se já comprado)
  - Informações: páginas, idioma, data de publicação
- **Funcionalidade**: Compra via gateway de pagamento
- **Layout**: ScrollView com imagem no topo, conteúdo abaixo

### 6. Leitor de E-book
- **Conteúdo**:
  - Área de leitura (PDF/EPUB renderizado)
  - Barra de navegação inferior: página atual / total, botões de avanço/retrocesso
  - Menu superior: título do livro, botão de menu (índice, anotações, atividades)
  - Indicador de progresso (barra de progresso)
- **Funcionalidade**:
  - Navegação por página/capítulo
  - Ajuste de tamanho de fonte
  - Modo noturno
  - Marcadores
  - Acesso a telas de anotações e atividades
- **Layout**: FullScreen com controles deslizáveis

### 7. Telas de Anotações
- **Conteúdo**:
  - Canvas em branco para desenho/escrita
  - Ferramentas: caneta, borracha, cores, espessura
  - Teclado para texto digitado
  - Botão "Salvar" e "Descartar"
- **Funcionalidade**: Desenho livre, escrita de percepções, salva com timestamp
- **Layout**: Canvas full-screen com toolbar na base

### 8. Atividades/Questões
- **Conteúdo**:
  - Título da atividade
  - Enunciado da questão
  - Opções de resposta (múltipla escolha, texto livre, etc.)
  - Botão "Enviar Resposta"
  - Feedback (correto/incorreto com explicação)
- **Funcionalidade**: Validação de respostas, armazenamento de progresso
- **Layout**: ScrollView com formulário interativo

### 9. Perfil do Usuário
- **Conteúdo**:
  - Avatar e nome do usuário
  - Email
  - Histórico de compras
  - Estatísticas de leitura (livros lidos, horas de leitura)
  - Botão "Editar Perfil"
- **Funcionalidade**: Visualização e edição de dados
- **Layout**: ScrollView com seções organizadas

### 10. Configurações
- **Conteúdo**:
  - Preferências de leitura (tamanho de fonte, tema, espaçamento)
  - Notificações
  - Privacidade
  - Sobre o app
  - Logout
- **Funcionalidade**: Toggle switches, seleção de opções
- **Layout**: Lista com seções agrupadas

---

## Fluxos de Usuário Principais

### Fluxo 1: Compra de E-book
1. Usuário acessa Home → toca em "Loja"
2. Navega pelo catálogo, toca em um livro
3. Visualiza detalhes, toca em "Comprar"
4. Seleciona gateway de pagamento (PagSeguro/Mercado Pago)
5. Completa pagamento
6. Livro aparece em "Meus E-books"

### Fluxo 2: Leitura com Anotações
1. Usuário abre um livro comprado
2. Navega pelas páginas
3. Encontra uma seção interessante, toca em "Adicionar Anotação"
4. Desenha/escreve suas percepções
5. Salva a anotação (vinculada à página)
6. Continua lendo

### Fluxo 3: Responder Atividades
1. Usuário está lendo um livro
2. Encontra uma atividade/questão
3. Toca em "Responder Atividade"
4. Preenche o formulário
5. Toca "Enviar"
6. Recebe feedback e vê o progresso

---

## Escolhas de Cor

### Paleta Principal
- **Primária**: `#0066CC` (Azul profissional, inspirado em Apple)
- **Secundária**: `#FF9500` (Laranja quente para destaque)
- **Fundo**: `#FFFFFF` (Branco em modo claro)
- **Fundo Escuro**: `#1C1C1E` (Cinza muito escuro em modo noturno)
- **Texto Principal**: `#000000` (Preto em modo claro)
- **Texto Secundário**: `#666666` (Cinza médio)
- **Sucesso**: `#34C759` (Verde Apple)
- **Erro**: `#FF3B30` (Vermelho Apple)
- **Aviso**: `#FF9500` (Laranja)
- **Borda**: `#E5E5EA` (Cinza muito claro)

### Modo Noturno
- **Fundo**: `#1C1C1E`
- **Texto Principal**: `#FFFFFF`
- **Texto Secundário**: `#A0A0A0`
- **Superfícies**: `#2C2C2E`
- **Borda**: `#444446`

---

## Padrões de Interação

### Feedback de Pressão
- **Botões Primários**: Scale 0.97 + haptic light
- **Itens de Lista**: Opacity 0.7
- **Ícones**: Opacity 0.6

### Navegação
- **Tab Bar**: Home, Loja, Anotações, Perfil
- **Transições**: Fade in/out suave (250ms)
- **Gestos**: Swipe para voltar, swipe para mudar página

---

## Considerações de Acessibilidade

- Contraste mínimo de 4.5:1 para texto
- Tamanho de toque mínimo: 44x44 pt
- Suporte a VoiceOver (iOS)
- Suporte a TalkBack (Android)
- Fontes escaláveis

---

## Próximos Passos

1. Criar logo/ícone do app
2. Implementar autenticação
3. Configurar backend e banco de dados
4. Implementar leitor de e-books
5. Integrar gateways de pagamento
6. Adicionar funcionalidades de anotações e atividades
