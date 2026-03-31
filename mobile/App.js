import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ScrollView,
} from 'react-native';

const SCREEN_TITLE = 'Tickets Mobile';
const API_PATH = '/tickets';
const BACKEND_PORT = 3002;

function getAutoBaseUrl(port) {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost ||
    '';

  const host = String(hostUri).split(':')[0];
  if (!host) return '';
  return `http://${host}:${port}`;
}

function RowCard({ item }) {
  return (
    <View style={styles.card}>
      {Object.entries(item).map(([key, value]) => (
        <Text key={key} style={styles.cardText}>
          <Text style={styles.cardLabel}>{key}: </Text>
          {String(value)}
        </Text>
      ))}
    </View>
  );
}

export default function App() {
  const baseUrl = useMemo(() => getAutoBaseUrl(BACKEND_PORT), []);
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('Detecting laptop IP...');

  const loadData = async () => {
    if (!baseUrl) {
      setStatus('Could not auto-detect laptop IP. Ensure phone and laptop are on same Wi-Fi.');
      return;
    }

    try {
      setStatus('Loading...');
      const response = await fetch(`${baseUrl}${API_PATH}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setRows(Array.isArray(data) ? data : []);
      setStatus(`Loaded ${Array.isArray(data) ? data.length : 0} record(s).`);
    } catch (error) {
      setRows([]);
      setStatus(`Failed to load data: ${error.message}`);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{SCREEN_TITLE}</Text>
        <Text style={styles.autoUrl}>
          Backend: {baseUrl || 'Auto detect failed'}
        </Text>

        <TouchableOpacity style={styles.button} onPress={loadData}>
          <Text style={styles.buttonText}>Reload Data</Text>
        </TouchableOpacity>

        <Text style={styles.status}>{status}</Text>

        <FlatList
          data={rows}
          keyExtractor={(item, index) => String(item.id ?? index)}
          renderItem={({ item }) => <RowCard item={item} />}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.empty}>No records yet.</Text>}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 14,
  },
  autoUrl: {
    marginBottom: 10,
    color: '#374151',
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  status: {
    marginVertical: 12,
    color: '#111827',
  },
  empty: {
    color: '#6b7280',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    marginBottom: 10,
  },
  cardText: {
    marginBottom: 4,
    color: '#111827',
  },
  cardLabel: {
    fontWeight: '700',
  },
});
