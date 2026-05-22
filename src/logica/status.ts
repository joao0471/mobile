export function calcularStatus(valor: number) {
  if (valor > 100) return "critico";
  if (valor > 80) return "alerta";
  return "normal";
}