import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { borrowService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Header from '../components/Header';
import Loader from '../components/Loader';

const BorrowsScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBorrows();
  }, []);

  const loadBorrows = async () => {
    setLoading(true);
    try {
      const result = await borrowService.getUserBorrows(user?.id);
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

  const getDaysRemaining = (returnDate) => {
    const today = new Date();
    const returnD = new Date(returnDate);
    const diff = Math.ceil((returnD - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const renderBorrow = ({ item }) => {
    const daysRemaining = getDaysRemaining(item.returnDate);
    const isOverdue = daysRemaining < 0;

    return (
      <View style={[styles.borrowCard, isOverdue && styles.overdueCard]}>
        <Text style={styles.bookTitle}>{item.bookTitle}</Text>
        <View style={styles.details}>
          <Text style={styles.detailText}>
            Emprunté le: {formatDate(item.borrowDate)}
          </Text>
          <Text style={styles.detailText}>
            Retour prévu le: {formatDate(item.returnDate)}
          </Text>
          <View style={styles.statusContainer}>
            <Text
              style={[
                styles.statusText,
                isOverdue ? styles.overdueText : styles.normalText,
              ]}
            >
              {isOverdue
                ? `En retard de ${Math.abs(daysRemaining)} jour(s)`
                : `${daysRemaining} jour(s) restant(s)`}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return <Loader message="Chargement des emprunts..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Mes emprunts" />
      <View style={styles.content}>
        {borrows.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun emprunt en cours</Text>
          </View>
        ) : (
          <FlatList
            data={borrows}
            renderItem={renderBorrow}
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
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  details: {
    marginTop: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  statusContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  normalText: {
    color: '#28a745',
  },
  overdueText: {
    color: '#dc3545',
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

export default BorrowsScreen;

