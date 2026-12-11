/* eslint-disable react/no-unstable-nested-components */
// /* eslint-disable react/no-unstable-nested-components */
// import React from 'react';
// import {
//   StyleSheet,
// } from 'react-native';

// import {
//   DrawerContentScrollView,
//   DrawerItem,
// } from '@react-navigation/drawer';

// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// const CustomDrawerNew = (props: any) => {
//   const {
//     navigation,
//     handleLogout,
//   } = props;

//   return (
//     <DrawerContentScrollView
//       {...props}
//       contentContainerStyle={drawerStyles.container}>

//       <DrawerItem
//         label="मुख्य स्पर्धा प्रश्नावली"
//         icon={({size}) => (
//           <Icon
//             name="home-outline"
//             size={size}
//             color="#64748B"
//           />
//         )}
//         labelStyle={drawerStyles.drawerLabel}
//         style={drawerStyles.drawerItem}
//         onPress={() => {
//           navigation.navigate('मुख्य स्पर्धा प्रश्नावली');
//           navigation.closeDrawer();
//         }}
//       />

//       <DrawerItem
//         label="पूर्व प्रश्नावली"
//         icon={({size}) => (
//           <Icon
//             name="clipboard-text-outline"
//             size={size}
//             color="#64748B"
//           />
//         )}
//         labelStyle={drawerStyles.drawerLabel}
//         style={drawerStyles.drawerItem}
//         onPress={() => {
//           navigation.navigate('पूर्व प्रश्नावली');
//           navigation.closeDrawer();
//         }}
//       />
//       <DrawerItem
//         label="प्रोफाइल"
//         icon={({size}) => (
//           <Icon
//             name="account-outline"
//             size={size}
//             color="#64748B"
//           />
//         )}
//         labelStyle={drawerStyles.drawerLabel}
//         style={drawerStyles.drawerItem}
//         onPress={() => {
//           navigation.navigate('प्रोफाइल');
//           navigation.closeDrawer();
//         }}
//       />

//       <DrawerItem
//         label="लॉग आऊट"
//         icon={({size}) => (
//           <Icon
//             name="logout"
//             size={size}
//             color="#64748B"
//           />
//         )}
//         labelStyle={drawerStyles.drawerLabel}
//         style={drawerStyles.drawerItem}
//         onPress={() => {
//           navigation.closeDrawer();

//           setTimeout(() => {
//             handleLogout();
//           }, 200);
//         }}
//       />

//     </DrawerContentScrollView>
//   );
// };

// export default CustomDrawerNew;

// const drawerStyles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//     paddingTop: 12,
//   },

//   drawerItem: {
//     borderRadius: 12,
//     marginHorizontal: 12,
//     marginVertical: 3,
//   },

//   drawerLabel: {
//     fontSize: 14,
//     fontWeight: '500',
//     color: '#475569',
//     marginLeft: -8,
//   },
// });


import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  DrawerContentScrollView,
  DrawerItem,
} from '@react-navigation/drawer';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../context/AuthContext';

const CustomDrawerNew = (props: any) => {
const {  username } = useAuth();
  
  const {navigation, handleLogout} = props;

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={drawerStyles.container}
    >
      <LinearGradient
        colors={['#EAF3FF', '#F5F8FF', '#FFFFFF']}
        locations={[0, 0.5, 1]}
        style={drawerStyles.gradientBackground}
      >

        <LinearGradient
          colors={['#91c5f5', '#4597fc', '#93C5FD']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={drawerStyles.header}
        >

          <View style={drawerStyles.logoRow}>
            <Image
              source={require('../assets/images/logo-maha.png')}
              style={drawerStyles.logo}
              resizeMode="contain"
            />

            <View style={drawerStyles.governmentText}>
              <Text style={drawerStyles.departmentText}>
                ग्रामविकास व पंचायत राज विभाग
              </Text>

              <Text style={drawerStyles.governmentTitle}>
                महाराष्ट्र शासन
              </Text>
            </View>
          </View>

          <View style={drawerStyles.welcomeContainer}>
            <Text style={drawerStyles.welcomeText}>
              Welcome,
            </Text>

            <Text style={drawerStyles.userId}>
              {username ?? '111'}
            </Text>

            <Text style={drawerStyles.userRole}>
              ग्रामपंचायत
            </Text>
          </View>

        </LinearGradient>

        {/* Menu */}
        <View style={drawerStyles.menuContainer}>


          {/* Profile */}
          <DrawerItem
            label="माझे प्रोफाइल"
            icon={({size}) => (
              <Icon
                name="account-outline"
                size={size}
                color="#2563EB"
              />
            )}
            labelStyle={drawerStyles.drawerLabel}
            style={drawerStyles.drawerItem}
            onPress={() => {
              navigation.navigate('प्रोफाइल');
              navigation.closeDrawer();
            }}
          />

          {/* Pre Assessment */}
          <DrawerItem
            label="पूर्व-मूल्यांकन प्रश्नावली"
            icon={({size}) => (
              <Icon
                name="clipboard-text-outline"
                size={size}
                color="#2563EB"
              />
            )}
            labelStyle={drawerStyles.drawerLabel}
            style={drawerStyles.drawerItem}
            onPress={() => {
              navigation.navigate('पूर्व-मूल्यांकन प्रश्नावली');
              navigation.closeDrawer();
            }}
          />

          {/* Separator */}
          <View style={drawerStyles.separator} />

          {/* Logout */}
          <DrawerItem
            label="लॉग आऊट"
            icon={({size}) => (
              <Icon
                name="logout"
                size={size}
                color="#DC5252"
              />
            )}
            labelStyle={drawerStyles.logoutLabel}
            style={drawerStyles.logoutItem}
            onPress={() => {
              navigation.closeDrawer();

              setTimeout(() => {
                handleLogout();
              }, 200);
            }}
          />

        </View>
      </LinearGradient>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerNew;

const drawerStyles = StyleSheet.create({

  // Main Background
  container: {
    flexGrow: 1,
    backgroundColor: '#EAF3FF',
  },

  gradientBackground: {
    flex: 1,
    minHeight: '100%',
    paddingTop: 0,
  },

  // Header
  header: {
    paddingHorizontal: 18,
    paddingTop: 25,
    paddingBottom: 25,
    borderRadius: 18,
    //borderBottomLeftRadius: 28,
    //borderBottomRightRadius: 28,
    elevation: 5,
    shadowColor: '#2563EB',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  logo: {
    width: 48,
    height: 48,
  },

  governmentText: {
    flex: 1,
    alignItems: 'center',
    marginRight: 42,
  },

  departmentText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },

  governmentTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
    //marginTop: 3,
  },

  // User Details
  welcomeContainer: {
    alignItems: 'center',
    paddingTop: 10,
  },

  welcomeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  userId: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  userRole: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 3,
  },

  // Menu
  menuContainer: {
    paddingTop: 10,
    paddingHorizontal: 8,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7890AC',
    marginLeft: 18,
    marginBottom: 12,
    letterSpacing: 1,
  },

  drawerItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    //marginHorizontal: 8,
    marginVertical: 5,
    elevation: 2,
    shadowColor: '#64748B',
    shadowOpacity: 0.07,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2},
  },

  drawerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginLeft: -8,
  },

  separator: {
    height: 1,
    backgroundColor: '#DCE6F2',
    marginHorizontal: 10,
    marginVertical: 18,
  },

  // Logout
  logoutItem: {
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    //marginHorizontal: 8,
    marginVertical: 5,
  },

  logoutLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DC5252',
    marginLeft: -8,
  },

  // Footer
  footer: {
    marginTop: 'auto',
    paddingVertical: 25,
    alignItems: 'center',
  },

  footerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#315B8D',
  },

  footerSubtext: {
    fontSize: 10,
    color: '#8295AC',
    marginTop: 5,
  },

});



