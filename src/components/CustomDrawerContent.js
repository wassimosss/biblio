import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';

const CustomDrawerContent = ({ navigation }) => {
  const { user, logout, isAdmin } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigation.closeDrawer();
  };

  const menuItems = [
    {
      id: 'home',
      label: '📚 Accueil',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'MainTabs',
        params: { screen: 'Home' },
      }),
    },
    {
      id: 'profile',
      label: '👤 Profil',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'MainTabs',
        params: { screen: 'Profile' },
      }),
    },
    {
      id: 'borrows',
      label: '📖 Mes emprunts',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'Borrows',
      }),
    },
    {
      id: 'favorites',
      label: '❤️ Mes favoris',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'Favorites',
      }),
    },
    {
      id: 'notifications',
      label: '🔔 Notifications',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'Notifications',
      }),
    },
    {
      id: 'search',
      label: '🔍 Recherche avancée',
      navigate: () => navigation.navigate('MainStack', {
        screen: 'AdvancedSearch',
      }),
    },
  ];

  if (isAdmin) {
    menuItems.push(
      {
        id: 'admin',
        label: '⚙️ Tableau de bord Admin',
        navigate: () => navigation.navigate('MainStack', {
          screen: 'MainTabs',
          params: { screen: 'AdminDashboard' },
        }),
      },
      {
        id: 'admin-books',
        label: '📚 Gérer les livres',
        navigate: () => navigation.navigate('MainStack', {
          screen: 'AdminBooks',
        }),
      },
      {
        id: 'admin-users',
        label: '👥 Gérer les utilisateurs',
        navigate: () => navigation.navigate('MainStack', {
          screen: 'AdminUsers',
        }),
      },
      {
        id: 'admin-borrows',
        label: '📖 Gérer les emprunts',
        navigate: () => navigation.navigate('MainStack', {
          screen: 'AdminBorrows',
        }),
      }
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user && user.name && user.name.length > 0
              ? user.name.charAt(0).toUpperCase()
              : 'U'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>
      </View>

      <ScrollView style={styles.menu}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={() => {
              try {
                navigation.closeDrawer();
                // Utiliser setTimeout pour s'assurer que le drawer se ferme avant la navigation
                setTimeout(() => {
                  if (item.navigate) {
                    item.navigate();
                  }
                }, 100);
              } catch (error) {
                console.error('Erreur navigation:', error);
              }
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.menuItemText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutText}>🚪 Déconnexion</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#6200ee',
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  menu: {
    flex: 1,
    paddingTop: 10,
  },
  menuItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CustomDrawerContent;

