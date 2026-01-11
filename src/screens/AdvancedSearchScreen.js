import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { booksService } from '../services/api';
import BookCard from '../components/BookCard';
import Header from '../components/Header';

const AdvancedSearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableFilter, setAvailableFilter] = useState(null);
  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
    performSearch();
  }, []);

  useEffect(() => {
    performSearch();
  }, [searchQuery, selectedCategory, availableFilter]);

  const loadCategories = async () => {
    try {
      const result = await booksService.getCategories();
      if (result.success) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (selectedCategory) filters.category = selectedCategory;
      if (availableFilter !== null) filters.available = availableFilter;

      const result = await booksService.searchBooksAdvanced(searchQuery, filters);
      if (result.success) {
        setBooks(result.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookPress = (book) => {
    navigation.navigate('BookDetails', { bookId: book.id });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setAvailableFilter(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Recherche avancée" />
      <ScrollView style={styles.filtersContainer} nestedScrollEnabled>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par titre, auteur, ISBN, catégorie..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.filtersSection}>
          <Text style={styles.filterLabel}>Catégorie</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedCategory === '' && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory('')}
              activeOpacity={0.7}
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedCategory === '' && styles.filterChipTextActive,
                ]}
              >
                Toutes
              </Text>
            </TouchableOpacity>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.filterChip,
                  selectedCategory === category && styles.filterChipActive,
                ]}
                onPress={() => setSelectedCategory(category)}
                activeOpacity={0.7}
                hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedCategory === category && styles.filterChipTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filtersSection}>
          <Text style={styles.filterLabel}>Disponibilité</Text>
          <View style={styles.availabilityFilters}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                availableFilter === null && styles.filterButtonActive,
              ]}
              onPress={() => setAvailableFilter(null)}
              activeOpacity={0.7}
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  availableFilter === null && styles.filterButtonTextActive,
                ]}
              >
                Tous
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                availableFilter === true && styles.filterButtonActive,
              ]}
              onPress={() => setAvailableFilter(true)}
              activeOpacity={0.7}
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  availableFilter === true && styles.filterButtonTextActive,
                ]}
              >
                Disponibles
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                availableFilter === false && styles.filterButtonActive,
              ]}
              onPress={() => setAvailableFilter(false)}
              activeOpacity={0.7}
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  availableFilter === false && styles.filterButtonTextActive,
                ]}
              >
                Empruntés
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {(searchQuery || selectedCategory || availableFilter !== null) && (
          <TouchableOpacity 
            style={styles.clearButton} 
            onPress={clearFilters}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.clearButtonText}>Effacer les filtres</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={styles.resultsContainer}>
        {loading ? (
          <View style={styles.centerContainer}>
            <Text style={styles.loadingText}>Recherche en cours...</Text>
          </View>
        ) : books.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Aucun livre trouvé</Text>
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
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    maxHeight: 250,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filtersSection: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterChipActive: {
    backgroundColor: '#6200ee',
    borderColor: '#6200ee',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  availabilityFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#6200ee',
    borderColor: '#6200ee',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#6200ee',
    fontSize: 14,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  list: {
    paddingBottom: 16,
  },
});

export default AdvancedSearchScreen;

