import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { adminService } from '../services/api';
import Header from '../components/Header';
import Loader from '../components/Loader';

const AdminDashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const result = await adminService.getDashboardStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Chargement du tableau de bord..." />;
  }

  const StatCard = ({ title, value, icon, color = '#6200ee' }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Tableau de bord Admin" />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Livres"
            value={stats?.totalBooks || 0}
            icon="📚"
            color="#6200ee"
          />
          <StatCard
            title="Livres Empruntés"
            value={stats?.borrowedBooks || 0}
            icon="📖"
            color="#ff9800"
          />
          <StatCard
            title="Livres Disponibles"
            value={stats?.availableBooks || 0}
            icon="✅"
            color="#28a745"
          />
          <StatCard
            title="Utilisateurs Actifs"
            value={stats?.activeUsers || 0}
            icon="👥"
            color="#17a2b8"
          />
          <StatCard
            title="Retards"
            value={stats?.overdueBooks || 0}
            icon="⚠️"
            color="#dc3545"
          />
          <StatCard
            title="Total Emprunts"
            value={stats?.totalBorrows || 0}
            icon="📊"
            color="#6f42c1"
          />
        </View>

        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Gestion</Text>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminBooks')}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.actionButtonIcon}>📚</Text>
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Gérer les livres</Text>
              <Text style={styles.actionButtonSubtitle}>
                Ajouter, modifier ou supprimer des livres
              </Text>
            </View>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminUsers')}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.actionButtonIcon}>👥</Text>
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Gérer les utilisateurs</Text>
              <Text style={styles.actionButtonSubtitle}>
                Voir et gérer les utilisateurs
              </Text>
            </View>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminBorrows')}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.actionButtonIcon}>📖</Text>
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Gérer les emprunts</Text>
              <Text style={styles.actionButtonSubtitle}>
                Voir tous les emprunts et retards
              </Text>
            </View>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
  },
  actionsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  actionButtonIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  actionButtonContent: {
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  actionButtonSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  actionButtonArrow: {
    fontSize: 24,
    color: '#999',
  },
});

export default AdminDashboardScreen;

