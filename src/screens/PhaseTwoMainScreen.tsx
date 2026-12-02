//import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
//import { RootStackParamList } from '../navigation/AppNavigator';
import React from 'react';
import CustomHeader from '../utils/CustomHeader';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
//import AsyncStorage from "@react-native-async-storage/async-storage";

const menuItems = [
  { id: 1, title: 'सुशासनयुक्त पंचायत', screen: 'Form1', icon: 'bank-outline' },
  { id: 2, title: 'सक्षम पंचायत', screen: 'Form2', icon: 'account-group-outline' },
  { id: 3, title: 'जल समृद्ध, स्वच्छ व हरित गाव', screen: 'Form3', icon: 'water-outline' },
  { id: 4, title: 'मनरेगा व इतर योजनांशी अभिसरण', screen: 'Form4', icon: 'handshake-outline' },
  { id: 5, title: 'गावपातळी वरील संस्था सक्षमीकरण', screen: 'Form5', icon: 'office-building-outline' },
  { id: 6, title: 'उपजीविका विकास, सामाजिक न्याय', screen: 'Form6', icon: 'scale-balance' },
  {
    id: 7,
    title: 'लोकसहभाग व श्रमदान माध्यमातून लोकचळवळ निर्माण करणे',
    screen: 'Form7',
    icon: 'account-voice',
  },
  { id: 8, title: 'नाविन्यपूर्ण उपक्रम', screen: 'Form8', icon: 'lightbulb-on-outline' },
];

type RootStackParamList = {
  PhaseTwoScreen: {
    formNo: number;
  };

};

const PhaseTwoMainScreen = () => {
  type Nav = NativeStackNavigationProp<RootStackParamList>;

  const navigation = useNavigation<Nav>();

  const renderItem = ({ item }: any) => (
  <TouchableOpacity
    style={styles.menuCard}
    onPress={() =>
        navigation.navigate('PhaseTwoScreen', {
          formNo: item.id,
        })
      }
    activeOpacity={0.75}
  >
    <View style={styles.menuIconContainer}>
      <Icon name={item.icon} size={26} color="#0B4FA3" />
    </View>

    <View style={styles.menuTextContainer}>
      <Text style={styles.tabNumber}>प्रश्नावली {item.id}</Text>
      <Text style={styles.tabText}>{item.title}</Text>
    </View>

    <View style={styles.arrowContainer}>
      <Icon name="chevron-right" size={24} color="#64748B" />
    </View>
  </TouchableOpacity>
);

  return (
    <View style={styles.container}>
      <CustomHeader title="पूर्व प्रश्नावली" />

      {/* Tabs */}
      <FlatList
        data={menuItems}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default PhaseTwoMainScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 25,
  },

  menuCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 13,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  menuIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E8F1FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  menuTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  tabNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 5,
    letterSpacing: 0.4,
  },

  tabText: {
    fontSize: 15,
    color: '#0F2942',
    fontWeight: '700',
    lineHeight: 22,
    flexShrink: 1,
  },

  arrowContainer: {
    marginLeft: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
