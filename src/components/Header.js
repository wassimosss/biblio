import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const Header = ({ title, onLogout }) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  
  // Calculer le padding top pour éviter les conflits avec la barre de statut
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;
  const safeAreaTop = insets?.top || 0;
  const paddingTop = Math.max(safeAreaTop, statusBarHeight) + 10;
  
  const openDrawer = () => {
    try {
      if (navigation) {
        // Essayer d'abord openDrawer (pour Drawer Navigator)
        if (navigation.openDrawer) {
          navigation.openDrawer();
        } 
        // Sinon, essayer de naviguer vers le drawer parent
        else if (navigation.getParent) {
          const parent = navigation.getParent();
          if (parent && parent.openDrawer) {
            parent.openDrawer();
          } else {
            // Essayer de remonter plusieurs niveaux
            let current = navigation;
            for (let i = 0; i < 5; i++) {
              if (current && current.getParent) {
                current = current.getParent();
                if (current && current.openDrawer) {
                  current.openDrawer();
                  break;
                }
              } else {
                break;
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Erreur ouverture drawer:', error);
    }
  };
  
  return (
    <View style={[styles.header, { paddingTop }]}>
      <TouchableOpacity
        onPress={openDrawer}
        style={styles.menuButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
      {onLogout && (
        <TouchableOpacity 
          onPress={onLogout} 
          style={styles.logoutButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      )}
      {!onLogout && <View style={styles.placeholder} />}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    minHeight: 60,
    backgroundColor: '#6200ee',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1000,
  },
  menuButton: {
    padding: 8,
    marginRight: 8,
  },
  menuIcon: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 80,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Header;

