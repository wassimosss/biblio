import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { favoritesService, booksService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Header from '../components/Header';
import BookCard from '../components/BookCard';
import Loader from '../components/Loader';

const FavoritesScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [favorites, setFavorites] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const favResult = await favoritesService.getUserFavorites(user?.id);
      if (favResult.success && favResult.data.length > 0) {
        const bookIds = favResult.data.map((fav) => fav.bookId);
        const allBooksResult = await booksService.getAllBooks();
        if (allBooksResult.success) {
          const favoriteBooks = allBooksResult.data.filter((book) =>
            bookIds.includes(book.id)
          );
          setBooks(favoriteBooks);
        }
      }
      setFavorites(favResult.data || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookPress = (book) => {
    navigation.navigate('BookDetails', { bookId: book.id });
  };

  if (loading) {
    return <Loader message="Chargement des favoris..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Mes favoris" />
      <View style={styles.content}>
        {books.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun livre en favoris</Text>
            <Text style={styles.emptySubtext}>
              Ajoutez des livres à vos favoris depuis la page de détails
            </Text>
          </View>
        ) : (
          <FlatList
            data={books}
            renderItem={({ item }) => (
              <BookCard book={item} onPress={() => handleBookPress(item)} />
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  list: {
    paddingBottom: 16,
  },
});

export default FavoritesScreen;

