/**
 * Premium Typography System for Cofre Integrativo
 * Serifada elegante para títulos + Sans-serif moderna para textos
 */

export const typography = {
  // Titles: Serifada elegante (estilo revista de luxo)
  title: {
    // Página principal - grande impacto
    h1: {
      fontSize: 48,
      fontWeight: '700',
      lineHeight: 56,
      letterSpacing: -0.5,
      fontFamily: 'Georgia', // Serifada elegante
    },
    // Seções principais
    h2: {
      fontSize: 36,
      fontWeight: '700',
      lineHeight: 44,
      letterSpacing: -0.3,
      fontFamily: 'Georgia',
    },
    // Subtítulos
    h3: {
      fontSize: 28,
      fontWeight: '600',
      lineHeight: 36,
      letterSpacing: -0.2,
      fontFamily: 'Georgia',
    },
    // Cards e seções
    h4: {
      fontSize: 22,
      fontWeight: '600',
      lineHeight: 28,
      letterSpacing: 0,
      fontFamily: 'Georgia',
    },
  },

  // Body: Sans-serif moderna, leve e altamente legível
  body: {
    // Texto principal
    large: {
      fontSize: 18,
      fontWeight: '400',
      lineHeight: 28,
      letterSpacing: 0.3,
      fontFamily: 'System', // San-serif moderna nativa
    },
    // Texto padrão
    regular: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
      letterSpacing: 0.2,
      fontFamily: 'System',
    },
    // Texto pequeno
    small: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
      letterSpacing: 0.1,
      fontFamily: 'System',
    },
    // Texto muito pequeno
    xs: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
      letterSpacing: 0,
      fontFamily: 'System',
    },
  },

  // Labels e botões
  label: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.5,
    fontFamily: 'System',
    textTransform: 'uppercase' as const,
  },

  // Caption
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.3,
    fontFamily: 'System',
  },
};

// Tailwind CSS classes para tipografia
export const typographyClasses = {
  // Títulos serifados elegantes
  'title-h1': 'text-5xl font-bold tracking-tighter leading-tight',
  'title-h2': 'text-4xl font-bold tracking-tight leading-snug',
  'title-h3': 'text-3xl font-semibold tracking-tight leading-snug',
  'title-h4': 'text-2xl font-semibold tracking-normal leading-relaxed',

  // Corpo de texto
  'body-large': 'text-lg font-normal tracking-wide leading-relaxed',
  'body-regular': 'text-base font-normal tracking-normal leading-relaxed',
  'body-small': 'text-sm font-normal tracking-tight leading-relaxed',
  'body-xs': 'text-xs font-normal tracking-tight leading-snug',

  // Labels
  'label': 'text-sm font-semibold tracking-widest uppercase',

  // Caption
  'caption': 'text-xs font-medium tracking-wide',
};
