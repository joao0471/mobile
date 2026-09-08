export type Sensor = {
  id: number;
  nome: string;
  tipo: string;
  unidade: string;
  limiteMinimo: number;
  limiteMaximo: number;
  ativo: boolean;
};

export type Medicao = {
  id: number;
  sensorId: number;
  sensorNome: string;
  valor: number;
  data: string; // A API (Spring Boot) devolve a data como uma String ISO
  status: 'NORMAL' | 'ALERTA' | 'CRITICO'; // O status agora vem pronto do backend!
};