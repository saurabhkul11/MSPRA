/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Asset, launchCamera } from 'react-native-image-picker';
import Geolocation, { GeoPosition } from '@react-native-community/geolocation';
import { pick, types } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';

import Marker, { ImageFormat, Position } from 'react-native-image-marker';

const COLORS = {
  primary: '#0B4FA3',
  primaryLight: '#E7F0FB',

  background: '#F3F6FA',
  card: '#FFFFFF',

  textPrimary: '#0F172A',
  textSecondary: '#64748B',

  border: '#CBD5E1',

  danger: '#C62828',
  dangerLight: '#FFF1F1',

  infoBackground: '#E8F6FA',
  infoBorder: '#25A7BD',
};

type VisitRecord = {
  id: number;
  week: string;
  taluka: string;
  grampanchayat: string;
  villageVisitCount: number;
  date: string;
  fileName: string;
  fileUri: string;
};

const WeekReportScreen = () => {
  const [selectedWeek, setSelectedWeek] = useState('');
  const [visitDone, setVisitDone] = useState('');
  const [grampanchayat, setGrampanchayat] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [previewRecord, setPreviewRecord] = useState<VisitRecord | null>(null);
  const [villageVisitCount, setVillageVisitCount] = useState('');
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [webLink, setWebLink] = useState('');

  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const [searchText, setSearchText] = useState('');

  const [records] = useState<VisitRecord[]>([
    {
      id: 1,
      week: 'Week 1',
      taluka: 'Madha',
      grampanchayat: 'Anjale',
      villageVisitCount: 3,
      date: '02/12/2026',
      fileName: 'Anjale_Visit_01.jpg',
      fileUri: 'https://picsum.photos/id/1011/900/600',
    },
    {
      id: 2,
      week: 'Week 2',
      taluka: 'Karmala',
      grampanchayat: 'Shelgaon',
      villageVisitCount: 2,
      date: '04/12/2026',
      fileName: 'Shelgaon_Visit_02.jpg',
      fileUri: 'https://picsum.photos/id/1015/900/600',
    },
    {
      id: 3,
      week: 'Week 3',
      taluka: 'Madha',
      grampanchayat: 'Karkamb',
      villageVisitCount: 4,
      date: '06/12/2026',
      fileName: 'Karkamb_Visit_03.jpg',
      fileUri: 'https://picsum.photos/id/1016/900/600',
    },
  ]);
  const [answers, setAnswers] = useState<Record<string, any>>({});

  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');

  const [activeDropdown, setActiveDropdown] = useState<
    'week' | 'visit' | 'village' | null
  >(null);

  const dropdownOptions = {
    week: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    visit: ['हो', 'नाही'],
    village: ['Anjale', 'Karkamb', 'Shelgaon', 'Tembhurni'],
  };

  const handleChooseFile = async () => {
    try {
      const response = await launchCamera({
        mediaType: 'photo',
        cameraType: 'back',
        quality: 0.8,
        saveToPhotos: true,
      });

      if (response.didCancel) return;

      if (response.errorCode) {
        Alert.alert(
          'Camera Error',
          response.errorMessage || 'Unable to open camera',
        );
        return;
      }

      const image = response.assets?.[0];

      if (!image?.uri) {
        Alert.alert('Error', 'Unable to capture image');
        return;
      }

      // Existing geotagging implementation
      const processedImage = await processImageWithLocation(
        image,
        'weeklyVisitPhoto',
        1,
        '1',
        0,
      );

      if (processedImage?.uri) {
        setSelectedFile(processedImage.fileName || 'geotagged_image.jpg');

        setSelectedImageUri(processedImage.uri);

        Alert.alert('Success', 'Geotagged photo captured successfully.');
      }
    } catch (error: any) {
      console.log('Camera error:', error);
      Alert.alert('Error', 'Unable to capture geotagged photo.');
    }
  };
  const getCurrentLocation = (): Promise<GeoPosition> => {
    return new Promise((resolve, reject) => {
      let resolved = false;

      const success = (position: GeoPosition) => {
        if (resolved) return;

        resolved = true;

        console.log('Location received:', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });

        resolve(position);
      };

      const failure = (error: any) => {
        console.log('High accuracy location error:', error);

        Geolocation.getCurrentPosition(
          success,
          fallbackError => {
            console.log('Low accuracy location error:', fallbackError);

            if (!resolved) {
              resolved = true;
              reject(fallbackError);
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 5000,
            maximumAge: 120000,
          },
        );
      };

      Geolocation.getCurrentPosition(success, failure, {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 30000,
      });
    });
  };

  const getAddressFromCoordinates = async (
    latitude: number,
    longitude: number,
  ) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'MSPRA-Mobile-App',
          },
        },
      );

      if (!response.ok) {
        throw new Error('Unable to get address');
      }

      const data = await response.json();

      console.log('Reverse geocode:', data);

      const address = data.address || {};

      const houseNumber = address.house_number || '';
      const road = address.road || address.pedestrian || address.street || '';

      const locality =
        address.suburb || address.neighbourhood || address.locality || '';

      const city =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        '';

      const state = address.state || '';
      const postcode = address.postcode || '';
      const country = address.country || '';

      const fullAddress = [
        houseNumber,
        road,
        locality,
        city,
        state,
        postcode,
        country,
      ]
        .filter(Boolean)
        .join(', ');

      return { fullAddress, city, state, country, postcode };
    } catch (error) {
      console.log('Reverse geocoding error:', error);

      return {
        fullAddress: '',
        city: '',
        state: '',
        country: '',
        postcode: '',
      };
    }
  };

  const processImageWithLocation = async (
    image: Asset,
    elementNo: string,
    questionId: number,
    elementMstId: string,
    tableMstId: number = 0,
  ): Promise<any> => {
    try {
      if (!image.uri) {
        Alert.alert('Error', 'Invalid image');
        return null;
      }

      setIsProcessingImage(true);

      const position = await getCurrentLocation();
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      const accuracy = position.coords.accuracy;

      console.log('Latitude:', latitude);
      console.log('Longitude:', longitude);

      const addressData = await getAddressFromCoordinates(latitude, longitude);

      console.log('Address:', addressData);

      const now = new Date();

      const dateTime = now.toLocaleString('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });

      const locationTitle = [
        addressData.city,
        addressData.state,
        addressData.country,
      ]
        .filter(Boolean)
        .join(', ');

      const geoText =
        `${locationTitle || 'Location'}\n` +
        `${addressData.fullAddress || 'Address unavailable'}\n` +
        `Lat ${latitude.toFixed(6)}°  Long ${longitude.toFixed(6)}°\n` +
        `${dateTime} GMT +05:30`;

      console.log('Geo text:', geoText);

      const markedImage = await Marker.mark({
        backgroundImage: {
          src: image.uri,
          scale: 1,
        },

        watermarks: [
          {
            type: 'image',
            src: require('../assets/images/static-map-thumbnail.png'),
            scale: 0.6,
            alpha: 1,
            position: {
              position: Position.bottomLeft,
              X: 25,
              Y: 40,
            },
          },

          {
            type: 'text',
            text: geoText,
            position: {
              position: Position.bottomLeft,
              X: 150, // Place details beside map
              Y: 40,
            },
            style: {
              color: '#FFFFFF',
              fontSize: 18,
              bold: true,
              textAlign: 'center',
              textBackgroundStyle: {
                color: '#070707b0',
                paddingX: 12,
                paddingY: 8,
                cornerRadius: {
                  topLeft: { x: 6, y: 6 },
                  topRight: { x: 6, y: 6 },
                  bottomLeft: { x: 6, y: 6 },
                  bottomRight: { x: 6, y: 6 },
                },
              },
            },
          },
          {
            type: 'text',
            text: '📍 GPS Map Camera',
            position: {
              position: Position.bottomLeft,
              X: 500,
              Y: 140,
            },
            style: {
              color: '#FFFFFF',
              fontSize: 18,
              bold: true,
              textAlign: 'right',
              textBackgroundStyle: {
                color: '#070707b0',
                paddingX: 10,
                paddingY: 5,
              },
            },
          },
        ],

        filename: `geotag_${Date.now()}`,
        saveFormat: ImageFormat.jpg,
        quality: 90,
      });

      console.log('Marked image:', markedImage);

      if (!markedImage?.uri) {
        throw new Error('Unable to generate marked image');
      }

      let processedUri = markedImage.uri;

      if (
        processedUri &&
        !processedUri.startsWith('file://') &&
        (processedUri.startsWith('/data/') ||
          processedUri.startsWith('/storage/'))
      ) {
        processedUri = `file://${processedUri}`;
      }

      console.log('Final image URI:', processedUri);

      const fileName = image.fileName || `geotagged_${Date.now()}.jpg`;

      const processedImage = {
        ...image,
        uri: processedUri,
        fileName,
        type: 'image/jpeg',
        latitude,
        longitude,
        accuracy,
        address: addressData.fullAddress,
        city: addressData.city,
        state: addressData.state,
        country: addressData.country,
      };

      const geoTaggedFile = {
        uri: processedUri,
        name: fileName,
        type: 'image/jpeg',
        FileSize: image.fileSize || 0,
        FormNoVal: 7,
        ElementMasterId: elementMstId,
        QuestionId: questionId,
        TableMstID: tableMstId,
        Latitude: latitude,
        Longitude: longitude,
        Accuracy: accuracy,
        Address: addressData.fullAddress,
        City: addressData.city,
        State: addressData.state,
        Country: addressData.country,
      };

      setAnswers(prev => ({
        ...prev,

        [elementNo]: {
          ...(typeof prev[elementNo] === 'object' ? prev[elementNo] : {}),

          files: [geoTaggedFile],
          FormNoVal: 7,
          ElementMasterId: elementMstId,
          QuestionId: questionId,
          TableMstID: tableMstId,
        },
      }));

      console.log('Processed image:', processedImage);

      return processedImage;
    } catch (error: any) {
      console.log('Geo-tagging error:', error);

      Alert.alert('Error', error?.message || 'Unable to process image.');

      return null;
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSubmit = () => {
    if (!selectedWeek) {
      Alert.alert('सूचना', 'कृपया आठवडा निवडा.');
      return;
    }

    if (!visitDone) {
      Alert.alert('सूचना', 'या आठवड्यात गावाला भेट दिली आहे का ते निवडा.');
      return;
    }

    if (!grampanchayat) {
      Alert.alert('सूचना', 'कृपया ग्रामपंचायत निवडा.');
      return;
    }

    if (!selectedFile) {
      Alert.alert('सूचना', 'कृपया फोटो अपलोड करा.');
      return;
    }

    if (!villageVisitCount.trim()) {
      Alert.alert('सूचना', 'गाव भेटींची संख्या प्रविष्ट करा.');
      return;
    }

    console.log({
      selectedWeek,
      visitDone,
      grampanchayat,
      villageVisitCount,
      webLink,
      selectedFile,
    });

    // API call here

    Alert.alert('यशस्वी', 'माहिती यशस्वीरित्या जतन झाली.');
  };

  const handleClear = () => {
    setSelectedWeek('');
    setVisitDone('');
    setGrampanchayat('');
    setVillageVisitCount('');
    setWebLink('');
    setSelectedFile(null);
    setSelectedImageUri(null);
    setAnswers({});
  };

  const renderDropdown = (
    type: 'week' | 'visit' | 'village',
    value: string,
    placeholder: string,
    onSelect: (value: string) => void,
  ) => (
    <View>
      <TouchableOpacity
        style={styles.selectBox}
        onPress={() => setActiveDropdown(activeDropdown === type ? null : type)}
      >
        <Text style={value ? styles.selectValue : styles.placeholderText}>
          {value || placeholder}
        </Text>

        <Icon
          name={activeDropdown === type ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={COLORS.textSecondary}
        />
      </TouchableOpacity>

      {activeDropdown === type && (
        <View style={styles.dropdownList}>
          {dropdownOptions[type].map(option => (
            <TouchableOpacity
              key={option}
              style={styles.dropdownOption}
              onPress={() => {
                onSelect(option);
                setActiveDropdown(null);
              }}
            >
              <Text style={styles.selectValue}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const filteredRecords = useMemo(() => {
    if (!searchText.trim()) return records;

    const search = searchText.toLowerCase();

    return records.filter(
      item =>
        item.week.toLowerCase().includes(search) ||
        item.taluka.toLowerCase().includes(search) ||
        item.grampanchayat.toLowerCase().includes(search) ||
        item.fileName.toLowerCase().includes(search),
    );
  }, [records, searchText]);

  const renderRecord = ({ item }: { item: VisitRecord }) => {
    return (
      <View style={styles.recordCard}>
        <View style={styles.recordHeader}>
          <View>
            <Text style={styles.recordTitle}>{item.week}</Text>

            <Text style={styles.recordSubTitle}>Weekly Visit</Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{item.villageVisitCount}</Text>
          </View>
        </View>

        <View style={styles.recordDivider} />

        <View style={styles.recordRow}>
          <Text style={styles.recordLabel}>Village Visit Count</Text>

          <Text style={styles.recordValue}>{item.villageVisitCount}</Text>
        </View>

        <View style={styles.recordRow}>
          <Text style={styles.recordLabel}>File URI</Text>

          <Text style={[styles.recordValue, styles.linkText]}>
            {item.fileUri || '-'}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.viewButton}>
            <Icon name="eye-outline" size={18} color={COLORS.primary} />

            <Text style={styles.viewButtonText}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>साप्ताहिक गाव भेट</Text>

            <Text style={styles.headerSubtitle}>
              आठवड्यात केलेल्या गावभेटींचा तपशील भरा
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>गावभेट तपशील</Text>

            <Text style={styles.label}>
              आठवडा निवडा
              <Text style={styles.required}> *</Text>
            </Text>

            {renderDropdown(
              'week',
              selectedWeek,
              'Select Week',
              setSelectedWeek,
            )}

            <Text style={styles.label}>
              या आठवड्यात आपण कोणत्याही गावाला भेट दिली आहे का?
              <Text style={styles.required}> *</Text>
            </Text>

            {renderDropdown(
              'visit',
              visitDone,
              'Select Week visits',
              setVisitDone,
            )}

            <Text style={styles.label}>
              ग्रामपंचायत निवडा
              <Text style={styles.required}> *</Text>
            </Text>

            {renderDropdown(
              'village',
              grampanchayat,
              'Select Grampanchayat',
              setGrampanchayat,
            )}

            <Text style={styles.label}>
              फोटो अपलोड करा
              <Text style={styles.required}> *</Text>
            </Text>

            <TouchableOpacity
              style={styles.fileBox}
              onPress={handleChooseFile}
              disabled={isProcessingImage}
            >
              <View style={styles.fileIconContainer}>
                <Icon name="image-plus" size={22} color={COLORS.primary} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.fileTitle}>
                  {isProcessingImage ? 'Processing image...' : 'फोटो निवडा'}
                </Text>

                <Text style={styles.fileName} numberOfLines={1}>
                  {selectedFile || 'No file chosen'}
                </Text>
              </View>

              {isProcessingImage ? (
                <ActivityIndicator color={COLORS.primary} />
              ) : (
                <Icon name="chevron-right" size={22} color="#94A3B8" />
              )}
            </TouchableOpacity>
            {selectedImageUri && (
              <TouchableOpacity
                style={styles.thumbnailContainer}
                activeOpacity={0.8}
                onPress={() => setIsPreviewVisible(true)}
              >
                <Image
                  source={{ uri: selectedImageUri }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />

                <View style={styles.thumbnailInfo}>
                  <Text style={styles.thumbnailTitle}>Uploaded Photo</Text>
                  <Text style={styles.thumbnailSubtitle}>Tap to preview</Text>
                </View>

                <Icon name="eye-outline" size={22} color={COLORS.primary} />
              </TouchableOpacity>
            )}

            <Text style={styles.label}>
              आठवड्यात भेट दिलेल्या गावांची संख्या
              <Text style={styles.required}> *</Text>
            </Text>

            <View style={styles.inputContainer}>
              <Icon name="counter" size={21} color={COLORS.textSecondary} />

              <TextInput
                value={villageVisitCount}
                onChangeText={setVillageVisitCount}
                style={styles.input}
                placeholder="0"
                keyboardType="number-pad"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <Text style={styles.label}>Weblink</Text>

            <View style={styles.inputContainer}>
              <Icon
                name="link-variant"
                size={21}
                color={COLORS.textSecondary}
              />

              <TextInput
                value={webLink}
                onChangeText={setWebLink}
                style={styles.input}
                placeholder="https://www.example.com"
                autoCapitalize="none"
                keyboardType="url"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
              >
                <Icon name="check" size={19} color="#FFFFFF" />

                <Text style={styles.submitButtonText}>Submit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClear}
              >
                <Icon name="refresh" size={19} color={COLORS.primary} />

                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <Icon
                name="information-outline"
                size={21}
                color={COLORS.primary}
              />

              <Text style={styles.tipTitle}>टीप</Text>
            </View>

            <Text style={styles.tipText}>
              • प्रत्येक गावासाठी केवळ एक फोटो अपलोड करा.
            </Text>

            <Text style={styles.tipText}>
              • एकापेक्षा अधिक फोटो असल्यास ते PDF स्वरूपात एकत्र करून अपलोड
              करा.
            </Text>

            <Text style={styles.tipText}>
              • अपलोड फाईलची कमाल साईज 15 MB आहे.
            </Text>

            <Text style={styles.tipText}>
              • संबंधित गाव निवडा आणि त्यानंतर फोटो अपलोड करा.
            </Text>
          </View>

          <View style={styles.reportSection}>
            <Text style={styles.sectionTitle}>साप्ताहिक भेट नोंदी</Text>

            <View style={styles.searchBox}>
              <Icon name="magnify" size={21} color={COLORS.textSecondary} />

              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                style={styles.searchInput}
                placeholder="Search by Taluka / Grampanchayat"
                placeholderTextColor="#94A3B8"
              />

              {searchText.length > 0 && (
                <TouchableOpacity onPress={() => setSearchText('')}>
                  <Icon name="close-circle" size={20} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {filteredRecords.length > 0 ? (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator>
                  <View>
                    {/* Table Header */}
                    <View style={styles.tableHeader}>
                      <Text style={[styles.tableHeaderText, { width: 75 }]}>
                        Week
                      </Text>

                      <Text style={[styles.tableHeaderText, { width: 95 }]}>
                        Taluka
                      </Text>

                      <Text style={[styles.tableHeaderText, { width: 115 }]}>
                        Grampanchayat
                      </Text>

                      <Text style={[styles.tableHeaderText, { width: 75 }]}>
                        Visits
                      </Text>

                      <Text style={[styles.tableHeaderText, { width: 105 }]}>
                        Date
                      </Text>

                      <Text style={[styles.tableHeaderText, { width: 175 }]}>
                        Uploaded File
                      </Text>
                    </View>

                    {filteredRecords.map(item => (
                      <View key={item.id} style={styles.tableRow}>
                        <Text style={[styles.tableCell, { width: 75 }]}>
                          {item.week}
                        </Text>

                        <Text style={[styles.tableCell, { width: 95 }]}>
                          {item.taluka}
                        </Text>

                        <Text style={[styles.tableCell, { width: 115 }]}>
                          {item.grampanchayat}
                        </Text>

                        <Text style={[styles.tableCell, { width: 75 }]}>
                          {item.villageVisitCount}
                        </Text>

                        <Text style={[styles.tableCell, { width: 105 }]}>
                          {item.date}
                        </Text>

                        <TouchableOpacity
                          style={{ width: 175, justifyContent: 'center' }}
                          onPress={() => setPreviewRecord(item)}
                        >
                          <View style={styles.fileLink}>
                            <Icon
                              name="file-image-outline"
                              size={17}
                              color={COLORS.primary}
                            />

                            <Text style={styles.fileLinkText} numberOfLines={1}>
                              {item.fileName}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </>
            ) : (
              <Text style={styles.noRecordsText}>
                No matching records found
              </Text>
            )}
          </View>
        </ScrollView>
        <Modal
          visible={!!previewRecord}
          transparent
          animationType="fade"
          onRequestClose={() => setPreviewRecord(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.previewModal}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewTitle}>File Preview</Text>

                <TouchableOpacity onPress={() => setPreviewRecord(null)}>
                  <Icon name="close" size={25} color={COLORS.textPrimary} />
                </TouchableOpacity>
              </View>

              {previewRecord && (
                <>
                  <Image
                    source={{ uri: previewRecord.fileUri }}
                    style={styles.previewImage}
                    resizeMode="contain"
                  />

                  <Text style={styles.previewFileName}>
                    {previewRecord.fileName}
                  </Text>

                  <Text style={styles.previewDetails}>
                    Grampanchayat: {previewRecord.grampanchayat}
                  </Text>

                  <Text style={styles.previewDetails}>
                    Taluka: {previewRecord.taluka}
                  </Text>

                  <Text style={styles.previewDetails}>
                    Date: {previewRecord.date}
                  </Text>

                  <TouchableOpacity
                    style={styles.closePreviewButton}
                    onPress={() => setPreviewRecord(null)}
                  >
                    <Text style={styles.closePreviewText}>Close Preview</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>

        <Modal
          visible={isPreviewVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsPreviewVisible(false)}
        >
          <View style={styles.previewOverlay}>
            <View style={styles.previewContainer}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewTitle}>फोटो पूर्वावलोकन</Text>

                <TouchableOpacity onPress={() => setIsPreviewVisible(false)}>
                  <Icon name="close-circle" size={28} color="#64748B" />
                </TouchableOpacity>
              </View>

              {selectedImageUri && (
                <Image
                  source={{ uri: selectedImageUri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              )}

              <Text style={styles.previewFileName} numberOfLines={2}>
                {selectedFile}
              </Text>

              <TouchableOpacity
                style={styles.previewCloseButton}
                onPress={() => setIsPreviewVisible(false)}
              >
                <Text style={styles.previewCloseText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

export default WeekReportScreen;

const styles = StyleSheet.create({
  thumbnailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    marginBottom: 15,
  },

  thumbnailImage: {
    width: 65,
    height: 65,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
  },

  thumbnailInfo: {
    flex: 1,
    marginLeft: 12,
  },

  thumbnailTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },

  thumbnailSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },

  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  previewContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
  },

  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  previewTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },

  previewImage: {
    width: '100%',
    height: 350,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },

  previewFileName: {
    fontSize: 12,
    color: '#475569',
    marginTop: 12,
  },

  previewCloseButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  previewCloseText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },

  tableHeaderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 7,
    borderRightWidth: 1,
    borderRightColor: '#FFFFFF',
  },

  tableRow: {
    flexDirection: 'row',
    minHeight: 58,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },

  tableCell: {
    fontSize: 12,
    color: COLORS.textPrimary,
    paddingHorizontal: 7,
    alignSelf: 'center',
    borderRightWidth: 1,
    borderRightColor: '#CBD5E1',
    height: '100%',
    textAlignVertical: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  previewModal: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
  },

  // previewHeader: {
  //   flexDirection: 'row',
  //   justifyContent: 'space-between',
  //   alignItems: 'center',
  //   marginBottom: 15,
  // },

  // previewTitle: {
  //   fontSize: 17,
  //   fontWeight: '700',
  //   color: COLORS.textPrimary,
  // },

  // previewImage: {
  //   width: '100%',
  //   height: 260,
  //   backgroundColor: '#F1F5F9',
  //   borderRadius: 9,
  // },

  // previewFileName: {
  //   fontSize: 14,
  //   fontWeight: '700',
  //   color: COLORS.primary,
  //   marginTop: 14,
  //   marginBottom: 10,
  // },

  previewDetails: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },

  closePreviewButton: {
    backgroundColor: COLORS.primary,
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  closePreviewText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  fileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 5,
  },

  fileLinkText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  noRecordsText: {
    textAlign: 'center',
    padding: 20,
    color: COLORS.textSecondary,
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    marginTop: -12,
    marginBottom: 18,
    overflow: 'hidden',
    elevation: 3,
  },

  dropdownOption: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },

  headerSubtitle: {
    color: '#DCEAFB',
    fontSize: 13,
    marginTop: 4,
  },

  card: {
    margin: 14,
    backgroundColor: COLORS.card,
    padding: 17,
    borderRadius: 14,

    elevation: 2,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
    lineHeight: 20,
  },

  required: {
    color: '#D32F2F',
  },

  selectBox: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    marginBottom: 18,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    backgroundColor: '#FFFFFF',
  },

  placeholderText: {
    color: '#94A3B8',
    fontSize: 14,
  },

  selectValue: {
    color: COLORS.textPrimary,
    fontSize: 14,
    flex: 1,
  },

  inputContainer: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    marginBottom: 18,

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#FFFFFF',
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    paddingLeft: 10,
    paddingVertical: 0,
  },

  fileBox: {
    minHeight: 65,
    borderWidth: 1,
    borderColor: '#BBD1EB',
    borderRadius: 10,
    backgroundColor: '#F8FBFF',

    paddingHorizontal: 12,
    marginBottom: 18,

    flexDirection: 'row',
    alignItems: 'center',
  },

  fileIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 9,

    backgroundColor: COLORS.primaryLight,

    justifyContent: 'center',
    alignItems: 'center',

    marginRight: 11,
  },

  fileTitle: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },

  fileName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },

  submitButton: {
    flex: 1,
    height: 49,

    backgroundColor: COLORS.primary,
    borderRadius: 9,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: 7,
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  clearButton: {
    flex: 1,
    height: 49,

    borderWidth: 1,
    borderColor: '#B9D3F3',
    backgroundColor: '#F6FAFF',
    borderRadius: 9,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: 7,
  },

  clearButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },

  tipCard: {
    marginHorizontal: 14,
    marginBottom: 14,

    borderRadius: 12,

    backgroundColor: COLORS.infoBackground,

    borderLeftWidth: 4,
    borderLeftColor: COLORS.infoBorder,

    padding: 15,
  },

  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },

  tipTitle: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 15,
  },

  tipText: {
    color: '#355468',
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 3,
  },

  reportSection: {
    marginHorizontal: 14,
    marginBottom: 25,

    padding: 16,

    borderRadius: 14,

    backgroundColor: COLORS.card,

    elevation: 2,
  },

  searchBox: {
    minHeight: 48,

    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,

    backgroundColor: '#F8FAFC',

    paddingHorizontal: 12,

    flexDirection: 'row',
    alignItems: 'center',

    marginBottom: 16,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,

    fontSize: 14,
    color: COLORS.textPrimary,

    paddingVertical: 0,
  },

  recordCard: {
    borderWidth: 1,
    borderColor: '#E2E8F0',

    borderRadius: 11,

    padding: 14,

    marginBottom: 12,

    backgroundColor: '#FFFFFF',
  },

  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  recordTitle: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },

  recordSubTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  countBadge: {
    minWidth: 38,
    height: 32,
    borderRadius: 16,

    backgroundColor: COLORS.primaryLight,

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 10,
  },

  countBadgeText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  recordDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },

  recordRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },

  recordLabel: {
    width: '45%',
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  recordValue: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '500',
  },

  linkText: {
    color: COLORS.primary,
  },

  actionRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  viewButton: {
    minHeight: 38,

    paddingHorizontal: 14,

    borderRadius: 8,

    borderWidth: 1,
    borderColor: '#B9D3F3',

    flexDirection: 'row',
    alignItems: 'center',

    gap: 6,
  },

  viewButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },

  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 10,
  },

  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
});
