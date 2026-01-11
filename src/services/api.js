// Configuration de l'API
// Open Library API - API gratuite pour les livres
const OPEN_LIBRARY_API = 'https://openlibrary.org';
const OPEN_LIBRARY_COVERS = 'https://covers.openlibrary.org/b';

// Fonction utilitaire pour les appels API
const fetchAPI = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Erreur API: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('Erreur API:', error);
    return { success: false, error: error.message };
  }
};

// Service d'authentification
export const authService = {
  // Connexion
  async login(email, password) {
    // Simulation d'une API d'authentification
    // Dans un vrai projet, cela appellerait votre backend
    return new Promise((resolve) => {
      setTimeout(() => {
        if (email && password) {
          resolve({
            success: true,
            data: {
              token: 'mock_token_' + Date.now(),
              user: {
                id: 1,
                email: email,
                name: email.split('@')[0],
                avatar: null,
                role: email.includes('admin') ? 'admin' : 'user', // Admin si email contient 'admin'
              },
            },
          });
        } else {
          resolve({
            success: false,
            error: 'Email et mot de passe requis',
          });
        }
      }, 1000);
    });
  },

  // Inscription
  async register(name, email, password) {
    // Simulation d'une API d'inscription
    return new Promise((resolve) => {
      setTimeout(() => {
        if (name && email && password) {
          if (password.length < 6) {
            resolve({
              success: false,
              error: 'Le mot de passe doit contenir au moins 6 caractères',
            });
            return;
          }
          resolve({
            success: true,
            data: {
              token: 'mock_token_' + Date.now(),
              user: {
                id: Date.now(),
                email: email,
                name: name,
                avatar: null,
                role: 'user', // Par défaut, les nouveaux utilisateurs sont des utilisateurs normaux
              },
            },
          });
        } else {
          resolve({
            success: false,
            error: 'Tous les champs sont requis',
          });
        }
      }, 1000);
    });
  },
};

// Fonction utilitaire pour formater les données d'Open Library
const formatOpenLibraryBook = (work, index) => {
  // Gestion des auteurs
  let authorName = 'Auteur inconnu';
  if (work.authors && Array.isArray(work.authors) && work.authors.length > 0) {
    authorName = work.authors[0].name || work.authors[0] || 'Auteur inconnu';
  } else if (work.author_name && Array.isArray(work.author_name)) {
    authorName = work.author_name[0] || 'Auteur inconnu';
  } else if (work.author_name && typeof work.author_name === 'string') {
    authorName = work.author_name;
  }
  
  const firstPublishedYear = work.first_publish_year || work.first_published_year || work.publish_year?.[0] || null;
  const isbn = work.isbn ? (Array.isArray(work.isbn) ? work.isbn[0] : work.isbn) : null;
  const coverId = work.cover_id || work.cover_i || null;
  
  // Construire l'URL de la couverture
  let coverUrl = null;
  if (coverId) {
    coverUrl = `${OPEN_LIBRARY_COVERS}/id/${coverId}-L.jpg`;
  } else if (isbn) {
    coverUrl = `${OPEN_LIBRARY_COVERS}/isbn/${isbn}-L.jpg`;
  } else if (work.oclc && Array.isArray(work.oclc)) {
    coverUrl = `${OPEN_LIBRARY_COVERS}/oclc/${work.oclc[0]}-L.jpg`;
  }
  
  // Catégorie basée sur les sujets
  const subjects = work.subject || [];
  let category = 'Fiction';
  if (subjects.length > 0) {
    const firstSubject = String(subjects[0]).toLowerCase();
    if (firstSubject.includes('science fiction') || firstSubject.includes('sci-fi') || firstSubject.includes('science-fiction')) {
      category = 'Science-Fiction';
    } else if (firstSubject.includes('fantasy') || firstSubject.includes('fantastique')) {
      category = 'Fantasy';
    } else if (firstSubject.includes('philosophy') || firstSubject.includes('philosophie')) {
      category = 'Philosophie';
    } else if (firstSubject.includes('history') || firstSubject.includes('histoire')) {
      category = 'Histoire';
    } else if (firstSubject.includes('romance') || firstSubject.includes('romantique')) {
      category = 'Romance';
    }
  }
  
  // Description
  let description = 'Aucune description disponible.';
  if (work.first_sentence) {
    if (Array.isArray(work.first_sentence)) {
      description = work.first_sentence[0] || description;
    } else {
      description = work.first_sentence;
    }
  }
  
  // ID unique
  let bookId = `book_${index}`;
  if (work.key) {
    bookId = work.key.replace('/works/', '').replace('OL', 'ol');
  } else if (work.cover_edition_key) {
    bookId = work.cover_edition_key.replace('/books/', '').replace('OL', 'ol');
  }
  
  return {
    id: bookId,
    title: work.title || 'Titre inconnu',
    author: authorName,
    description: description,
    isbn: isbn || null,
    cover: coverUrl || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop',
    year: firstPublishedYear,
    category: category,
    available: Math.random() > 0.3, // Simulation de disponibilité
    totalCopies: Math.floor(Math.random() * 5) + 1,
    borrowedCopies: Math.floor(Math.random() * 3),
  };
};

// Service pour les livres
export const booksService = {
  // Récupérer tous les livres depuis Open Library
  async getAllBooks() {
    try {
      // Recherche de livres populaires en français
      const searchQueries = [
        'french literature',
        'classic literature',
        'science fiction',
        'fantasy',
        'philosophy',
      ];
      
      const allBooks = [];
      const seenTitles = new Set();
      
      // Récupérer des livres pour chaque catégorie
      for (const query of searchQueries) {
        try {
          const response = await fetch(
            `${OPEN_LIBRARY_API}/search.json?q=${encodeURIComponent(query)}&language=fre&limit=10`
          );
          
          if (!response.ok) continue;
          
          const data = await response.json();
          
          if (data.docs && Array.isArray(data.docs)) {
            data.docs.forEach((book, index) => {
              // Éviter les doublons
              if (!seenTitles.has(book.title)) {
                seenTitles.add(book.title);
                
                const formattedBook = formatOpenLibraryBook(book, allBooks.length);
                if (formattedBook.title !== 'Titre inconnu') {
                  allBooks.push(formattedBook);
                }
              }
            });
          }
        } catch (error) {
          console.error(`Erreur lors de la récupération pour "${query}":`, error);
        }
      }
      
      // Si aucune donnée n'a été récupérée, utiliser des données de fallback
      if (allBooks.length === 0) {
        return this.getFallbackBooks();
      }
      
      // Limiter à 20 livres pour les performances
      return { success: true, data: allBooks.slice(0, 20) };
    } catch (error) {
      console.error('Erreur lors de la récupération des livres:', error);
      // En cas d'erreur, retourner les livres de fallback
      return this.getFallbackBooks();
    }
  },

  // Livres de fallback en cas d'erreur API
  getFallbackBooks() {
    const fallbackBooks = [
      {
        id: 'ol82585w',
        title: 'Le Petit Prince',
        author: 'Antoine de Saint-Exupéry',
        description: 'Un conte poétique et philosophique sous l\'apparence d\'un conte pour enfants.',
        isbn: '9782070612758',
        cover: 'https://covers.openlibrary.org/b/isbn/9782070612758-L.jpg',
        year: 1943,
        category: 'Fiction',
        available: true,
        totalCopies: 5,
        borrowedCopies: 2,
      },
      {
        id: 'ol82587w',
        title: '1984',
        author: 'George Orwell',
        description: 'Un roman dystopique sur un régime totalitaire et la surveillance de masse.',
        isbn: '9782070368228',
        cover: 'https://covers.openlibrary.org/b/isbn/9782070368228-L.jpg',
        year: 1949,
        category: 'Science-Fiction',
        available: true,
        totalCopies: 3,
        borrowedCopies: 1,
      },
      {
        id: 'ol82589w',
        title: 'L\'Étranger',
        author: 'Albert Camus',
        description: 'Un roman existentialiste sur l\'absurdité de la vie.',
        isbn: '9782070360024',
        cover: 'https://covers.openlibrary.org/b/isbn/9782070360024-L.jpg',
        year: 1942,
        category: 'Philosophie',
        available: false,
        totalCopies: 2,
        borrowedCopies: 2,
      },
    ];
    
    return { success: true, data: fallbackBooks };
  },

  // Récupérer un livre par ID
  async getBookById(id) {
    try {
      // D'abord chercher dans la liste locale
      const result = await this.getAllBooks();
      if (result.success) {
        const book = result.data.find((b) => b.id === id || b.id === String(id));
        if (book) {
          return { success: true, data: book };
        }
      }
      
      // Si pas trouvé localement, essayer de récupérer depuis Open Library
      try {
        const workId = id.startsWith('/works/') ? id : `/works/${id}`;
        const response = await fetch(`${OPEN_LIBRARY_API}${workId}.json`);
        
        if (response.ok) {
          const work = await response.json();
          const formattedBook = formatOpenLibraryBook(work, 0);
          return { success: true, data: formattedBook };
        }
      } catch (apiError) {
        console.error('Erreur API Open Library:', apiError);
      }
      
      return { success: false, error: 'Livre non trouvé' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Rechercher des livres
  async searchBooks(query, filters = {}) {
    try {
      const result = await this.getAllBooks();
      if (result.success) {
        let filteredBooks = result.data;
        
        // Recherche par texte
        if (query && query.trim().length > 0) {
          // Essayer d'abord l'API Open Library pour une recherche en temps réel
          try {
            const searchUrl = `${OPEN_LIBRARY_API}/search.json?q=${encodeURIComponent(query)}&language=fre&limit=30`;
            const response = await fetch(searchUrl);
            
            if (response.ok) {
              const data = await response.json();
              if (data.docs && Array.isArray(data.docs) && data.docs.length > 0) {
                const apiBooks = data.docs.map((book, index) => formatOpenLibraryBook(book, index));
                filteredBooks = apiBooks;
              }
            }
          } catch (apiError) {
            console.error('Erreur recherche API:', apiError);
            // Fallback sur recherche locale
            const lowerQuery = query.toLowerCase();
            filteredBooks = filteredBooks.filter(
              (book) =>
                (book.title && book.title.toLowerCase().includes(lowerQuery)) ||
                (book.author && book.author.toLowerCase().includes(lowerQuery)) ||
                (book.isbn && String(book.isbn).toLowerCase().includes(lowerQuery)) ||
                (book.category && book.category.toLowerCase().includes(lowerQuery))
            );
          }
        } else if (query && query.trim().length > 0) {
          // Recherche locale si pas de résultats API
          const lowerQuery = query.toLowerCase();
          filteredBooks = filteredBooks.filter(
            (book) =>
              (book.title && book.title.toLowerCase().includes(lowerQuery)) ||
              (book.author && book.author.toLowerCase().includes(lowerQuery)) ||
              (book.isbn && String(book.isbn).toLowerCase().includes(lowerQuery)) ||
              (book.category && book.category.toLowerCase().includes(lowerQuery))
          );
        }
        
        // Filtre par catégorie
        if (filters.category) {
          filteredBooks = filteredBooks.filter(
            (book) => book.category === filters.category
          );
        }
        
        // Filtre par disponibilité
        if (filters.available !== undefined) {
          filteredBooks = filteredBooks.filter(
            (book) => book.available === filters.available
          );
        }
        
        return { success: true, data: filteredBooks };
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Recherche avancée (alias pour searchBooks avec l'API réelle)
  async searchBooksAdvanced(query = '', filters = {}) {
    return this.searchBooks(query, filters);
  },

  // Obtenir les catégories disponibles
  async getCategories() {
    try {
      const result = await this.getAllBooks();
      if (result.success) {
        const categories = [...new Set(result.data.map((book) => book.category))];
        return { success: true, data: categories };
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

// Service pour les emprunts
export const borrowService = {
  // Emprunter un livre
  async borrowBook(userId, bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const borrowDate = new Date();
        const returnDate = new Date();
        returnDate.setDate(returnDate.getDate() + 14); // 14 jours d'emprunt

        resolve({
          success: true,
          data: {
            id: Date.now(),
            userId,
            bookId,
            borrowDate: borrowDate.toISOString(),
            returnDate: returnDate.toISOString(),
            status: 'borrowed',
          },
        });
      }, 500);
    });
  },

  // Récupérer les emprunts d'un utilisateur
  async getUserBorrows(userId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulation d'emprunts
        resolve({
          success: true,
          data: [
            {
              id: 1,
              userId,
              bookId: 1,
              bookTitle: 'Le Petit Prince',
              borrowDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              returnDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
              status: 'borrowed',
            },
          ],
        });
      }, 500);
    });
  },

  // Retourner un livre
  async returnBook(borrowId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: borrowId, status: 'returned' },
        });
      }, 500);
    });
  },
};

// Service pour les réservations
export const reservationService = {
  // Réserver un livre
  async reserveBook(userId, bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: Date.now(),
            userId,
            bookId,
            reservationDate: new Date().toISOString(),
            status: 'pending',
          },
        });
      }, 500);
    });
  },

  // Récupérer les réservations d'un utilisateur
  async getUserReservations(userId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [],
        });
      }, 500);
    });
  },

  // Annuler une réservation
  async cancelReservation(reservationId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: reservationId, status: 'cancelled' },
        });
      }, 500);
    });
  },
};

// Service pour les favoris
export const favoritesService = {
  // Ajouter aux favoris
  async addToFavorites(userId, bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { userId, bookId, addedAt: new Date().toISOString() },
        });
      }, 300);
    });
  },

  // Retirer des favoris
  async removeFromFavorites(userId, bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { userId, bookId },
        });
      }, 300);
    });
  },

  // Récupérer les favoris d'un utilisateur
  async getUserFavorites(userId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [],
        });
      }, 300);
    });
  },

  // Vérifier si un livre est en favoris
  async isFavorite(userId, bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: false,
        });
      }, 300);
    });
  },
};

// Service pour les notifications
export const notificationsService = {
  // Récupérer les notifications d'un utilisateur
  async getUserNotifications(userId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 1,
              userId,
              type: 'borrow_confirmation',
              title: 'Emprunt confirmé',
              message: 'Votre emprunt de "Le Petit Prince" a été confirmé.',
              date: new Date().toISOString(),
              read: false,
            },
            {
              id: 2,
              userId,
              type: 'return_reminder',
              title: 'Rappel de retour',
              message: 'N\'oubliez pas de retourner "Le Petit Prince" dans 3 jours.',
              date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
              read: false,
            },
          ],
        });
      }, 300);
    });
  },

  // Marquer une notification comme lue
  async markAsRead(notificationId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: notificationId, read: true },
        });
      }, 300);
    });
  },
};

// Service pour l'administration
export const adminService = {
  // Statistiques du tableau de bord
  async getDashboardStats() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            totalBooks: 8,
            borrowedBooks: 5,
            availableBooks: 3,
            activeUsers: 12,
            overdueBooks: 1,
            totalBorrows: 25,
          },
        });
      }, 500);
    });
  },

  // Ajouter un livre
  async addBook(bookData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: Date.now(),
            ...bookData,
            available: true,
            totalCopies: bookData.totalCopies || 1,
            borrowedCopies: 0,
          },
        });
      }, 500);
    });
  },

  // Modifier un livre
  async updateBook(bookId, bookData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: bookId, ...bookData },
        });
      }, 500);
    });
  },

  // Supprimer un livre
  async deleteBook(bookId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: { id: bookId },
        });
      }, 500);
    });
  },

  // Récupérer tous les utilisateurs
  async getAllUsers() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            {
              id: 1,
              name: 'Jean Dupont',
              email: 'jean@example.com',
              role: 'user',
              borrowsCount: 2,
            },
            {
              id: 2,
              name: 'Marie Martin',
              email: 'marie@example.com',
              role: 'user',
              borrowsCount: 1,
            },
          ],
        });
      }, 500);
    });
  },

  // Récupérer tous les emprunts
  async getAllBorrows() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [],
        });
      }, 500);
    });
  },
};

