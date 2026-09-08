import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar, ActivityIndicator } from 'react-native';

// Importando a modelagem e os serviços da API
import { Sensor, Medicao } from '../types';
import { getSensores, getMedicoes, postMedicao } from '../services/api';

export default function PainelMonitoramento() {
  // Gestão de Estados exigida na Sprint 3
  const [sensores, setSensores] = useState<Sensor[]>([]);
  const [medicoes, setMedicoes] = useState<Medicao[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  const [gerando, setGerando] = useState(false);

  // Executa automaticamente assim que a tela abre
  useEffect(() => {
    carregarDados();
  }, []);

  // Faz o GET na API para buscar os dados reais do banco
  const carregarDados = async () => {
    setLoading(true);
    setErro(false);
    try {
      const listaSensores = await getSensores();
      const listaMedicoes = await getMedicoes();
      setSensores(listaSensores);
      setMedicoes(listaMedicoes);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      setErro(true);
    } finally {
      setLoading(false);
    }
  };

  // Faz o POST para o backend e recarrega a tela
  const gerarNovaMedicao = async () => {
    if (sensores.length === 0) {
      alert("Você precisa cadastrar um Sensor primeiro lá no Postman!");
      return;
    }

    setGerando(true);
    try {
      // Pega um sensor aleatório da lista que veio do banco de dados
      const sensorAleatorio = sensores[Math.floor(Math.random() * sensores.length)];
      // Simula um valor de 0 a 120 (igual você fazia antes)
      const novoValor = Math.floor(Math.random() * 121); 

      // Dispara o POST real para a API no Spring Boot
      await postMedicao(sensorAleatorio.id, novoValor);

      // Recarrega a lista para pegar a medição nova com o status calculado no back
      await carregarDados();
    } catch (error) {
      console.error(error);
      alert("Erro ao enviar a medição para o servidor.");
    } finally {
      setGerando(false);
    }
  };

  // O status agora é o que vem pronto do backend (NORMAL, ALERTA, CRITICO)
  const corDoStatus = (status: string) => {
    switch (status) {
      case 'NORMAL': return '#10b981';
      case 'ALERTA': return '#f59e0b';
      case 'CRITICO': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // --- RENDERS DE ESTADO ---

  // 1. Estado de "Carregando"
  if (loading && medicoes.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 16, color: '#64748b' }}>Conectando à API...</Text>
      </View>
    );
  }

  // 2. Estado de "Erro" (Backend Desligado)
  if (erro) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text style={{ color: '#ef4444', fontSize: 18, marginBottom: 16, fontWeight: 'bold' }}>
          Falha na conexão com o Servidor
        </Text>
        <Text style={{ color: '#64748b', marginBottom: 24, textAlign: 'center' }}>
          Verifique se o Spring Boot está rodando na porta 8080.
        </Text>
        <TouchableOpacity style={styles.botao} onPress={carregarDados}>
          <Text style={styles.botaoTexto}>TENTAR NOVAMENTE</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 3. Estado de "Sucesso" (Pega a medição mais recente da lista para exibir)
  const ultimaMedicao = medicoes.length > 0 ? medicoes[medicoes.length - 1] : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <View style={styles.header}>
        <Text style={styles.titulo}>Monitoramento</Text>
        <Text style={styles.subtitulo}>Dados via API RESTful</Text>
      </View>

      {ultimaMedicao ? (
        <View style={styles.card}>
          <View style={styles.linhaInfo}>
            <Text style={styles.label}>SENSOR</Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.textoDestacado}>{ultimaMedicao.sensorNome}</Text>
              <Text style={styles.textoSecundario}>ID do Sensor: {ultimaMedicao.sensorId}</Text>
            </View>
          </View>

          <View style={styles.divisor} />

          <View style={styles.linhaInfo}>
            <Text style={styles.label}>VALOR REGISTRADO</Text>
            <View style={styles.valorContainer}>
              <Text style={styles.valorNumero}>{ultimaMedicao.valor}</Text>
            </View>
          </View>

          <View style={styles.divisor} />

          <View style={styles.linhaInfo}>
            <Text style={styles.label}>DATA DA LEITURA</Text>
            <Text style={styles.textoSecundario}>
              {new Date(ultimaMedicao.data).toLocaleTimeString('pt-BR')}
            </Text>
          </View>

          <View style={styles.divisor} />

          <View style={styles.linhaInfo}>
            <Text style={styles.label}>STATUS DA API</Text>
            <View style={[styles.badge, { backgroundColor: corDoStatus(ultimaMedicao.status) }]}>
              <Text style={styles.badgeTexto}>
                {ultimaMedicao.status}
              </Text>
            </View>
          </View>
        </View>
      ) : (
         <View style={[styles.card, { alignItems: 'center', paddingVertical: 40 }]}>
            <Text style={styles.textoSecundario}>Nenhuma medição encontrada no banco de dados.</Text>
         </View>
      )}

      <TouchableOpacity 
        style={[styles.botao, (gerando || sensores.length === 0) && { opacity: 0.7 }]} 
        onPress={gerarNovaMedicao} 
        activeOpacity={0.8}
        disabled={gerando || sensores.length === 0}
      >
        {gerando ? (
            <ActivityIndicator color="#ffffff" />
        ) : (
            <Text style={styles.botaoTexto}>ENVIAR MEDIÇÃO PARA API</Text>
        )}
      </TouchableOpacity>

      {sensores.length === 0 && !loading && (
        <Text style={{ color: '#ef4444', marginTop: 16, textAlign: 'center' }}>
          ⚠️ Aviso: Crie pelo menos um Sensor no Postman (POST /sensores) para habilitar este botão.
        </Text>
      )}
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
  badge: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 },
  badgeTexto: { color: '#ffffff', fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  botao: { backgroundColor: '#2563eb', width: '100%', paddingVertical: 20, borderRadius: 16, alignItems: 'center', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  botaoTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800', letterSpacing: 1 }
});