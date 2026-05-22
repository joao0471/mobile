import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';

// Importando a modelagem e a lógica separadas
import { Sensor, Medicao } from '../types';
import { calcularStatus } from '../logica/status';

const SENSORES_DISPONIVEIS: Sensor[] = [
  { id: 1, nome: "Termômetro Caldeira", tipo: "Temperatura", unidade: "ºC" },
  { id: 2, nome: "Manômetro Válvula A", tipo: "Pressão", unidade: "PSI" },
  { id: 3, nome: "Sensor de Rotação Motor", tipo: "Velocidade", unidade: "RPM" }
];

export default function PainelMonitoramento() {
  const [indiceSensor, setIndiceSensor] = useState(0);
  const [medicao, setMedicao] = useState<Medicao>({
    id: 1,
    sensor: SENSORES_DISPONIVEIS[0],
    valor: 45,
    data: new Date(),
  });

  const gerarNovaMedicao = () => {
    const proximoIndice = (indiceSensor + 1) % SENSORES_DISPONIVEIS.length;
    const sensorAtual = SENSORES_DISPONIVEIS[proximoIndice];
    const novoValor = Math.floor(Math.random() * 121); // Vai de 0 a 120

    setIndiceSensor(proximoIndice);
    setMedicao({
      id: medicao.id + 1,
      sensor: sensorAtual,
      valor: novoValor,
      data: new Date(),
    });
  };

  const statusAtual = calcularStatus(medicao.valor);

  const corDoStatus = () => {
    switch (statusAtual) {
      case 'normal': return '#10b981';
      case 'alerta': return '#f59e0b';
      case 'critico': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <View style={styles.header}>
        <Text style={styles.titulo}>Monitoramento</Text>
        <Text style={styles.subtitulo}>Painel de Sensores Industriais</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.linhaInfo}>
          <Text style={styles.label}>SENSOR</Text>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.textoDestacado}>{medicao.sensor.nome}</Text>
            <Text style={styles.textoSecundario}>{medicao.sensor.tipo}</Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>VALOR ATUAL</Text>
          <View style={styles.valorContainer}>
            <Text style={styles.valorNumero}>{medicao.valor}</Text>
            <Text style={styles.valorUnidade}> {medicao.sensor.unidade}</Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>ÚLTIMA LEITURA</Text>
          <Text style={styles.textoSecundario}>
            {medicao.data.toLocaleTimeString('pt-BR')}
          </Text>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInfo}>
          <Text style={styles.label}>STATUS</Text>
          <View style={[styles.badge, { backgroundColor: corDoStatus() }]}>
            <Text style={styles.badgeTexto}>
              {statusAtual.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.botao} onPress={gerarNovaMedicao} activeOpacity={0.8}>
        <Text style={styles.botaoTexto}>ALTERNAR SENSOR</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', alignItems: 'center', padding: 24 },
  header: { width: '100%', marginTop: 60, marginBottom: 40, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 32, fontWeight: '900', color: '#0f172a', textAlign: 'center' },
  subtitulo: { fontSize: 16, color: '#64748b', marginTop: 8, textAlign: 'center' },
  card: { backgroundColor: '#ffffff', borderRadius: 24, width: '100%', padding: 24, marginBottom: 32, shadowColor: '#0f172a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5 },
  linhaInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  divisor: { height: 1, backgroundColor: '#f1f5f9' },
  label: { fontSize: 12, fontWeight: '700', color: '#94a3b8', letterSpacing: 0.8 },
  textoDestacado: { fontSize: 16, fontWeight: '700', color: '#334155' },
  textoSecundario: { fontSize: 14, color: '#64748b', marginTop: 2 },
  valorContainer: { flexDirection: 'row', alignItems: 'baseline' },
  valorNumero: { fontSize: 40, fontWeight: '900', color: '#0f172a' },
  valorUnidade: { fontSize: 20, fontWeight: '700', color: '#64748b' },
  badge: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 },
  badgeTexto: { color: '#ffffff', fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  botao: { backgroundColor: '#2563eb', width: '100%', paddingVertical: 20, borderRadius: 16, alignItems: 'center', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  botaoTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800', letterSpacing: 1 }
});