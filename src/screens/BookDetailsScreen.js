import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { booksService, borrowService, reservationService, favoritesService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';
import Header from '../components/Header';

const BookDetailsScreen = ({ route, navigation }) => {
  const { bookId } = route.params;
  const { user } = useContext(AuthContext);
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const defaultImage = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop';

  useEffect(() => {
    loadBookDetails();
    checkFavorite();
  }, [bookId]);

  const checkFavorite = async () => {
    try {
      const result = await favoritesService.isFavorite(user?.id, parseInt(bookId));
      if (result.success) {
        setIsFavorite(result.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const loadBookDetails = async () => {
    setLoading(true);
    try {
      const result = await booksService.getBookById(bookId);
      if (result.success) {
        setBook(result.data);
      } else {
        console.error('Erreur lors du chargement du livre:', result.error);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Chargement des détails..." />;
  }

  if (!book) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="Détails du livre" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Livre non trouvé</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Détails du livre" />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.coverContainer}>
          <Image
            source={{ 
              uri: imageError ? defaultImage : (book.cover || defaultImage)
            }}
            style={styles.cover}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        </View>

        <View style={styles.details}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>par {book.author}</Text>

          {book.year && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Année de publication:</Text>
              <Text style={styles.infoValue}>{book.year}</Text>
            </View>
          )}

          {book.isbn && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ISBN:</Text>
              <Text style={styles.infoValue}>{book.isbn}</Text>
            </View>
          )}

          {book.category && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Catégorie:</Text>
              <Text style={styles.infoValue}>{book.category}</Text>
            </View>
          )}

          {book.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionLabel}>Description:</Text>
              <Text style={styles.description}>{book.description}</Text>
            </View>
          )}

          <View style={styles.availabilityContainer}>
            <View style={styles.availabilityRow}>
              <Text style={styles.availabilityLabel}>Disponibilité:</Text>
              <View
                style={[
                  styles.availabilityBadge,
                  book.available ? styles.availableBadge : styles.unavailableBadge,
                ]}
              >
                <Text
                  style={[
                    styles.availabilityText,
                    book.available ? styles.availableText : styles.unavailableText,
                  ]}
                >
                  {book.available ? 'Disponible' : 'Emprunté'}
                </Text>
              </View>
            </View>
            {book.totalCopies && (
              <Text style={styles.copiesInfo}>
                {book.totalCopies - (book.borrowedCopies || 0)} / {book.totalCopies} exemplaires disponibles
              </Text>
            )}
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}
              onPress={handleToggleFavorite}
              disabled={actionLoading}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.actionButtonText, styles.favoriteButtonText, isFavorite && styles.favoriteButtonTextActive]}>
                {isFavorite ? '❤️ Retirer des favoris' : '🤍 Ajouter aux favoris'}
              </Text>
            </TouchableOpacity>

            {book.available ? (
              <TouchableOpacity
                style={[styles.actionButton, styles.borrowButton]}
                onPress={handleBorrow}
                disabled={actionLoading}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.actionButtonText}>
                  {actionLoading ? 'Traitement...' : '📖 Emprunter'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.actionButton, styles.reserveButton]}
                onPress={handleReserve}
                disabled={actionLoading}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.actionButtonText}>
                  {actionLoading ? 'Traitement...' : '📋 Réserver'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  const handleToggleFavorite = async () => {
    setActionLoading(true);
    try {
      if (isFavorite) {
        await favoritesService.removeFromFavorites(user?.id, book.id);
        setIsFavorite(false);
        Alert.alert('Succès', 'Livre retiré des favoris');
      } else {
        await favoritesService.addToFavorites(user?.id, book.id);
        setIsFavorite(true);
        Alert.alert('Succès', 'Livre ajouté aux favoris');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur est survenue');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBorrow = async () => {
    setActionLoading(true);
    try {
      const result = await borrowService.borrowBook(user?.id, book.id);
      if (result.success) {
        Alert.alert(
          'Emprunt confirmé',
          `Vous avez emprunté "${book.title}". Date de retour: ${new Date(result.data.returnDate).toLocaleDateString('fr-FR')}`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'emprunter ce livre');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReserve = async () => {
    setActionLoading(true);
    try {
      const result = await reservationService.reserveBook(user?.id, book.id);
      if (result.success) {
        Alert.alert('Réservation confirmée', 'Vous serez notifié lorsque le livre sera disponible.');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de réserver ce livre');
    } finally {
      setActionLoading(false);
    }
  };
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  coverContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#fff',
  },
  cover: {
    width: 200,
    height: 300,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  details: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  author: {
    fontSize: 18,
    color: '#6200ee',
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    marginRight: 8,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  descriptionContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  descriptionLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  availabilityContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  availabilityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginRight: 12,
  },
  availabilityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  availableBadge: {
    backgroundColor: '#d4edda',
  },
  unavailableBadge: {
    backgroundColor: '#f8d7da',
  },
  availabilityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  availableText: {
    color: '#155724',
  },
  unavailableText: {
    color: '#721c24',
  },
  copiesInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  actionsContainer: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  actionButton: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  favoriteButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  favoriteButtonActive: {
    backgroundColor: '#fff5f5',
    borderColor: '#ff6b6b',
  },
  borrowButton: {
    backgroundColor: '#6200ee',
  },
  reserveButton: {
    backgroundColor: '#ff9800',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  favoriteButtonText: {
    color: '#333',
  },
  favoriteButtonTextActive: {
    color: '#ff6b6b',
  },
});

export default BookDetailsScreen;

