import { LegacyWeatherPayload, ModernWeatherPayload } from '../../core/mock-backend';

/**
 * ADAPTER — convierte la interfaz de un servicio externo en la que
 * nuestra app espera. La UI trabaja SIEMPRE con `Weather`, sin importar
 * el formato del proveedor (snake_case, Fahrenheit, claves distintas…).
 *
 * Las respuestas crudas llegan del backend simulado en dos formatos
 * incompatibles; cada adapter las traduce al mismo modelo interno.
 */

/** Modelo interno limpio que consume nuestra app. */
export interface Weather {
  city: string;
  celsius: number;
  condition: string;
  humidityPct: number;
}

/** Proveedor A (legacy): Fahrenheit, snake_case y humedad como "30%". */
export function adaptLegacy(res: LegacyWeatherPayload): Weather {
  return {
    city: res.location_name,
    celsius: Math.round(((res.temp_f - 32) * 5) / 9),
    condition: res.weather_state,
    humidityPct: parseInt(res.humidity, 10),
  };
}

/** Proveedor B (moderno): Celsius pero con otra forma anidada. */
export function adaptModern(res: ModernWeatherPayload): Weather {
  return {
    city: res.data.name,
    celsius: res.data.temperature.c,
    condition: res.data.sky,
    humidityPct: res.data.rh,
  };
}
