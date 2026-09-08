import axios from 'axios';
import { Medicao, Sensor } from '../types';

/* 
  ATENÇÃO PARA A URL BASE:
  - Se estiver rodando no Emulador Android: use 'http://10.0.2.2:8080'
  - Se estiver usando o Expo Go no seu celular físico: use o IP da sua máquina (ex: 'http://192.168.0.15:8080')
  - Se estiver rodando no Navegador (Web) ou emulador iOS: use 'http://localhost:8080'
*/

const api = axios.create({
  baseURL: 'http://localhost:8080', // <-- ALtere aqui dependendo de onde você está testando o app
});

// Função para listar todas as medições que já estão no banco
export const getMedicoes = async (): Promise<Medicao[]> => {
  const response = await api.get('/medicoes');
  return response.data;
};

// Função para buscar os sensores cadastrados (para podermos vincular a medição)
export const getSensores = async (): Promise<Sensor[]> => {
  const response = await api.get('/sensores');
  return response.data;
};

// Função para registrar uma nova medição no banco
export const postMedicao = async (sensorId: number, valor: number): Promise<Medicao> => {
  // Montamos o objeto no formato que o Spring Boot espera receber no @RequestBody
  const payload = {
    sensor: { id: sensorId },
    valor: valor
  };
  
  const response = await api.post('/medicoes', payload);
  return response.data;
};

export default api;