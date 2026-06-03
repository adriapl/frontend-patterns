/**
 * ABSTRACT FACTORY — crea FAMILIAS de objetos relacionados sin atarte a sus
 * clases concretas. Cada fábrica concreta produce un juego completo y coherente
 * (botón + tarjeta + etiqueta del MISMO estilo). Cambiar de fábrica cambia toda
 * la familia de golpe, sin tocar el código que la usa.
 */
export interface ButtonStyle {
  readonly bg: string;
  readonly color: string;
  readonly border: string;
  readonly radius: string;
}
export interface CardStyle {
  readonly bg: string;
  readonly border: string;
  readonly text: string;
}
export interface BadgeStyle {
  readonly bg: string;
  readonly color: string;
}

/** La fábrica abstracta: declara un método de creación por producto de la familia. */
export interface UIThemeFactory {
  readonly id: string;
  readonly label: string;
  createButton(): ButtonStyle;
  createCard(): CardStyle;
  createBadge(): BadgeStyle;
}

class LightThemeFactory implements UIThemeFactory {
  readonly id = 'light';
  readonly label = '☀️ Claro';
  createButton(): ButtonStyle {
    return { bg: '#2563eb', color: '#ffffff', border: 'transparent', radius: '8px' };
  }
  createCard(): CardStyle {
    return { bg: '#ffffff', border: '#e2e8f0', text: '#1e293b' };
  }
  createBadge(): BadgeStyle {
    return { bg: '#dbeafe', color: '#1d4ed8' };
  }
}

class DarkThemeFactory implements UIThemeFactory {
  readonly id = 'dark';
  readonly label = '🌙 Oscuro';
  createButton(): ButtonStyle {
    return { bg: '#6ca8ff', color: '#061018', border: 'transparent', radius: '8px' };
  }
  createCard(): CardStyle {
    return { bg: '#141a24', border: '#2a3340', text: '#d6e2f0' };
  }
  createBadge(): BadgeStyle {
    return { bg: '#1d2735', color: '#6ca8ff' };
  }
}

class NeonThemeFactory implements UIThemeFactory {
  readonly id = 'neon';
  readonly label = '💜 Neón';
  createButton(): ButtonStyle {
    return { bg: '#ec4899', color: '#0a0014', border: '#f0abfc', radius: '20px' };
  }
  createCard(): CardStyle {
    return { bg: '#1a0b2e', border: '#7c3aed', text: '#f5d0fe' };
  }
  createBadge(): BadgeStyle {
    return { bg: '#3b0764', color: '#e879f9' };
  }
}

export const THEME_FACTORIES: readonly UIThemeFactory[] = [
  new LightThemeFactory(),
  new DarkThemeFactory(),
  new NeonThemeFactory(),
];
