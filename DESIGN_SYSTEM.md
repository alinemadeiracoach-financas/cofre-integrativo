# Design System - Cofre Integrativo

## Visão Geral
Design system premium para app de biblioteca digital de e-books com foco em finanças integrativas para mulheres. Estética: luxo silencioso + feminino + profundo + sofisticado.

---

## 1. PALETA DE CORES

### Cores Primárias
- **Preto Profundo**: `#0B0B0B` - Base dominante, confiança, segurança
- **Dourado Metálico**: `#C6A756` - Destaques, premium, poder
- **Rosé Gold**: `#D9A5A5` - Feminilidade sutil, detalhes

### Cores Secundárias
- **Nude Quente**: `#F3E8E2` - Fundos secundários, respiro visual
- **Vermelho Profundo**: `#8B1E2D` - Ações estratégicas, chamadas
- **Cinza Elegante**: `#2A2A2A` - Superfícies, cards
- **Branco Puro**: `#FFFFFF` - Contraste, legibilidade

### Cores Funcionais
- **Sucesso**: `#22C55E` - Confirmações, progresso
- **Aviso**: `#F59E0B` - Alertas
- **Erro**: `#EF4444` - Erros, perigos

---

## 2. TIPOGRAFIA

### Títulos (Serifada Elegante)
- **Font**: Georgia / Serif elegante
- **H1**: 48px, Bold, -0.5 letter-spacing
- **H2**: 36px, Bold, -0.3 letter-spacing
- **H3**: 28px, Semibold, -0.2 letter-spacing
- **H4**: 22px, Semibold, 0 letter-spacing

### Corpo (Sans-serif Moderna)
- **Font**: System / San-serif nativa
- **Large**: 18px, Regular, 0.3 letter-spacing
- **Regular**: 16px, Regular, 0.2 letter-spacing
- **Small**: 14px, Regular, 0.1 letter-spacing
- **XS**: 12px, Regular, 0 letter-spacing

### Labels & Buttons
- **Font**: System
- **Size**: 14px, Semibold
- **Letter-spacing**: 0.5px
- **Text-transform**: UPPERCASE

---

## 3. COMPONENTES PRINCIPAIS

### 1. Cards Premium
```
Estrutura:
- Background: #2A2A2A ou #F3E8E2
- Border: 1px #C6A756 (sutil)
- Padding: 16px
- Border-radius: 12px
- Shadow: 0 4px 12px rgba(0,0,0,0.2)
- Hover: Scale 1.02, Shadow aumenta

Uso:
- E-books na biblioteca
- Jornadas
- Conteúdos exclusivos
```

### 2. Botões
```
Primário (CTA):
- Background: #C6A756
- Text: #0B0B0B
- Padding: 16px 32px
- Border-radius: 24px
- Font-weight: Semibold
- Uppercase
- Hover: Background #D9A5A5, Scale 1.02

Secundário:
- Background: Transparent
- Border: 2px #C6A756
- Text: #C6A756
- Hover: Background rgba(198,167,86,0.1)

Terciário:
- Background: Transparent
- Text: #C6A756
- Hover: Text #D9A5A5
```

### 3. Carrosséis (Netflix-style)
```
Estrutura:
- Horizontal scroll
- Cards: 160px width
- Spacing: 12px entre items
- Título acima: H4, #C6A756
- Subtítulo: Small, #2A2A2A
- Indicador de progresso: Subtle
- Scroll suave com inércia
```

### 4. Seções com Título
```
Padrão:
┌─────────────────────────────┐
│ Título (H3)    Ver Tudo →   │
├─────────────────────────────┤
│ Conteúdo                    │
└─────────────────────────────┘

Spacing:
- Top: 24px
- Bottom: 24px
- Padding lateral: 16px
```

### 5. Bottom Sheet (Modal)
```
- Background: #0B0B0B com overlay
- Content background: #2A2A2A
- Border-radius top: 24px
- Padding: 24px
- Drag indicator: #C6A756
- Animação: Slide up com easing cubic
```

### 6. Tabs (Navegação Inferior)
```
Estrutura:
- Height: 72px (com safe area)
- Background: #0B0B0B
- Border-top: 1px #2A2A2A
- Icons: 28px
- Label: 10px, Semibold
- Active: #C6A756
- Inactive: #2A2A2A
- Animação: Fade + scale
```

---

## 4. ESPAÇAMENTO (8px base)

```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
```

---

## 5. BORDER RADIUS

```
sm: 8px
md: 12px
lg: 16px
xl: 24px
full: 9999px (pills)
```

---

## 6. SOMBRAS

```
Subtle: 0 2px 4px rgba(0,0,0,0.1)
Small: 0 4px 8px rgba(0,0,0,0.15)
Medium: 0 8px 16px rgba(0,0,0,0.2)
Large: 0 12px 24px rgba(0,0,0,0.25)
Premium: 0 8px 24px rgba(198,167,86,0.15)
```

---

## 7. ANIMAÇÕES

### Durações
- Quick: 200ms
- Normal: 300ms
- Slow: 500ms
- Entrance: 600ms

### Easing
- Default: cubic-bezier(0.4, 0, 0.2, 1)
- Entrance: cubic-bezier(0.34, 1.56, 0.64, 1)
- Exit: cubic-bezier(0.4, 0, 1, 1)

### Tipos
- **Fade**: Opacity 0→1 (300ms)
- **Slide**: TranslateY -20px→0 (300ms)
- **Scale**: Scale 0.95→1 (300ms)
- **Vault**: Scale 0.8→1 + Opacity (600ms)
- **Pulse**: Opacity 1→0.6→1 (3000ms)

---

## 8. ESTRUTURA DE NAVEGAÇÃO

### 5 Abas Principais
1. **🏠 Home** - Saudação, destaques, "Continue de onde parou"
2. **🔐 Cofre** - Biblioteca organizada por categorias
3. **🌿 Jornadas** - Trilhas guiadas de leitura
4. **💎 Exclusivos** - Conteúdos premium
5. **👑 Minha Jornada** - Progresso, favoritos, anotações

---

## 9. PADRÕES DE TELAS

### Padrão: Header Premium
```
┌──────────────────────────────┐
│ Background: #2A2A2A          │
│ Padding: 16px                │
│ Border-bottom: 1px #C6A756   │
│                              │
│ Título (H2) + Seletor Idioma │
└──────────────────────────────┘
```

### Padrão: Conteúdo com Scroll
```
┌──────────────────────────────┐
│ Header Premium               │
├──────────────────────────────┤
│                              │
│ ScrollView                   │
│ - Padding: 16px              │
│ - Gap: 24px entre seções     │
│ - Bottom padding: 100px      │
│                              │
└──────────────────────────────┘
```

### Padrão: Card de E-book
```
┌─────────────────┐
│   Imagem        │
│   (Placeholder) │
├─────────────────┤
│ Título (H4)     │
│ Autor (Small)   │
│ Categoria       │
│ ⭐ Rating       │
└─────────────────┘
```

---

## 10. MICROCOPY (Textos)

### Saudações
- "Bem-vinda. O que você precisa acessar hoje?"
- "Pronta para sua próxima transformação?"
- "Seu cofre está aberto..."

### CTAs
- "Continuar Lendo"
- "Explorar Jornada"
- "Acessar Exclusivo"
- "Salvar para Depois"

### Estados Vazios
- "Nenhum e-book salvo ainda"
- "Comece sua jornada agora"
- "Explore nossa biblioteca"

---

## 11. ACESSIBILIDADE

- Contraste mínimo: 4.5:1 para textos
- Tamanho mínimo de toque: 44x44px
- Focus states visíveis
- Alt text para imagens
- Suporte a screen readers

---

## 12. RESPONSIVIDADE

### Breakpoints
- Mobile: < 600px (padrão)
- Tablet: 600px - 1024px
- Desktop: > 1024px

### Ajustes por Tamanho
- Mobile: Padding 16px, Font sizes padrão
- Tablet: Padding 24px, Grid 2 colunas
- Desktop: Padding 32px, Grid 3+ colunas

---

## 13. DARK MODE

- Implementado via CSS variables
- Transição suave (300ms)
- Cores ajustadas para legibilidade
- Sem prefixo `dark:` necessário (automático)

---

## 14. GUIA DE USO

### Para Designers
1. Usar paleta de cores definida
2. Manter espaçamento em múltiplos de 8px
3. Usar tipografia serifada para títulos
4. Aplicar sombras para profundidade
5. Adicionar animações sutis

### Para Desenvolvedores
1. Importar componentes do design system
2. Usar classes Tailwind padronizadas
3. Respeitar espaçamento e tipografia
4. Testar acessibilidade
5. Validar em múltiplos dispositivos

---

## 15. PRÓXIMAS ETAPAS

- [ ] Criar biblioteca de componentes React Native
- [ ] Implementar temas customizáveis
- [ ] Adicionar suporte a temas por categoria
- [ ] Criar guia de animações avançadas
- [ ] Documentar padrões de interação
