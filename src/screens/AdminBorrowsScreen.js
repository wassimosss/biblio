import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { adminService } from '../services/api';
import Header from '../components/Header';
import Loader from '../components/Loader';

const AdminBorrowsScreen = ({ navigation }) => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBorrows();
  }, []);

  const loadBorrows = async () => {
    setLoading(true);
    try {
      const result = await adminService.getAllBorrows();
      if (result.success) {
        setBorrows(result.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (loading) {
    return <Loader message="Chargement des emprunts..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Gestion des emprunts" />
      <View style={styles.content}>
        {borrows.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun emprunt</Text>
          </View>
        ) : (
          <FlatList
            data={borrows}
            renderItem={({ item }) => (
              <View style={styles.borrowCard}>
                <Text style={styles.bookTitle}>{item.bookTitle || 'Livre'}</Text>
                <Text style={styles.userName}>Utilisateur: {item.userName || 'N/A'}</Text>
                <Text style={styles.dateText}>
                  Emprunté le: {formatDate(item.borrowDate)}
                </Text>
                <Text style={styles.dateText}>
                  Retour prévu: {formatDate(item.returnDate)}
                </Text>
              </View>
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
  borrowCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  userName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  list: {
    paddingBottom: 16,
  },
});

export default AdminBorrowsScreen;

