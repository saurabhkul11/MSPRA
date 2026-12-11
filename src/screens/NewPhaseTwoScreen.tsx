/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/self-closing-comp */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';
import Pdf from 'react-native-pdf';

import CustomAlert, { AlertType } from '../utils/CustomAlert';
import DateTimePicker from '@react-native-community/datetimepicker';
import { API_BASE_URL } from '../utils/api';
import { Asset, launchCamera } from 'react-native-image-picker';
import Geolocation, { GeoPosition } from '@react-native-community/geolocation';
import { pick, types } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';

import Marker, { ImageFormat, Position } from 'react-native-image-marker';

interface QuestionItem {
  srNo: number;
  questionID: string;
  questionName: string;
  ansSum: string;
  isFromFinalSubmitFlag: string;
  formName: string;
  tooltip: string;
  formNo: string;
  lgdCode: string;
  panchayatUserId: string;
  currentUserID: string;
  peoplegrade: string;
  totalMarks: string;
  totalOutOfMarks: string;
  percentage: string;
  panchayatUserTalukaName: string;
  panchayatUserDistrictName: string;
  panchayatName: string;
}

const COLORS = {
  primary: '#0B63B6',
  primaryDark: '#084A8A',
  primaryLight: '#E6F1FB',
  completed: '#63B65D',
  background: '#F3F5F7',
  card: '#FFFFFF',
  textPrimary: '#202A33',
  textSecondary: '#687683',
  textMuted: '#8A959E',
  border: '#CDD6DE',
  inputBackground: '#FFFFFF',
  disabledBackground: '#EFF2F4',
  danger: '#D64545',
  dangerLight: '#FCEAEA',
  warning: '#A76500',
  warningLight: '#FFF3DD',
};
interface Step {
  srNo: number;
  questionID: number;
  anssum: number;
}

const NewPhaseTwoScreen = ({ route, navigation }: any) => {
  const { token, username, userID } = useAuth();

  const { logout } = useAuth();

  const villageName = '191907';
  const villageId = 15629;
  const { formNo } = route.params;
  const [questionList, setQuestionList] = useState<QuestionItem[]>([]);
  const [activeForm, setActiveForm] = useState(1);
  const [loading, setLoading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [steps, setSteps] = useState<Step[]>([]);
  const [elementValues, setElementValues] = useState<any[]>([]);
  const [questionDetails, setQuestionDetails] = useState<any[]>([]);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [bdoElementValues, setBdoElementValues] = useState<any[]>([]);
  const [tableInputHeights, setTableInputHeights] = useState<{
    [key: string]: number;
  }>({});
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewFileName, setPreviewFileName] = useState('');
  const [isPdf, setIsPdf] = useState(false);
  const [isImage, setIsImage] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('info');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [tableCellValues, setTableCellValues] = useState<{
    [key: string]: string;
  }>({});

  const [answers, setAnswers] = useState<Record<string, any>>({});

  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');

  const [tableImages, setTableImages] = useState<
    Record<
      string,
      {
        before: any[];
        after: any[];
      }
    >
  >({});

  const [expanded211Month, setExpanded211Month] = useState<string | null>(null);

  const [selected211ActivityByMonth, setSelected211ActivityByMonth] = useState<{
    [key: string]: string;
  }>({});

  const [table211Values, setTable211Values] = useState<{
    [key: string]: string;
  }>({});

  const [accordian211Data, setAccordian211Data] = useState<{
    [key: string]: any[];
  }>({});

  const [loading211Table, setLoading211Table] = useState<{
    [key: string]: boolean;
  }>({});

  const [table211Files, setTable211Files] = useState<{
    [key: string]: any;
  }>({});
  const [datePicker211Cell, setDatePicker211Cell] = useState<string | null>(
    null,
  );
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const menuItems = [
    { id: 1, title: 'Version 2 - 1) सुशासनयुक्त पंचायत (Good Governance )' },
    { id: 2, title: 'Version 2 - 2) सक्षम पंचायत (स्वनिधी व लोकवर्गणी)' },
    {
      id: 3,
      title: 'Version 2 - 3) जल समृध्द, स्वच्छ व हरित गाव (Climate Action)',
    },
    {
      id: 4,
      title:
        'Version 2 - 4) विकसित भारत-रोजगार आजीविका हमी मिशन (ग्रामीण योजना) व इतर योजनांशी अभिसरण',
    },
    { id: 5, title: 'Version 2 - 5) गावपातळी वरील संस्था सक्षमीकरण' },
    { id: 6, title: 'Version 2 - 6) उपजिविका विकास,सामाजिक न्याय' },
    {
      id: 7,
      title:
        'Version 2 - 7) लोकसहभाग व श्रमदान माध्यमातून लोकचळवळ निर्माण करणे',
    },
    { id: 8, title: 'Version 2 - 8) नाविन्यपूर्ण उपक्रम ( उद्दिष्ट ५)' },
  ];

  const selectedMenuItem = menuItems.find(item => item.id === Number(formNo));

  const getTableCellKey = (cell: any) => {
    return `${cell?.tableMstId}_${cell?.rdTableRowsNum}_${cell?.rdTableColumnsNum}`;
  };

  const updateTableCellValue = (cell: any, value: string) => {
    const key = getTableCellKey(cell);

    setTableCellValues(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  useEffect(() => {
    if (userID && token) {
      getFormDetails();
    }
  }, [userID, token]);

  useEffect(() => {
    if (questionDetails?.length > 0) {
      fetchElementValues().then(values => {
        setElementValues(values);
      });
    }
  }, [questionDetails]);

  const safeJsonParse = (text: string) => {
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  };

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const handleCancelLogout = () => {
    setLogoutModalVisible(false);
  };

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await logout();
  };

  const getFormDetails = async () => {
    try {
      setLoading(true);

      const url = `${API_BASE_URL}/PreAssesmentV2/GetFormDetails`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          FormNo: String(formNo),
          RoleID: '1',
          CurrentUserID: userID,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      console.log('FORM List Response:', result);

      if (result?.responseCode === 2000) {
        setQuestionList(result.items || []);
        if (result.items?.length > 0) {
          setActiveForm(1);
        }

        const stepsArray: Step[] = result.items.map((item: any) => ({
          srNo: item.srNo,
          questionID: Number(item.questionID),
          anssum: Number(item.ansSum) || 0,
        }));

        setSteps(stepsArray);

        if (stepsArray.length > 0) {
          setActiveStepIndex(0);
          setActiveForm(1);

          console.log('Passing Question ID:', stepsArray[0].questionID);

          fetchQuestionById(stepsArray[0].questionID);
        }
      } else {
        Alert.alert(
          'Error',
          result?.responseMessage || 'Unable to fetch question list',
        );
      }
    } catch (error) {
      console.error('Get FORM Question List Error:', error);
      Alert.alert('Error', 'Something went wrong while fetching questions.');
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestionById = async (questionId: number) => {
    if (!questionId || isNaN(questionId)) {
      console.log('Invalid Question ID:', questionId);
      return;
    }
    setLoadingDetails(true);

    try {
      const requestBody = {
        QuesionID: String(questionId),
        CurrentUseriD: userID,
        FormNo: String(formNo),
        RoleID: '1',
      };

      console.log('➡️ Request Body:', requestBody);

      const url = `${API_BASE_URL}/PreAssesmentV2/GetFormQuestion`;

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log('⬅️ Response Status:', res.status);

      const raw = await res.text();
      const data = safeJsonParse(raw);
      console.log('🚀 fetchQuestionById called', data);

      if (data?.responseCode === 2000 && Array.isArray(data.items)) {
        setQuestionDetails(data.items);
      } else {
        setQuestionDetails([]);

        Alert.alert(
          'No Records',
          data?.responseMessage || 'No question records found.',
        );
      }
    } catch (err) {
      console.error('Error fetchQuestionById:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const fetchElementValues = async () => {
    try {
      setLoadingDetails(true);
      if (!questionDetails || questionDetails.length === 0) {
        return;
      }

      console.log('token:', token);

      const uniqueElements = questionDetails.filter(
        (item: any, index: number, self: any[]) =>
          index ===
          self.findIndex(
            (x: any) =>
              String(x.elementmstid) === String(item.elementmstid) &&
              String(x.rdFormElementId) === String(item.rdFormElementId) &&
              String(x.rdFormQuestionID) === String(item.rdFormQuestionID) &&
              String(x.tableMstID || 0) === String(item.tableMstID || 0),
          ),
      );

      const body = questionDetails.map((item: any) => {
        const tableMstID = String(item.tableMstId || 0);
        const questionId = String(item.rdFormQuestionID);
        const currentFormNo = String(formNo);

        const isForm7Or8TableQuestion =
          (currentFormNo === '7' || currentFormNo === '8') &&
          questionId === '1' &&
          tableMstID !== '0';

        const elementId =
          tableMstID !== '0'
            ? String(item.rdTableElementId)
            : String(item.rdFormElementId);

        return {
          ElementMasterId: String(item.elementmstid),
          ElementId: elementId,
          QuestionId: questionId,
          FormNo: currentFormNo,
          TableMstID: tableMstID,
          RoleID: '1',
          CurrentUseriD: String(userID),
        };
      });

      const url = `${API_BASE_URL}/PreAssesmentV2/GetFormsAllElements`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      const data = result?.data || [];
      setBdoElementValues(data);

      console.log(
        'GetFormsAllElements RESPONSE:',
        JSON.stringify(result, null, 2),
      );

      return result?.data || [];
    } catch (error) {
      console.error('GetFormsAllElements Error:', error);
      setBdoElementValues([]);
      return [];
    } finally {
      setLoadingDetails(false);
    }
  };

  const fetchAccordianForm = async (
    questionId: string,
    elementMasterId: string,
  ) => {
    try {
      setLoading211Table(prev => ({
        ...prev,
        [elementMasterId]: true,
      }));

      const body = {
        QuestionId: String(questionId),
        FormNoVal: '7',
        ElementMasterId: String(elementMasterId),
        RoleID: '1',
        CurrentUseriD: String(userID),
      };

      console.log('LoadAccordianForm REQUEST:', body);

      const url = `${API_BASE_URL}/PreAssesmentV2/LoadAccordianForm`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      console.log(
        'LoadAccordianForm RESPONSE:',
        JSON.stringify(result, null, 2),
      );

      if (result?.responseCode === 0) {
        const data = result?.items || [];

        setAccordian211Data(prev => ({
          ...prev,
          [elementMasterId]: data,
        }));

        setTable211Values(prev => {
          const updated = { ...prev };

          data.forEach((field: any) => {
            if (
              field.rdtblElementVal !== null &&
              field.rdtblElementVal !== undefined
            ) {
              updated[String(field.rdTableMasterID)] = String(
                field.rdtblElementVal,
              );
            }
          });

          return updated;
        });
      } else {
        setAccordian211Data(prev => ({
          ...prev,
          [elementMasterId]: [],
        }));

        Alert.alert(
          'Error',
          result?.responseMessage || 'Unable to load table details.',
        );
      }
    } catch (error: any) {
      console.log('LoadAccordianForm ERROR:', error);

      Alert.alert(
        'Error',
        'Something went wrong while loading the weekly table.',
      );
    } finally {
      setLoading211Table(prev => ({
        ...prev,
        [elementMasterId]: false,
      }));
    }
  };

  const readFileAsBase64 = async (file: any) => {
    if (!file) {
      throw new Error('File object is missing');
    }

    let filePath = file.uri || file.path || file.fileCopyUri || '';

    if (!filePath) {
      console.log('❌ Invalid file object:', file);
      throw new Error('File path not found');
    }
    if (filePath.startsWith('content://')) {
      const destPath = `${RNFS.TemporaryDirectoryPath}/${
        file.name || 'temp_file'
      }`;
      await RNFS.copyFile(filePath, destPath);
      filePath = destPath;
    }

    const base64 = await RNFS.readFile(filePath, 'base64');
    return base64;
  };

  const openImagePreview = (image: any) => {
    if (!image?.uri) {
      console.log('Invalid preview image:', image);
      return;
    }

    let imageUri = image.uri;

    if (imageUri.startsWith('/data/') || imageUri.startsWith('/storage/')) {
      imageUri = `file://${imageUri}`;
    }
    console.log('Opening preview:', imageUri);

    setPreviewImage(imageUri);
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

  // const processImageWithLocation = async (
  //   image: Asset,
  //   elementNo: string,
  //   questionId: number,
  //   elementMstId: string,
  //   tableMstId: number = 0,
  // ): Promise<any> => {
  //   try {
  //     if (!image.uri) {
  //       Alert.alert('Error', 'Invalid image');
  //       return null;
  //     }

  //     setIsProcessingImage(true);
  //     //setProcessingMessage('Loading ...............');

  //     const position = await getCurrentLocation();
  //     const latitude = position.coords.latitude;
  //     const longitude = position.coords.longitude;
  //     const accuracy = position.coords.accuracy;

  //     console.log('Latitude:', latitude);
  //     console.log('Longitude:', longitude);

  //     const addressData = await getAddressFromCoordinates(latitude, longitude);

  //     console.log('Address:', addressData);
  //     const now = new Date();

  //     const dateTime = now.toLocaleString('en-IN', {
  //       weekday: 'long',
  //       day: '2-digit',
  //       month: '2-digit',
  //       year: 'numeric',
  //       hour: '2-digit',
  //       minute: '2-digit',
  //       second: '2-digit',
  //       hour12: true,
  //     });

  //     const locationTitle = [
  //       addressData.city,
  //       addressData.state,
  //       addressData.country,
  //     ]
  //       .filter(Boolean)
  //       .join(', ');

  //     const geoText =
  //       `${locationTitle || 'Location'}\n` +
  //       `${addressData.fullAddress || 'Address unavailable'}\n` +
  //       `Lat ${latitude.toFixed(6)}°  Long ${longitude.toFixed(6)}°\n` +
  //       `${dateTime} GMT +05:30`;

  //     console.log('Geo text:', geoText);

  //     const markedImage = await Marker.markText({
  //       backgroundImage: {
  //         src: image.uri,
  //         scale: 1,
  //       },

  //       watermarkTexts: [
  //         {
  //           text: geoText,

  //           position: {
  //             position: Position.bottomLeft,
  //             X: 25,
  //             Y: 25,
  //           },

  //           style: {
  //             color: '#000',
  //             fontSize: 24,
  //             bold: true,
  //             textAlign: 'left',
  //             // BLACK GPS CAMERA CARD
  //             textBackgroundStyle: {
  //               color: '#DD000000',

  //               paddingX: 22,
  //               paddingY: 18,

  //               cornerRadius: {
  //                 topLeft: {
  //                   x: 20,
  //                   y: 20,
  //                 },

  //                 topRight: {
  //                   x: 20,
  //                   y: 20,
  //                 },

  //                 bottomLeft: {
  //                   x: 20,
  //                   y: 20,
  //                 },

  //                 bottomRight: {
  //                   x: 20,
  //                   y: 20,
  //                 },
  //               },
  //             },
  //           },
  //         },
  //       ],

  //       filename: `geotag_${Date.now()}`,

  //       saveFormat: ImageFormat.jpg,

  //       quality: 90,
  //     });

  //     console.log('Marked image:', markedImage);

  //     if (!markedImage?.uri) {
  //       throw new Error('Unable to generate marked image');
  //     }
  //     let processedUri = markedImage.uri;

  //     if (
  //       processedUri &&
  //       !processedUri.startsWith('file://') &&
  //       (processedUri.startsWith('/data/') ||
  //         processedUri.startsWith('/storage/'))
  //     ) {
  //       processedUri = `file://${processedUri}`;
  //     }

  //     console.log('Final image URI:', processedUri);

  //     const fileName = image.fileName || `geotagged_${Date.now()}.jpg`;
  //     const processedImage = {
  //       ...image,
  //       // uri: markedImage.uri,
  //       uri: processedUri,
  //       fileName,
  //       type: 'image/jpeg',
  //       latitude,
  //       longitude,
  //       accuracy,
  //       address: addressData.fullAddress,
  //       city: addressData.city,
  //       state: addressData.state,
  //       country: addressData.country,
  //     };

  //     const geoTaggedFile = {
  //       //uri: markedImage.uri,
  //       uri: processedUri,
  //       name: fileName,
  //       type: 'image/jpeg',
  //       FileSize: image.fileSize || 0,
  //       FormNoVal: 7,
  //       ElementMasterId: elementMstId,
  //       QuestionId: questionId,
  //       TableMstID: tableMstId,
  //       Latitude: latitude,
  //       Longitude: longitude,
  //       Accuracy: accuracy,
  //       Address: addressData.fullAddress,
  //       City: addressData.city,
  //       State: addressData.state,
  //       Country: addressData.country,
  //     };

  //     setAnswers(prev => ({
  //       ...prev,

  //       [elementNo]: {
  //         ...(typeof prev[elementNo] === 'object' ? prev[elementNo] : {}),

  //         files: [geoTaggedFile],
  //         FormNoVal: 7,
  //         ElementMasterId: elementMstId,
  //         QuestionId: questionId,
  //         TableMstID: tableMstId,
  //       },
  //     }));

  //     console.log('Processed image:', processedImage);

  //     return processedImage;
  //   } catch (error: any) {
  //     console.log('Geo-tagging error:', error);

  //     Alert.alert('Error', error?.message || 'Unable to process image.');

  //     return null;
  //   } finally {
  //     setIsProcessingImage(false);
  //     //setProcessingMessage('');
  //   }
  // };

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

  const handlePreview = () => {
    navigation.navigate('PhaseTwoPreviewScreen', {
      villageId: villageId,
      villageName: villageName,
      formNo: route.params?.formNo,
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const getDropdownPayload = (questionId: string) => {
    return questionDetails
      .filter((item: any) => Number(item.rdFormElementId) === 2)
      .map((item: any) => {
        const bdoValue = bdoElementValues.find(
          x =>
            String(x.elementMasterId) === String(item.elementmstid) &&
            x.chkID === undefined,
        );

        let value = bdoValue?.value;
        if (
          value === undefined ||
          value === null ||
          String(value).trim() === ''
        ) {
          const dropDownList =
            bdoValue?.dropDownList || item.apiValue?.dropDownList || [];

          const initialSelectedOption = dropDownList.find(
            (option: any) =>
              option.ddVal !== null &&
              option.ddVal !== undefined &&
              String(option.ddVal).trim() !== '',
          );

          value = initialSelectedOption?.ddId ?? '';
        }

        return {
          FormNoVal: String(formNo),
          QuestionId: String(questionId),
          ElementMasterId: String(item.elementmstid),
          TableMstID: '',
          dropdownValue: String(value),
          IsFromMobileApp: '1',
        };
      });
  };

  const getCheckboxPayload = (questionId: string) => {
    const payload = bdoElementValues
      .filter((item: any) => item.chkID !== undefined && item.chkID !== null)
      .map((item: any) => ({
        FormNoVal: String(formNo),
        ElementMasterId: String(item.elementMasterId),
        QuestionId: String(questionId),
        ChkID: String(item.chkID),
        Value: String(item.chkVal),
        IsFromMobileApp: '1',
      }));

    console.log('FINAL CHECKBOX PAYLOAD:', JSON.stringify(payload, null, 2));

    return payload;
  };

  const getDatePayload = (questionId: string) => {
    if (String(formNo) === '7' && String(questionId) === '1') {
      const payload: any[] = [];

      questionDetails
        .filter(
          (item: any) =>
            Number(item.rdFormElementId) === 9 &&
            String(item.rdFormQuestionID) === '1',
        )
        .forEach((monthItem: any) => {
          const elementMasterId = String(monthItem.elementmstid);

          const tableData = accordian211Data[elementMasterId] || [];

          tableData.forEach((field: any) => {
            if (Number(field.rdtblInputType) !== 7) return;

            const masterId = String(field.rdTableMasterID);

            const value =
              table211Values[masterId] ?? field.rdtblElementVal ?? '';

            payload.push({
              FormNoVal: '7',
              ElementMasterId: elementMasterId,
              QuestionId: '1',
              dateValue: String(formatDate(value) || 'dd-mm-yyyy'),
              TableMstID: String(field.rdTableMasterID ?? '0'),
              IsFromMobileApp: '1',
            });
          });
        });

      return payload;
    }

    return [];
  };

  const getRadioPayload = (questionId: string) => {
    if (String(formNo) === '7' && String(questionId) === '1') {
      const monthItems = questionDetails.filter(
        (item: any) =>
          Number(item.rdFormElementId) === 9 &&
          String(item.rdFormQuestionID) === '1',
      );

      return monthItems.map((item: any) => {
        const elementMasterId = String(item.elementmstid);

        const selectedActivity =
          selected211ActivityByMonth[elementMasterId] || '';

        return {
          FormNoVal: '7',
          ElementMasterId: elementMasterId,
          QuestionId: '1',
          radioValue: selectedActivity !== '' ? '1' : '0',
          IsFromMobileApp: '1',
          TableMstID: '',
        };
      });
    }

    return [];
  };

  const getDocumentPayload = async () => {
    const documentPayload: any[] = [];

    const documentItems = questionDetails.filter(
      (item: any) => Number(item.rdFormElementId) === 4,
    );

    for (const item of documentItems) {
      const questionId = String(item.rdFormQuestionID ?? '');
      const elementNo = String(item.rdFormElementNo);
      const elementMstId = String(item.elementmstid);

      const tableMstId = String(item.tableMstId ?? 0);
      const answerKey = `${questionId}_${elementNo}_${elementMstId}_${tableMstId}`;

      const selectedFile = answers?.[answerKey]?.files?.[0];

      if (!selectedFile) continue;

      const currentFormNo = String(formNo);
      const elementMasterId = String(item.elementmstid ?? '');
      const fileName = selectedFile.name || '';

      const filePath =
        `Form${currentFormNo}/${username}/` +
        `${questionId}_${elementMasterId}_${tableMstId}_${fileName}`;

      const fileContent = await readFileAsBase64(selectedFile);

      documentPayload.push({
        FormNoVal: currentFormNo,
        ElementMasterId: elementMasterId,
        QuestionId: questionId,
        FileName: fileName,
        FileSize: String(selectedFile.size ?? 0),
        FilePath: filePath,
        FileContent: fileContent,
        FileType: selectedFile.type || '',
        IsFromMobileApp: '1',
        TableMstID: tableMstId,
      });
    }

    return documentPayload;
  };

  const gettableDocumentPayload = async (questionId?: string) => {
    const documentPayload: any[] = [];

    // SPECIAL CASE: FORM 7, QUESTION 1
    if (String(formNo) === '7' && String(questionId) === '1') {
      const monthItems = questionDetails.filter(
        (item: any) =>
          Number(item.rdFormElementId) === 9 &&
          String(item.rdFormQuestionID) === '1',
      );

      for (const monthItem of monthItems) {
        const elementMasterId = String(monthItem.elementmstid);

        const tableData = accordian211Data[elementMasterId] || [];

        for (const field of tableData) {
          if (Number(field.rdtblInputType) !== 4) continue;

          const masterId = String(field.rdTableMasterID);

          const selectedFile = table211Files[masterId];

          if (!selectedFile) continue;

          const tableMstID = String(
            field.rdtblTableMstID ?? field.tableMstId ?? field.TableMstID ?? '',
          );

          const fileName = selectedFile.name || '';

          const fileContent = await readFileAsBase64(selectedFile);

          documentPayload.push({
            FormNoVal: '7',
            ElementMasterId: elementMasterId,
            QuestionId: '1',
            FileName: fileName,
            FileSize: String(selectedFile.size ?? 0),
            FilePath:
              `Form7/${username}/` +
              `1_${elementMasterId}_${tableMstID}_${fileName}`,
            FileContent: fileContent,
            FileType: selectedFile.type || 'application/pdf',
            IsFromMobileApp: '1',
            TableMstID: tableMstID,
          });
        }
      }

      return documentPayload;
    }

    const documentItems = questionDetails.filter(
      (item: any) => Number(item.rdFormElementId) === 4,
    );

    for (const item of documentItems) {
      const currentQuestionId = String(item.rdFormQuestionID ?? '');
      const elementNo = String(item.rdFormElementNo);
      const elementMstId = String(item.elementmstid);

      const tableMstId = String(item.tableMstId ?? 0);
      const answerKey = `${currentQuestionId}_${elementNo}_${elementMstId}_${tableMstId}`;

      const selectedFile = answers?.[answerKey]?.files?.[0];

      if (!selectedFile) continue;

      const currentFormNo = String(formNo);
      const fileName = selectedFile.name || '';

      const filePath =
        `Form${currentFormNo}/${username}/` +
        `${currentQuestionId}_${elementMstId}_${tableMstId}_${fileName}`;

      const fileContent = await readFileAsBase64(selectedFile);

      documentPayload.push({
        FormNoVal: currentFormNo,
        ElementMasterId: elementMstId,
        QuestionId: currentQuestionId,
        FileName: fileName,
        FileSize: String(selectedFile.size ?? 0),
        FilePath: filePath,
        FileContent: fileContent,
        FileType: selectedFile.type || '',
        IsFromMobileApp: '1',
        TableMstID: tableMstId,
      });
    }

    return documentPayload;
  };

  const getTextBoxPayload = (questionId: string) => {
    if (String(formNo) === '7' && String(questionId) === '1') {
      const payload: any[] = [];

      questionDetails
        .filter(
          (item: any) =>
            Number(item.rdFormElementId) === 9 &&
            String(item.rdFormQuestionID) === '1',
        )
        .forEach((monthItem: any) => {
          const elementMasterId = String(monthItem.elementmstid);

          const tableData = accordian211Data[elementMasterId] || [];

          tableData.forEach((field: any) => {
            if (Number(field.rdtblInputType) !== 1) return;

            const masterId = String(field.rdTableMasterID);

            const value =
              table211Values[masterId] ?? field.rdtblElementVal ?? '';

            payload.push({
              FormNoVal: '7',
              ElementMasterId: elementMasterId,
              TableMstID: String(field.rdTableMasterID ?? '0'),
              QuestionId: '1',
              textboxValue: String(value),
              IsFromMobileApp: '1',
            });
          });
        });

      return payload;
    }

    return questionDetails
      .filter(
        (item: any) =>
          Number(item.rdFormElementId) === 1 ||
          (Number(item.rdFormElementId) === 5 &&
            Number(item.rdTableElementId) === 1),
      )
      .map((item: any) => {
        const isTableTextBox =
          Number(item.rdFormElementId) === 5 &&
          Number(item.rdTableElementId) === 1;

        let value = '';

        if (isTableTextBox) {
          const key = getTableCellKey(item);
          const localValue = tableCellValues[key];

          const bdoValue = bdoElementValues.find(
            x =>
              String(x.elementMasterId) === String(item.elementmstid) &&
              String(x.txtTableMstID) === String(item.tableMstId),
          );

          const apiValue =
            bdoValue?.value ??
            bdoValue?.Value ??
            bdoValue?.apiValue?.value ??
            bdoValue?.rdFormTextBoxSubmitVal ??
            '';

          value = localValue !== undefined ? localValue : apiValue;
        } else {
          const bdoValue = bdoElementValues.find(
            x =>
              String(x.elementMasterId) === String(item.elementmstid) &&
              x.chkID === undefined,
          );

          value =
            bdoValue?.value ??
            item.apiValue?.value ??
            item.rdFormTextBoxSubmitVal ??
            '';
        }

        return {
          FormNoVal: String(formNo),
          ElementMasterId: String(item.elementmstid),
          TableMstID: isTableTextBox ? String(item.tableMstId) : '0',
          QuestionId: String(questionId),
          textboxValue: String(value),
          IsFromMobileApp: '1',
        };
      })
      .filter((item: any) => item.textboxValue.trim() !== '');
  };

  const validateGreaterLesserTextbox = (
    questionDetails: any[],
    bdoElementValues: any[],
  ): {
    valid: boolean;
    message?: string;
    invalidElementMasterId?: string;
  } => {
    let greaterValue: number | null = null;
    let greaterLabel = '';

    const lesserFields: {
      elementMasterId: string;
      value: number;
      label: string;
    }[] = [];

    for (const q of questionDetails) {
      if (Number(q.rdFormElementId ?? q.rdformelementid) !== 1) {
        continue;
      }

      const submitVal = q.rdFormTextBoxSubmitVal ?? q.rdformtextboxsubmitval;
      const elementMasterId = String(q.elementmstid ?? q.elementMasterId);
      const label = q.rdFormLableName ?? q.rdformlablename ?? '';
      const bdoElement = bdoElementValues.find(
        x =>
          String(x.elementMasterId) === elementMasterId &&
          String(x.questionId) ===
            String(q.rdFormQuestionID ?? q.rdformquestionid),
      );

      const value = bdoElement?.value;

      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ''
      ) {
        continue;
      }

      const numericValue = Number(value);

      if (Number.isNaN(numericValue)) {
        return {
          valid: false,
          invalidElementMasterId: elementMasterId,
          message: `${label} मध्ये योग्य संख्या भरा.`,
        };
      }

      if (submitVal === 'Greater-1') {
        greaterValue = numericValue;
        greaterLabel = label;
      }

      if (submitVal === 'Lesser-1') {
        lesserFields.push({
          elementMasterId,
          value: numericValue,
          label,
        });
      }
    }

    if (greaterValue !== null) {
      let lesserTotal = 0;

      for (const lesser of lesserFields) {
        if (lesser.value > greaterValue) {
          return {
            valid: false,
            invalidElementMasterId: lesser.elementMasterId,
            message:
              `${lesser.label} (${lesser.value}) ही संख्या ` +
              `${greaterLabel} (${greaterValue}) पेक्षा जास्त नसावी.`,
          };
        }

        lesserTotal += lesser.value;
      }

      if (lesserTotal > greaterValue) {
        const invalidField = lesserFields[lesserFields.length - 1];

        return {
          valid: false,
          invalidElementMasterId: invalidField?.elementMasterId,
          message:
            `${lesserFields.map(item => item.label).join(' + ')} ` +
            `(${lesserTotal}) ही एकूण संख्या ` +
            `${greaterLabel} (${greaterValue}) पेक्षा जास्त नसावी.`,
        };
      }
    }

    return {
      valid: true,
    };
  };

  const handleSubmit = async () => {
    try {
      const activeQuestion = questionList[activeStepIndex];
      const questionId = activeQuestion?.questionID;

      if (!questionId) {
        Alert.alert('Error', 'Invalid question');
        return;
      }

      //textbox

      for (const item of questionDetails) {
        if (Number(item.rdFormElementId ?? item.rdformelementid) !== 1) {
          continue;
        }

        const elementMasterId = String(item.elementmstid);

        if (isTextBoxReadOnly(elementMasterId)) {
          continue;
        }

        const bdoElement = bdoElementValues.find(
          x =>
            String(x.elementMasterId) === elementMasterId &&
            String(x.questionId) === String(item.rdFormQuestionID),
        );

        const value = bdoElement?.value;

        const isEmpty =
          value === undefined || value === null || String(value).trim() === '';

        if (isEmpty) {
          Alert.alert(
            'Error',
            `Please fill the textbox for \n${item.rdFormLableName}`,
          );

          return;
        }
      }

      const validationResult = validateGreaterLesserTextbox(
        questionDetails,
        bdoElementValues,
      );

      if (!validationResult.valid) {
        Alert.alert(
          'Error',
          validationResult.message || 'Please enter valid values.',
        );

        if (validationResult.invalidElementMasterId) {
          setBdoElementValues(prev =>
            prev.map(item =>
              String(item.elementMasterId) ===
              String(validationResult.invalidElementMasterId)
                ? {
                    ...item,
                    value: '',
                  }
                : item,
            ),
          );
        }

        return;
      }

      for (const item of questionDetails) {
        if (Number(item.rdFormElementId) !== 2) {
          continue;
        }

        const elementMasterId = String(item.elementmstid);

        if (isTextBoxReadOnly(elementMasterId)) {
          continue;
        }

        const bdoValue = bdoElementValues.find(
          x =>
            String(x.elementMasterId) === elementMasterId &&
            x.chkID === undefined,
        );

        let selectedValue = bdoValue?.value;

        if (
          selectedValue === undefined ||
          selectedValue === null ||
          String(selectedValue).trim() === ''
        ) {
          const dropDownList = bdoValue?.dropDownList || [];

          const initialSelectedOption = dropDownList.find(
            (option: any) =>
              option.ddVal !== null &&
              option.ddVal !== undefined &&
              String(option.ddVal).trim() !== '',
          );

          selectedValue = initialSelectedOption?.ddId;
        }

        const isEmpty =
          selectedValue === undefined ||
          selectedValue === null ||
          String(selectedValue).trim() === '' ||
          String(selectedValue).trim() === '0';

        if (isEmpty) {
          Alert.alert(
            'Error',
            `कृपया ${item.rdFormLableName || 'या प्रश्नाचे उत्तर'} निवडा`,
          );

          return;
        }
      }

      for (const item of questionDetails) {
        if (Number(item.rdFormElementId) !== 3) {
          continue;
        }

        const elementMasterId = String(item.elementmstid);

        // Skip validation when checkbox is read-only
        if (isTextBoxReadOnly(elementMasterId)) {
          continue;
        }

        const checkBoxList = item.apiValue?.checkBoxList || [];

        const hasSelectedCheckbox = checkBoxList.some((check: any) => {
          const bdoValue = bdoElementValues.find(
            x =>
              String(x.elementMasterId) === elementMasterId &&
              String(x.chkID) === String(check.chkID),
          );

          const selectedValue = bdoValue?.chkVal ?? check.chkVal;

          return String(selectedValue) === '1';
        });

        if (!hasSelectedCheckbox) {
          Alert.alert(
            'Error',
            `कृपया ${item.rdFormLableName || 'या प्रश्नाचे उत्तर'} निवडा`,
          );

          return;
        }
      }

      setLoading(true);

      const isForm7Question1 =
        String(formNo) === '7' && String(questionId) === '1';

      const jsontextboxpayload = getTextBoxPayload(questionId);
      const jsoncheckboxpayload = getCheckboxPayload(questionId);
      const jsondropdownPayload = getDropdownPayload(questionId);
      //const jsondocumentpayload = await getDocumentPayload(questionId);

      const jsondocumentpayload = isForm7Question1
        ? await gettableDocumentPayload(questionId)
        : await getDocumentPayload();

      const dateList = getDatePayload(questionId);
      const radioJson = getRadioPayload(questionId);

      console.log(
        'Document payload before submit:',
        JSON.stringify(jsondocumentpayload, null, 2),
      );

      const payload = {
        RoleID: '1',
        CurrentUserName: String(username ?? ''),
        CurrentUseriD: String(userID ?? ''),
        jsontextboxpayload,
        jsoncheckboxpayload,
        jsondropdownPayload,
        jsondocumentpayload,
        dateList: isForm7Question1 ? dateList : [],
        radioJson: isForm7Question1 ? radioJson : [],
      };

      console.log('Version2 SUBMIT REQUEST:', JSON.stringify(payload, null, 2));

      const url = `${API_BASE_URL}/PreAssesmentV2/InserUpdateFormElements`;

      const response = await fetch(url, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(payload),
      });

      const result = await response.json();

      console.log('Version2 SUBMIT RESPONSE:', JSON.stringify(result, null, 2));
      if (!response.ok) {
        Alert.alert(
          'Error',
          result?.responseMessage || 'Unable to submit data.',
        );

        return;
      }

      Alert.alert(
        'Success',
        result?.responseMessage || 'Stage 1 data submitted successfully.',
      );

      navigation.goBack();
    } catch (error: any) {
      console.error('Phase2 SUBMIT ERROR:', error);

      Alert.alert(
        'Error',
        error?.message || 'Something went wrong while submitting data.',
      );
    } finally {
      setLoading(false);
    }
  };

  const getApiRowValues = (rowNumber: number, tableItems: any[]) => {
    const rowItems = tableItems.filter(
      (cell: any) => Number(cell.rdTableRowsNum) === rowNumber,
    );

    return rowItems
      .map((cell: any) => {
        const apiItem = bdoElementValues.find(
          (x: any) => String(x.txtTableMstID) === String(cell.tableMstId),
        );

        return {
          cell,
          apiItem,
        };
      })
      .filter(x => x.apiItem);
  };

  const handleDeleteTableRow = async (rowNumber: number, tableItems: any[]) => {
    try {
      const rowItems = tableItems.filter(
        (x: any) => Number(x.rdTableRowsNum) === rowNumber,
      );

      if (!rowItems.length) {
        Alert.alert('Information', 'Row not found.');
        return;
      }

      const apiRowValues = getApiRowValues(rowNumber, tableItems);

      const hasApiData = apiRowValues.some(({ apiItem }) => {
        const value =
          apiItem?.value ??
          apiItem?.Value ??
          apiItem?.apiValue?.value ??
          apiItem?.rdFormTextBoxSubmitVal;

        return (
          value !== undefined && value !== null && String(value).trim() !== ''
        );
      });

      if (hasApiData) {
        Alert.alert(
          'Confirm Delete',
          `तुम्हाला श्रमदिन आठवडा क्रमांक:${
            rowNumber - 1
          } ही ओळ नक्कीच हटवायची आहे का?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Yes',
              style: 'destructive',
              onPress: async () => {
                const txtboxId = rowItems
                  .filter((cell: any) => Number(cell?.rdTableColumnsNum) !== 1)
                  .map((cell: any) => cell?.tableMstId)
                  .filter(
                    (id: any) =>
                      id !== null &&
                      id !== undefined &&
                      String(id).trim() !== '',
                  )
                  .map((id: any) => String(id));

                console.log('DELETE TXTBOX IDS:', txtboxId);

                if (txtboxId.length === 0) {
                  Alert.alert(
                    'Information',
                    'Textbox IDs not found for this row.',
                  );
                  return;
                }

                const payload = {
                  txtboxId,
                  elementMasterId: String(rowItems[0]?.elementmstid ?? ''),
                  QuestionId: String(activeStepIndex + 1),
                  FormNo: String(formNo),
                  PanchayatUserId: String(villageId ?? ''),
                  currentUserId: String(userID ?? ''),
                };

                console.log(
                  'BDODeleteTableRow REQUEST:',
                  JSON.stringify(payload, null, 2),
                );

                try {
                  const url = `${API_BASE_URL}/BDOActions/BDODeleteTableRow`;

                  const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Accept: 'application/json',
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                  });

                  const result = await response.json();

                  console.log(
                    'BDODeleteTableRow RESPONSE:',
                    JSON.stringify(result, null, 2),
                  );

                  if (
                    result?.success === true &&
                    (result?.status === 1 ||
                      result?.status === 2 ||
                      result?.status === 3)
                  ) {
                    Alert.alert(
                      'Success',
                      result?.message || 'Row deleted successfully.',
                      [
                        {
                          text: 'OK',
                          onPress: () => {
                            navigation.goBack();
                          },
                        },
                      ],
                    );
                  } else {
                    Alert.alert(
                      'Error',
                      result?.message || 'Unable to delete row.',
                    );
                  }
                } catch (error: any) {
                  console.error('BDODeleteTableRow ERROR:', error);

                  Alert.alert(
                    'Error',
                    'Something went wrong while deleting the row.',
                  );
                }
              },
            },
          ],
        );

        return;
      }

      const localValues = rowItems
        .map((cell: any) => {
          const key = getTableCellKey(cell);

          return {
            cell,
            key,
            value: tableCellValues[key],
          };
        })
        .filter(
          x =>
            x.value !== undefined &&
            x.value !== null &&
            String(x.value).trim() !== '',
        );

      const hasLocalValue = localValues.length > 0;

      if (!hasLocalValue) {
        Alert.alert(
          'Information',
          `श्रमदिन आठवडा क्रमांक ${
            rowNumber - 1
          } मध्ये डिलीट करण्यासाठी कोणताही डेटा नाही.`,
        );

        return;
      }

      const dateCell = rowItems.find(
        (x: any) => Number(x.rdTableElementId) === 7,
      );

      const dateKey = dateCell ? getTableCellKey(dateCell) : null;

      const dateValue = dateKey !== null ? tableCellValues[dateKey] : '';

      if (!String(dateValue ?? '').trim()) {
        Alert.alert(
          'Information',
          `श्रमदिन आठवडा क्रमांक: ${
            rowNumber - 1
          } साठी श्रमदिनी उपस्थिती संख्या रिकामे आहेत. डिलीट करण्यासाठी काहीही नाही.`,
          [{ text: 'OK' }],
        );

        return;
      }

      Alert.alert(
        'Confirm Delete',
        `तुम्हाला श्रमदिन आठवडा क्रमांक:${
          rowNumber - 1
        } ही ओळ नक्कीच हटवायची आहे का?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Yes',
            style: 'destructive',
            onPress: () => {
              setTableCellValues(prev => {
                const updated = { ...prev };

                rowItems.forEach((cell: any) => {
                  const key = getTableCellKey(cell);

                  if (key in updated) {
                    delete updated[key];
                  }
                });

                return updated;
              });

              Alert.alert('Success', 'Record deleted successfully');
            },
          },
        ],
      );
    } catch (error) {
      console.error('DELETE ROW ERROR:', error);
    }
  };

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

  const handleDocumentUpload = async (
    elementNo: string,
    questionId: number,
    elementMstId: string,
    tableMstId: number = 0,
  ) => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.pdf, types.images],
      });

      if (!file) return;

      const fileName = file.name?.toLowerCase() || '';

      const isPdf = fileName.endsWith('.pdf');
      const isJpg = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg');

      if (!isPdf && !isJpg) {
        Alert.alert('Invalid File Type', 'Only PDF and JPG files are allowed.');
        return;
      }

      if (file.size && file.size > MAX_FILE_SIZE) {
        Alert.alert('File Size Error', 'Selected file must be 10 MB or less');
        return;
      }

      // Unique key for each question and document element
      const answerKey = `${questionId}_${elementNo}_${elementMstId}_${tableMstId}`;

      setAnswers(prev => ({
        ...prev,
        [answerKey]: {
          files: [
            {
              ...file,
              FileName: file.name,
              FileSize: file.size,
              FileType: isPdf ? 'application/pdf' : 'image/jpeg',
            },
          ],
          FormNoVal: String(formNo),
          ElementMasterId: String(elementMstId),
          QuestionId: String(questionId),
          TableMstID: String(tableMstId),
          ElementNo: String(elementNo),
        },
      }));
    } catch (err: any) {
      if (err?.message?.includes('cancelled')) return;

      Alert.alert('Error', 'File selection failed');
    }
  };

  const handletableFile = async (masterId: string) => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.pdf, types.images],
      });

      if (!file) return;

      const fileName = file.name?.toLowerCase() || '';

      const isPdf = fileName.endsWith('.pdf');
      const isJpg = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg');

      if (!isPdf && !isJpg) {
        Alert.alert('Invalid File Type', 'Only PDF and JPG files are allowed.');
        return;
      }

      if (file.size && file.size > MAX_FILE_SIZE) {
        Alert.alert('File Size Error', 'Selected file must be 10 MB or less');
        return;
      }

      setTable211Files(prev => ({
        ...prev,
        [masterId]: {
          ...file,
          name: file.name,
          size: file.size,
          type: isPdf ? 'application/pdf' : 'image/jpeg',
        },
      }));
    } catch (err: any) {
      if (err?.message?.includes('cancelled')) return;

      Alert.alert('Error', 'File selection failed');
    }
  };

  const getDropdownValue = (elementMasterId: string) => {
    const element = bdoElementValues.find(
      x => String(x.elementMasterId) === String(elementMasterId),
    );

    if (!element) {
      return '';
    }
    if (element.value !== undefined && element.value !== null) {
      return String(element.value);
    }

    const selectedOption = element.dropDownList?.find(
      (option: any) =>
        option.ddVal !== undefined &&
        option.ddVal !== null &&
        String(option.ddVal).trim() !== '',
    );

    return selectedOption ? String(selectedOption.ddVal) : '';
  };

  const isTextBoxReadOnly = (elementMasterId: string) => {
    const dropdown1 = getDropdownValue('1');
    const dropdown2 = getDropdownValue('6');
    const dropdown3 = getDropdownValue('18');
    const dropdown4 = getDropdownValue('20');
    const dropdown5 = getDropdownValue('22');
    const dropdown6 = getDropdownValue('61');
    const dropdown7 = getDropdownValue('77');
    const dropdown8 = getDropdownValue('180');

    if (['2', '4'].includes(elementMasterId) && dropdown1 === '2') {
      return true;
    }

    if (['10', '11'].includes(elementMasterId) && dropdown2 === '4') {
      return true;
    }

    if (['19', '20', '21'].includes(elementMasterId) && dropdown3 === '10') {
      return true;
    }

    if (elementMasterId === '21' && dropdown4 === '12') {
      return true;
    }

    if (['23', '24'].includes(elementMasterId) && dropdown5 === '14') {
      return true;
    }

    if (elementMasterId === '62' && dropdown6 === '28') {
      return true;
    }

    if (elementMasterId === '78' && dropdown7 === '30') {
      return true;
    }

    if (elementMasterId === '181' && dropdown8 === '55') {
      return true;
    }

    if (['183', '187', '241'].includes(elementMasterId) && dropdown8 === '56') {
      return true;
    }

    return false;
  };

  // const isTextBoxReadOnly = (elementMasterId: string) => {
  //   const dropdown1 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '1',
  //   );
  //   const dropdown2 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '6',
  //   );

  //   const dropdown3 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '18',
  //   );
  //   const dropdown4 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '20',
  //   );

  //   const dropdown5 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '22',
  //   );

  //   const dropdown6 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '61',
  //   );

  //   const dropdown7 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '77',
  //   );

  //   const dropdown8 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '180',
  //   );

  //   const dropdown9 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '180',
  //   );

  //   const dropdown10 = bdoElementValues.find(
  //     x => String(x.elementMasterId) === '251',
  //   );

  //   if (
  //     ['2', '4'].includes(elementMasterId) &&
  //     String(dropdown1?.value) === '2'
  //   ) {
  //     return true;
  //   }

  //   if (
  //     ['10', '11'].includes(elementMasterId) &&
  //     String(dropdown2?.value) === '4'
  //   ) {
  //     return true;
  //   }

  //   if (
  //     ['19', '20', '21'].includes(elementMasterId) &&
  //     String(dropdown3?.value) === '10'
  //   ) {
  //     return true;
  //   }

  //   if (['21'].includes(elementMasterId) && String(dropdown4?.value) === '12') {
  //     return true;
  //   }
  //   if (
  //     ['23', '24'].includes(elementMasterId) &&
  //     String(dropdown5?.value) === '14'
  //   ) {
  //     return true;
  //   }

  //   if (['62'].includes(elementMasterId) && String(dropdown6?.value) === '28') {
  //     return true;
  //   }

  //   if (['78'].includes(elementMasterId) && String(dropdown7?.value) === '30') {
  //     return true;
  //   }
  //   if (
  //     ['181'].includes(elementMasterId) &&
  //     String(dropdown8?.value) === '55'
  //   ) {
  //     return true;
  //   }
  //   if (
  //     ['183', '187'].includes(elementMasterId) &&
  //     String(dropdown9?.value) === '56'
  //   ) {
  //     return true;
  //   }

  //   if (
  //     ['241'].includes(elementMasterId) &&
  //     String(dropdown9?.value) === '56'
  //   ) {
  //     return true;
  //   }

  //   return false;
  // };

  const renderTextBox = (item: any) => {
    const apiValue = item.apiValue?.value;

    const bdoElement = bdoElementValues.find(
      x => String(x.elementMasterId) === String(item.elementmstid),
    );

    const bdoValue = bdoElement?.value;
    const txtBoxReadOnlyFlag = bdoElement?.txtBoxReadOnlyFlag;
    const isReadOnlyForBDO =
      txtBoxReadOnlyFlag === '1' ||
      isTextBoxReadOnly(String(item.elementmstid));
    const value = bdoValue ?? apiValue ?? '';
    const validationType = String(bdoElement?.validationType ?? '');
    const isNumericValidation =
      validationType === '2' || validationType === '4';
    const isGreaterThanZero = isNumericValidation;

    const numberFieldIds = [
      '4',
      '207',
      '76',
      '102',
      '103',
      '114',
      '143',
      '145',
      '147',
      '149',
      '217',
      '228',
      '229',
      '230',
    ];

    const decimalFieldIds = ['16', '88', '150', '218', '221'];

    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        <TextInput
          style={isReadOnlyForBDO ? styles.readOnlyInput : styles.editableInput}
          value={String(value)}
          editable={!isReadOnlyForBDO}
          placeholder={
            String(item.elementmstid) === '19'
              ? 'Enter website URL'
              : numberFieldIds.includes(String(item.elementmstid))
              ? 'Enter Number'
              : decimalFieldIds.includes(String(item.elementmstid))
              ? 'Enter Decimal Number'
              : isNumericValidation
              ? 'Enter value greater than 0'
              : 'Enter text only'
          }
          keyboardType={isNumericValidation ? 'numeric' : 'default'}
          maxLength={
            validationType === '2' ? 5 : validationType === '4' ? 10 : undefined
          }
          onChangeText={text => {
            if (isReadOnlyForBDO) {
              return;
            }
            if (isGreaterThanZero) {
              if (text !== '' && !/^[1-9]\d*$/.test(text)) {
                return;
              }
            }

            setBdoElementValues(prev => {
              const existingIndex = prev.findIndex(
                x => String(x.elementMasterId) === String(item.elementmstid),
              );

              if (existingIndex !== -1) {
                const updated = [...prev];

                updated[existingIndex] = {
                  ...updated[existingIndex],
                  value: text,
                };

                return updated;
              }

              return [
                ...prev,
                {
                  elementMasterId: item.elementmstid,
                  elementId: item.rdFormElementId ?? item.rdFormElementId,
                  questionId: item.rdFormQuestionID,
                  value: text,
                  txtBoxReadOnlyFlag: '0',
                },
              ];
            });
          }}
        />
      </View>
    );
  };

  const renderDropDown = (item: any) => {
    const dropDownList = item.apiValue?.dropDownList || [];

    const bdoElement = bdoElementValues.find(
      x => String(x.elementMasterId) === String(item.elementmstid),
    );

    const hasBdoSelection =
      bdoElement && Object.prototype.hasOwnProperty.call(bdoElement, 'value');

    const finalDropDownList =
      bdoElement?.dropDownList?.length > 0
        ? bdoElement.dropDownList
        : dropDownList;
    const initialSelectedOption = finalDropDownList.find(
      (option: any) =>
        option.ddVal !== null &&
        option.ddVal !== undefined &&
        String(option.ddVal).trim() !== '',
    );

    const selectedOption = hasBdoSelection
      ? finalDropDownList.find(
          (option: any) => String(option.ddId) === String(bdoElement.value),
        )
      : initialSelectedOption;

    const selectedText =
      selectedOption?.ddText ?? item.rdFormTextBoxSubmitVal ?? 'Select';

    const selectedValue =
      initialSelectedOption?.ddText ?? item.rdFormTextBoxSubmitVal ?? 'Select';
    const isReadOnly = isTextBoxReadOnly(String(item.elementmstid));

    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        <TouchableOpacity
          activeOpacity={isReadOnly ? 1 : 0.7}
          style={[
            styles.editableInput,
            isReadOnly && { backgroundColor: '#E5E7EB' },
          ]}
          onPress={() => {
            if (isReadOnly) {
              setOpenDropdownId(null);
              return;
            }
            setOpenDropdownId(prev =>
              prev === String(item.elementmstid)
                ? null
                : String(item.elementmstid),
            );
          }}
        >
          <Text style={[styles.readOnlyValue, { flex: 1 }]} numberOfLines={1}>
            {selectedText || 'Select'}
          </Text>

          <Icon
            name={
              openDropdownId === String(item.elementmstid)
                ? 'chevron-up'
                : 'chevron-down'
            }
            size={22}
            color="#65716B"
          />
        </TouchableOpacity>

        {!isReadOnly && openDropdownId === String(item.elementmstid) && (
          <View style={styles.dropdownOptionsContainer}>
            {finalDropDownList.map((option: any) => (
              <TouchableOpacity
                key={String(option.ddId)}
                style={styles.dropdownOption}
                onPress={() => {
                  setBdoElementValues(prev => {
                    const existingIndex = prev.findIndex(
                      x =>
                        String(x.elementMasterId) === String(item.elementmstid),
                    );

                    const newValue = {
                      ...(bdoElement || {}),
                      elementMasterId: item.elementmstid,
                      elementId: item.rdFormElementId,
                      questionId: item.rdFormQuestionID,
                      value: option.ddId,
                      text: option.ddText,
                      ddVal: option.ddVal,
                      dropDownList: finalDropDownList,
                    };

                    if (existingIndex !== -1) {
                      const updated = [...prev];

                      updated[existingIndex] = {
                        ...updated[existingIndex],
                        ...newValue,
                      };

                      return updated;
                    }

                    return [...prev, newValue];
                  });

                  setOpenDropdownId(null);
                }}
              >
                <Text style={styles.dropdownOptionText}>{option.ddText}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderCheckBox = (item: any) => {
    const checkBoxList = item.apiValue?.checkBoxList || [];
    const isReadOnly = isTextBoxReadOnly(String(item.elementmstid));

    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        <View style={styles.readOnlyCheckboxContainer}>
          {checkBoxList.map((check: any) => {
            const bdoValue = bdoElementValues.find(
              x =>
                String(x.elementMasterId) === String(item.elementmstid) &&
                String(x.chkID) === String(check.chkID),
            );

            const isChecked = bdoValue
              ? bdoValue.chkVal === '1'
              : check.chkVal === '1';

            return (
              <TouchableOpacity
                key={String(check.chkID)}
                style={styles.readOnlyCheckboxRow}
                activeOpacity={isReadOnly ? 1 : 0.7}
                onPress={() => {
                  const newChkVal = isChecked ? '0' : '1';

                  setBdoElementValues(prev => {
                    const existingIndex = prev.findIndex(
                      x =>
                        String(x.elementMasterId) ===
                          String(item.elementmstid) &&
                        String(x.chkID) === String(check.chkID),
                    );

                    const newValue = {
                      elementMasterId: String(item.elementmstid),
                      elementId: String(item.elementId),
                      questionId: String(item.questionId),
                      chkID: String(check.chkID),
                      chkVal: newChkVal,
                    };

                    console.log('CHECKBOX UPDATE:', newValue);

                    if (existingIndex !== -1) {
                      const updated = [...prev];
                      updated[existingIndex] = {
                        ...updated[existingIndex],
                        ...newValue,
                      };

                      return updated;
                    }

                    return [...prev, newValue];
                  });
                }}
              >
                <Icon
                  name={
                    isChecked ? 'checkbox-marked' : 'checkbox-blank-outline'
                  }
                  size={22}
                  color={isReadOnly ? '#9CA3AF' : '#0B63B6'}
                />

                <Text
                  style={[
                    styles.readOnlyCheckboxText,
                    isReadOnly && { color: '#9CA3AF' },
                  ]}
                >
                  {check.chkText}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderDocumentUpload = (item: any) => {
    const questionId = Number(item.rdFormQuestionID);
    const elementNo = String(item.rdFormElementNo);
    const elementMstId = String(item.elementmstid);
    const tableMstId = Number(item.tableMstId ?? 0);
    const answerKey = `${questionId}_${elementNo}_${elementMstId}_${tableMstId}`;

    const localFile = answers?.[answerKey]?.files?.[0];
    const documentKey = item.apiValue?.dockey;
    const fileUrl = item.apiValue?.fileURL;

    const hasDocument = !!(documentKey || fileUrl);

    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        {item.rdFormDocNameToolTp && (
          <Text style={styles.documentNote}>{item.rdFormDocNameToolTp}</Text>
        )}

        <View style={styles.documentCard}>
          {hasDocument ? (
            <>
              <View style={styles.documentDetails}>
                <Text style={styles.documentName} numberOfLines={1}>
                  {documentKey
                    ? documentKey.split('/').pop()
                    : item.downloadFileName || 'Uploaded Document'}
                </Text>
              </View>

              {fileUrl && (
                <TouchableOpacity
                  style={styles.previewIconButton}
                  onPress={() => handleDocumentPreview(item)}
                >
                  <Icon name="eye-outline" size={21} color="#0B63B6" />
                </TouchableOpacity>
              )}
            </>
          ) : (
            <TouchableOpacity
              style={styles.chooseFileButton}
              activeOpacity={0.7}
              onPress={() =>
                handleDocumentUpload(
                  String(item.rdFormElementNo),
                  Number(item.questionID ?? selectedQuestion?.questionID),
                  String(item.elementmstid ?? item.elementMstId),
                  Number(item.tableMstId ?? 0),
                )
              }
            >
              <Icon name="cloud-upload-outline" size={22} color="#0B63B6" />
              <Text style={styles.chooseFileText}>Choose File</Text>
            </TouchableOpacity>
          )}
        </View>

        {localFile && <Text style={styles.documentName}>{localFile.name}</Text>}

        {/* Show locally selected file */}
        {answers?.[String(item.rdFormElementNo)]?.files?.length > 0 && (
          <Text style={styles.documentName}>
            {answers[String(item.rdFormElementNo)].files[0].name}
          </Text>
        )}
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split(/[-/]/);
    if (!year || !month || !day) return dateString;
    return `${day.padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
  };

  const renderTable = (item: any) => {
    const tableItems = questionDetails.filter(
      (x: any) =>
        Number(x.rdFormElementId) === 5 &&
        String(x.rdFormElementNo) === String(item.rdFormElementNo),
    );

    if (!tableItems.length) return null;

    const totalRows = Math.max(
      ...tableItems.map((x: any) => Number(x.rdTotalTableRowsNum ?? 1)),
    );

    const totalCols = Math.max(
      ...tableItems.map((x: any) => Number(x.rdTotalTableColumnsNum ?? 1)),
    );

    const showActionColumn = tableItems.some(
      (x: any) => String(x.elementmstid) === '241',
    );

    const visibleDataColumns = showActionColumn ? totalCols : totalCols;

    const specialElementIds = ['93', '1003', '1004', '136'];

    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          contentContainerStyle={styles.tableScrollContent}
        >
          <View>
            {Array.from({ length: totalRows }, (_, rowIndex) => {
              const rowNumber = rowIndex + 1;

              return (
                <View
                  key={`table-row-${rowNumber}`}
                  style={
                    rowNumber === 1 ? styles.tableHeaderRow : styles.tableRow
                  }
                >
                  {Array.from({ length: visibleDataColumns }, (_, colIndex) => {
                    const columnNumber = colIndex + 1;

                    const cell = tableItems.find(
                      (x: any) =>
                        Number(x.rdTableRowsNum) === rowNumber &&
                        Number(x.rdTableColumnsNum) === columnNumber,
                    );
                    const cellElementMasterId = String(cell?.elementmstid);

                    const cellColumnNumber = Number(cell?.rdTableColumnsNum);

                    const isSpecialInput =
                      (['93', '1003', '136'].includes(cellElementMasterId) &&
                        cellColumnNumber > totalCols - 2) ||
                      (cellElementMasterId === '1004' && cellColumnNumber > 1);

                    const cellValue = bdoElementValues.find(
                      (x: any) =>
                        String(x.elementMasterId) ===
                          String(cell?.elementmstid) &&
                        String(x.txtTableMstID ?? x.tableMstID ?? 0) ===
                          String(cell?.tableMstId ?? 0),
                    );

                    const answerKey =
                      `${cell?.rdFormQuestionID ?? item?.rdFormQuestionID}_` +
                      `${cell?.rdFormElementNo}_` +
                      `${cell?.elementmstid}_${cell?.tableMstId ?? 0}`;

                    const uploadedFile = answers?.[answerKey]?.files?.[0];

                    const key = getTableCellKey(cell);

                    const apiValue =
                      cellValue?.value ??
                      cellValue?.Value ??
                      cellValue?.apiValue?.value ??
                      cellValue?.rdFormTextBoxSubmitVal;

                    const currentValue =
                      tableCellValues[key] ??
                      apiValue ??
                      cell?.rdTableFieldName ??
                      '';

                    const elementType = Number(cell?.rdTableElementId);

                    const dropdown6 = bdoElementValues.find(
                      x => String(x.elementMasterId) === '61',
                    );

                    const isReadOnlyForDropdown6 =
                      String(dropdown6?.value) === '28' &&
                      String(cell?.elementmstid) === '133' &&
                      ['740', '741'].includes(
                        String(
                          cellValue?.txtTableMstID ??
                            cellValue?.tableMstID ??
                            cell?.tableMstId,
                        ),
                      );

                    const isCellReadOnly =
                      String(cellValue?.txtBoxReadOnlyFlag) === '1' ||
                      isReadOnlyForDropdown6;

                    const textOnlyIds = ['241', '1079'];
                    const numberOnlyIds = [
                      '216',
                      '214',
                      '235',
                      '176',
                      '179',
                      '141',
                    ];
                    const greaterThanZeroIds = [
                      '1076',
                      '1074',
                      '1077',
                      '1078',
                      '299',
                      '290',
                      '289',
                    ];

                    return (
                      <View
                        key={`table-cell-${rowNumber}-${columnNumber}`}
                        style={[
                          styles.tableCell,
                          rowNumber === 1 && styles.tableHeaderCellContainer,
                        ]}
                      >
                        {rowNumber === 1 ? (
                          <Text style={styles.tableHeaderCell}>
                            {cell?.rdTableFieldName ?? '-'}
                          </Text>
                        ) : isSpecialInput ? (
                          <View style={{ width: 150, padding: 5 }}>
                            <Text style={styles.fieldLabel}>
                              {cell?.rdTableFieldName ?? ''}
                            </Text>

                            <TextInput
                              style={[
                                styles.tableInput,
                                isCellReadOnly && {
                                  backgroundColor: '#E5E7EB',
                                  color: '#898a8b',
                                  borderColor: '#D1D5DB',
                                },
                              ]}
                              value={
                                String(currentValue) ===
                                String(cell?.rdTableFieldName)
                                  ? ''
                                  : String(currentValue)
                              }
                              editable={
                                String(cellValue?.txtBoxReadOnlyFlag) !== '1'
                              }
                              placeholder="Enter value"
                              onChangeText={value =>
                                updateTableCellValue(cell, value)
                              }
                            />
                          </View>
                        ) : elementType === 1 ? (
                          (() => {
                            const masterId = String(
                              cell?.elementmstid ??
                                cell?.elementMasterId ??
                                cell?.elementMstId,
                            );

                            const isTextOnly = textOnlyIds.includes(masterId);
                            const isNumberOnly =
                              numberOnlyIds.includes(masterId);
                            const isGreaterThanZero =
                              greaterThanZeroIds.includes(masterId);

                            const placeholder = isTextOnly
                              ? 'Enter Text Only'
                              : isGreaterThanZero
                              ? 'Enter value \ngreater than 0'
                              : 'Enter Number';

                            return (
                              <TextInput
                                style={[
                                  styles.tableInput,
                                  isCellReadOnly && {
                                    backgroundColor: '#E5E7EB',
                                    color: '#898a8b',
                                    borderColor: '#D1D5DB',
                                  },
                                ]}
                                value={String(currentValue)}
                                placeholder={placeholder}
                                multiline={true}
                                placeholderTextColor="#999"
                                keyboardType={
                                  isTextOnly ? 'default' : 'numeric'
                                }
                                editable={!isCellReadOnly}
                                onChangeText={value => {
                                  if (isCellReadOnly) return;
                                  if (isTextOnly) {
                                    if (/^[a-zA-Z\s]*$/.test(value)) {
                                      updateTableCellValue(cell, value);
                                    }
                                    return;
                                  }

                                  if (isNumberOnly) {
                                    if (/^\d*$/.test(value)) {
                                      updateTableCellValue(cell, value);
                                    }
                                    return;
                                  }

                                  if (isGreaterThanZero) {
                                    if (
                                      value === '' ||
                                      /^[1-9]\d*$/.test(value)
                                    ) {
                                      updateTableCellValue(cell, value);
                                    }
                                    return;
                                  }
                                  updateTableCellValue(cell, value);
                                }}
                              />
                            );
                          })()
                        ) : elementType === 4 ? (
                          <TouchableOpacity
                            //style={styles.tableDateInput}
                            style={styles.chooseFileButton1}
                            activeOpacity={0.7}
                            onPress={() =>
                              handleDocumentUpload(
                                String(cell?.rdFormElementNo),
                                Number(
                                  cell?.rdFormQuestionID ??
                                    item?.rdFormQuestionID,
                                ),
                                String(
                                  cell?.elementmstid ?? cell?.elementMstId,
                                ),
                                Number(cell?.tableMstId ?? 0),
                              )
                            }
                          >
                            <Icon
                              name="cloud-upload-outline"
                              size={22}
                              color="#0B63B6"
                            />

                            <Text style={styles.tableDateText}>
                              {uploadedFile?.name || 'Choose File'}
                            </Text>
                          </TouchableOpacity>
                        ) : (
                          <Text style={styles.tableCellText}>
                            {currentValue || '-'}
                          </Text>
                        )}
                      </View>
                    );
                  })}

                  {showActionColumn && (
                    <View style={styles.tableCell}>
                      {rowNumber === 1 ? (
                        <Text style={styles.tableHeaderCell}>Action</Text>
                      ) : (
                        <TouchableOpacity
                          style={styles.deleteButton}
                          onPress={() =>
                            handleDeleteTableRow(rowNumber, tableItems)
                          }
                        >
                          <Icon
                            name="delete-outline"
                            size={16}
                            color="#FFFFFF"
                          />
                          <Text style={styles.deleteButtonText}>DELETE</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderLabel = (item: any) => {
    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>{item.rdFormLableName}</Text>
      </View>
    );
  };

  const renderDatePicker = (item: any) => {
    return (
      <View style={styles.dynamicField}>
        <Text style={styles.fieldLabel}>
          {item.rdFormElementNo}. {item.rdFormLableName}
        </Text>

        <View style={styles.readOnlyInput}>
          <Text style={styles.readOnlyValue}>
            {item.rdFormTextBoxSubmitVal || 'Select Date'}
          </Text>

          <Icon name="calendar" size={20} color="#65716B" />
        </View>
      </View>
    );
  };

  const render211Table = (elementMasterId: string) => {
    const tableData = accordian211Data[elementMasterId] || [];

    if (loading211Table[elementMasterId]) {
      return (
        <ActivityIndicator
          size="large"
          color="#084A8A"
          style={{ marginVertical: 20 }}
        />
      );
    }

    if (tableData.length === 0) {
      return (
        <Text style={{ padding: 12, color: '#777' }}>
          No table data available.
        </Text>
      );
    }

    const totalRows = Number(tableData[0]?.rdtblTotalTableRowsNum || 0);

    const totalColumns = Number(tableData[0]?.rdtblTotalTableColumnsNum || 0);

    // Sort API fields by row and column
    const getField = (row: number, column: number) => {
      return tableData.find(
        (field: any) =>
          Number(field.rdtblTableRowsNum) === row &&
          Number(field.rdtblTableColumnsNum) === column,
      );
    };

    const updateValue = (masterId: string, value: string) => {
      setTable211Values(prev => ({
        ...prev,
        [masterId]: value,
      }));
    };

    const renderCell = (field: any) => {
      if (!field) {
        return null;
      }

      const inputType = Number(field.rdtblInputType);
      const masterId = String(field.rdTableMasterID);
      const fieldValue =
        table211Values[masterId] ?? field.rdtblElementVal ?? '';

      if (inputType === 6) {
        return (
          <Text
            style={
              Number(field.rdtblTableRowsNum) === 1
                ? styles.table211CellLabel
                : styles.table211CellLabel1
            }
          >
            {field.rdtblTableFieldName}
          </Text>
        );
      }

      // InputType 7: Date Picker
      if (inputType === 7) {
        return (
          <TouchableOpacity
            style={styles.table211CellInput}
            onPress={() => setDatePicker211Cell(masterId)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.table211DateText,
                { color: fieldValue ? '#222' : '#888' },
              ]}
            >
              {fieldValue || 'dd-mm-yyyy'}
            </Text>

            <Icon
              name="calendar"
              size={18}
              color="#084A8A"
              style={styles.table211DateIcon}
            />

            {datePicker211Cell === masterId && (
              <DateTimePicker
                value={
                  fieldValue
                    ? new Date(fieldValue.split('/').reverse().join('-'))
                    : new Date()
                }
                mode="date"
                maximumDate={new Date()}
                onChange={(event, date) => {
                  setDatePicker211Cell(null);

                  if (event.type === 'set' && date) {
                    const formattedDate = [
                      String(date.getDate()).padStart(2, '0'),
                      String(date.getMonth() + 1).padStart(2, '0'),
                      date.getFullYear(),
                    ].join('/');

                    updateValue(masterId, formattedDate);
                  }
                }}
              />
            )}
          </TouchableOpacity>
        );
      }

      if (inputType === 1) {
        return (
          <TextInput
            style={styles.table211CellInput1}
            placeholder={'Enter value\ngreater than 0'}
            multiline={true}
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={String(fieldValue)}
            onChangeText={value => {
              if (value === '' || /^[1-9]\d*$/.test(value)) {
                updateValue(masterId, value);
              }
            }}
          />
        );
      }

      if (inputType === 4) {
        const selectedFile = table211Files[masterId];

        return (
          <TouchableOpacity
            style={styles.table211UploadButton}
            onPress={() => handletableFile(masterId)}
          >
            <Icon name="camera" size={18} color="#084A8A" />
            <Text style={styles.table211UploadText}>
              {selectedFile?.name ||
                (fieldValue ? fieldValue.split('/').pop() : 'फोटो निवडा')}
            </Text>
          </TouchableOpacity>
        );
      }

      return (
        <Text style={styles.table211CellLabel}>
          {field.rdtblTableFieldName || '-'}
        </Text>
      );
    };

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={styles.table211Grid}>
          {Array.from({ length: totalRows }, (_, rowIndex) => {
            const rowNumber = rowIndex + 1;

            return (
              <View
                key={`${elementMasterId}_row_${rowNumber}`}
                style={styles.table211Row}
              >
                {Array.from({ length: totalColumns }, (_, colIndex) => {
                  const columnNumber = colIndex + 1;
                  const field = getField(rowNumber, columnNumber);

                  return (
                    <View
                      key={`${elementMasterId}_${rowNumber}_${columnNumber}`}
                      style={[
                        styles.table211Cell,
                        rowNumber === 1 && styles.table211HeaderCell,
                      ]}
                    >
                      {renderCell(field)}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>
    );
  };

  const renderRadioCard = (item: any) => {
    // const monthItems = questionDetails.filter(
    //   (x: any) =>
    //     Number(x.rdFormElementId) === 9 &&
    //     String(x.rdFormQuestionID) === String(item.rdFormQuestionID),
    // );

    const monthItems = Array.from(
      new Map(
        questionDetails
          .filter(
            (x: any) =>
              Number(x.rdFormElementId) === 9 &&
              String(x.rdFormQuestionID) === String(item.rdFormQuestionID),
          )
          .map((x: any) => [String(x.elementmstid), x]),
      ).values(),
    );

    return (
      <View style={styles.dynamicField}>
        {monthItems.map((monthItem: any, index: number) => {
          const monthName = monthItem.rdFormLableName || '';

          const elementMasterId = String(monthItem.elementmstid);

          // Match month with GetFormsAllElements API
          const elementData = bdoElementValues.find(
            (x: any) =>
              String(x.elementMasterId) === elementMasterId &&
              String(x.elementId) === String(monthItem.rdFormElementId) &&
              String(x.questionId) === String(monthItem.rdFormQuestionID),
          );

          // Dynamic radio options
          const activities = elementData?.radioButtonList || [];

          const isExpanded = expanded211Month === elementMasterId;

          const selectedActivity =
            selected211ActivityByMonth[elementMasterId] || '';

          return (
            <View
              key={`month-${elementMasterId}`}
              style={styles.month211Container}
            >
              {/* MONTH CARD HEADER */}
              <TouchableOpacity
                style={styles.month211Header}
                activeOpacity={0.8}
                onPress={() => {
                  setExpanded211Month(isExpanded ? null : elementMasterId);
                }}
              >
                <Text style={styles.month211Title}>
                  {monthItem.rdFormElementNo}. {monthName}
                </Text>

                <Icon
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={25}
                  color="#084A8A"
                />
              </TouchableOpacity>

              {/* EXPANDED MONTH CONTENT */}
              {isExpanded && (
                <View style={styles.month211Content}>
                  {/* RADIO OPTIONS FROM API */}
                  <View style={styles.activity211Container}>
                    {activities.length > 0 ? (
                      activities.map((activity: any) => {
                        const isSelected =
                          String(selectedActivity) === String(activity.rdId);

                        return (
                          <TouchableOpacity
                            key={String(activity.rdId)}
                            style={styles.activity211Row}
                            activeOpacity={0.8}
                            onPress={() => {
                              setSelected211ActivityByMonth(prev => ({
                                ...prev,
                                [elementMasterId]: activity.rdId,
                              }));

                              // Load table for the selected month
                              fetchAccordianForm(
                                monthItem.rdFormQuestionID,
                                elementMasterId,
                              );
                            }}
                          >
                            <Icon
                              name={
                                isSelected
                                  ? 'radiobox-marked'
                                  : 'radiobox-blank'
                              }
                              size={20}
                              color="#0875E1"
                            />

                            <Text style={styles.activity211Text}>
                              {activity.rdText}
                            </Text>
                          </TouchableOpacity>
                        );
                      })
                    ) : (
                      <Text style={styles.documentNote}>
                        No activities available.
                      </Text>
                    )}
                  </View>

                  {/* TABLE AFTER ACTIVITY SELECTION */}
                  {selectedActivity !== '' && (
                    <View style={styles.month211TableWrapper}>
                      {render211Table(elementMasterId)}
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  const renderDynamicElement = (item: any) => {
    const elementType = Number(item.rdFormElementId);

    switch (elementType) {
      case 1:
        return renderTextBox(item);

      case 2:
        return renderDropDown(item);

      case 3:
        return renderCheckBox(item);

      case 4:
        return renderDocumentUpload(item);

      case 5:
        return renderTable(item);

      case 6:
        return renderLabel(item);

      case 7:
        return renderDatePicker(item);

      // case 9: {
      //   const monthItems = questionDetails.filter(
      //     (x: any) =>
      //       Number(x.rdFormElementId) === 9 &&
      //       String(x.rdFormQuestionID) === String(item.rdFormQuestionID),
      //   );

      //   // Render all six cards only once
      //   const firstElementMasterId = String(monthItems[0]?.elementmstid);

      //   if (String(item.elementmstid) !== firstElementMasterId) {
      //     return null;
      //   }

      //   return renderRadioCard(item);
      // }



      // case 9: {
      //   const firstIndex = questionDetails.findIndex(
      //     (x: any) =>
      //       Number(x.rdFormElementId) === 9 &&
      //       String(x.rdFormQuestionID) === String(item.rdFormQuestionID),
      //   );

      //   const currentIndex = questionDetails.indexOf(item);

      //   if (currentIndex !== firstIndex) {
      //     return null;
      //   }

      //   return renderRadioCard(item);
      // }


      case 9: {
  const firstIndex = questionDetails.findIndex(
    (x: any) =>
      Number(x.rdFormElementId) === 9 &&
      String(x.rdFormQuestionID) === String(item.rdFormQuestionID),
  );

  const currentIndex = questionDetails.indexOf(item);

  if (currentIndex !== firstIndex) {
    return null;
  }

  return renderRadioCard(item);
}

      default:
        return null;
    }
  };

  const handleDocumentPreview = (item: any) => {
    const fileUrl = item.apiValue?.fileURL;
    const documentKey = item.apiValue?.dockey;

    if (!fileUrl) {
      Alert.alert('Error', 'Document URL not available.');
      // showCustomAlert('error', 'Document URL not available.');
      return;
    }

    const fileName =
      documentKey?.split('/').pop() || item.downloadFileName || 'Document';

    const extension = fileName.split('.').pop()?.toLowerCase();

    setPreviewUrl(fileUrl);
    setPreviewFileName(fileName);

    setIsPdf(extension === 'pdf');

    setIsImage(
      extension === 'jpg' ||
        extension === 'jpeg' ||
        extension === 'png' ||
        extension === 'gif' ||
        extension === 'webp',
    );

    setPreviewVisible(true);
  };

  const renderQuestion = () => {
    if (!questionDetails || questionDetails.length === 0) {
      return null;
    }

    const sortedItems = [...questionDetails]
      .sort((a, b) => Number(a.rdFormElementNo) - Number(b.rdFormElementNo))
      .map(item => {
        const apiValue = elementValues.find(
          value => String(value.elementMasterId) === String(item.elementmstid),
        );

        return {
          ...item,
          apiValue,
        };
      })
      .filter((item, index, array) => {
        if (Number(item.rdFormElementId) === 5) {
          return (
            index ===
            array.findIndex(
              x =>
                Number(x.rdFormElementId) === 5 &&
                String(x.elementmstid) === String(item.elementmstid),
            )
          );
        }

        return true;
      });

    return (
      <View style={styles.formCard}>
        {sortedItems.length > 0 && (
          <Text style={styles.cardTitle1}>
            {formNo}.{activeStepIndex + 1}) :{' '}
            {sortedItems[0].rdFormQuestionName}
          </Text>
        )}

        {sortedItems.map((item, index) => (
          <View
            key={`${item.rdFormQuestionID}-${item.rdFormElementNo}-${item.elementmstid}`}
          >
            {renderDynamicElement(item)}
          </View>
        ))}

        <View style={styles.actionButtonsContainer}>
          <View style={styles.topActionRow}>
            {!isFormFinalSubmitted && (
              <TouchableOpacity
                style={[styles.horizontalActionButton, styles.bdoSubmitButton]}
                onPress={handleSubmit}
                activeOpacity={0.8}
              >
                <Icon name="check-circle-outline" size={18} color="#FFFFFF" />

                <Text style={styles.horizontalButtonText} numberOfLines={1}>
                  SUBMIT
                </Text>
              </TouchableOpacity>
            )}

            {areAllStepsCompleted && (
              <TouchableOpacity
                style={[styles.horizontalActionButton, styles.bdoPreviewButton]}
                onPress={handlePreview}
                activeOpacity={0.8}
              >
                <Icon name="eye-outline" size={18} color="#FFFFFF" />

                <Text style={styles.horizontalButtonText} numberOfLines={1}>
                  PREVIEW
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.horizontalActionButton, styles.bdoBackButton]}
              onPress={handleBack}
              activeOpacity={0.8}
            >
              <Icon name="arrow-left" size={18} color="#FFFFFF" />

              <Text style={styles.horizontalButtonText} numberOfLines={1}>
                BACK
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderProgress = () => {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.progressContainer}
      >
        {questionList.map((item, index) => {
          const step = index + 1;

          const active = index === activeStepIndex;
          const completed = Number(item.ansSum || 0) > 0;

          const previousCompleted =
            index > 0 && Number(questionList[index - 1]?.ansSum || 0) > 0;

          return (
            <React.Fragment key={item.questionID ?? index}>
              {index !== 0 && (
                <View
                  style={[
                    styles.progressLine,
                    previousCompleted && styles.progressLineCompleted,
                  ]}
                />
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setActiveForm(step);
                  setActiveStepIndex(index);

                  const questionId = Number(item.questionID);

                  console.log('Stepper clicked:', {
                    step,
                    questionId,
                  });

                  fetchQuestionById(questionId);
                }}
              >
                <View
                  style={[
                    styles.progressCircle,
                    completed && styles.progressCircleCompleted,
                    active && styles.progressCircleActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.progressText,
                      completed && styles.progressTextCompleted,
                      active && styles.progressTextActive,
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              </TouchableOpacity>
            </React.Fragment>
          );
        })}
      </ScrollView>
    );
  };

  const selectedQuestion = questionList[activeForm - 1];
  const isFinalSubmitted = selectedQuestion?.isFromFinalSubmitFlag === '1';
  const isFormFinalSubmitted = questionDetails.some(
    (item: any) => String(item.rDisBDOFormFinalSubmit) === '1',
  );

  const areAllStepsCompleted =
    questionList.length > 0 &&
    questionList.every((question: any) => Number(question.ansSum || 0) > 0);

  if (loading) {
    return (
      <View style={styles.loaderOverlay}>
        <View style={styles.loaderCard}>
          <ActivityIndicator size="large" color="#0B63B6" />
          <Text style={styles.loaderText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              {selectedMenuItem?.title || 'VERSION 2 - 1)'}
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={[styles.mainContent, { paddingBottom: 120 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.progressCard}>{renderProgress()}</View>

          <View style={styles.questionHeader}></View>

          <View style={styles.verticalSectionCard}>
            {selectedQuestion && (
              <View style={styles.verticalSectionContent}>
                {loadingDetails ? (
                  <View style={styles.questionLoaderContainer}>
                    <ActivityIndicator size="large" color="#0B63B6" />

                    <Text style={styles.questionLoaderText}>
                      प्रश्नाची माहिती लोड होत आहे...
                    </Text>
                  </View>
                ) : (
                  renderQuestion()
                )}
              </View>
            )}
          </View>
        </ScrollView>

        <CustomAlert
          visible={alertVisible}
          type={alertType}
          title={alertTitle}
          message={alertMessage}
          onClose={() => setAlertVisible(false)}
        />

        {isProcessingImage && (
          <View style={styles.loaderOverlay1}>
            <View style={styles.loaderBox1}>
              <ActivityIndicator size="large" color="#0B63B6" />

              <Text style={styles.loaderText}>Loading...</Text>
            </View>
          </View>
        )}

        <Modal
          visible={logoutModalVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={handleCancelLogout}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.logoutCard}>
              <View style={styles.logoutIconContainer}>
                <Icon name="logout" size={30} color="#0B4FA3" />
              </View>

              <Text style={styles.logoutTitle}>लॉग आऊट</Text>

              <Text style={styles.logoutMessage}>
                तुमचे सत्र समाप्त झाले आहे. कृपया पुन्हा लॉगिन करा.
              </Text>

              <View style={styles.logoutButtonRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.cancelButton}
                  onPress={handleCancelLogout}
                >
                  <Text style={styles.cancelButtonText}>रद्द करा</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.logoutButton}
                  onPress={handleConfirmLogout}
                >
                  <Icon name="logout" size={18} color="#FFFFFF" />

                  <Text style={styles.logoutButtonText}>लॉग आऊट</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={previewImage !== null}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setPreviewImage(null)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.95)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {/* CLOSE */}
            <TouchableOpacity
              onPress={() => setPreviewImage(null)}
              activeOpacity={0.8}
              style={{
                position: 'absolute',
                top: 45,
                right: 20,
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.2)',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 10,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 28,
                  lineHeight: 30,
                }}
              >
                ×
              </Text>
            </TouchableOpacity>

            {previewImage && (
              <Image
                source={{ uri: previewImage }}
                style={{
                  width: '95%',
                  height: '80%',
                }}
                resizeMode="contain"
              />
            )}
          </View>
        </Modal>

        <Modal
          visible={previewVisible}
          animationType="slide"
          onRequestClose={() => setPreviewVisible(false)}
        >
          <View style={{ flex: 1 }}>
            <View
              style={{
                height: 50,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 15,
                backgroundColor: '#fff',
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: 'bold',
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {previewFileName}
              </Text>

              <TouchableOpacity onPress={() => setPreviewVisible(false)}>
                <Text style={{ color: 'red' }}>Close</Text>
              </TouchableOpacity>
            </View>

            {isPdf ? (
              <Pdf
                source={{ uri: previewUrl }}
                style={{ flex: 1 }}
                trustAllCerts={false}
              />
            ) : isImage ? (
              <Image
                source={{ uri: previewUrl }}
                style={{ flex: 1 }}
                resizeMode="contain"
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text>Preview not available.</Text>
              </View>
            )}
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

export default NewPhaseTwoScreen;

const styles = StyleSheet.create({

 
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelButtonText: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '600',
  },

  logoutIconContainer: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#E7F0FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  logoutButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#0B4FA3',
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logoutCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: 'center',

    elevation: 10,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },

  logoutTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },

  logoutMessage: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },

  logoutButtonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },

  table211HeaderCell: {
    backgroundColor: '#808080', // Grey header
  },

  table211CellLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF', // White header text
    textAlign: 'center',
  },

  table211CellLabel1: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000000', // Black first-column text
  },

  table211CellInput: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    minWidth: 120,
    paddingHorizontal: 7,
    backgroundColor: '#FFFFFF',
    color: '#222',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  table211CellInput1: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    minWidth: 120,
    paddingHorizontal: 2,
    paddingVertical: 4,
    backgroundColor: '#FFFFFF',
    color: '#222',
    fontSize: 13,
    //textAlignVertical: 'center',
  },

  table211DateText: {
    flex: 1,
    color: '#222',
    textAlignVertical: 'center',
  },

  table211DateIcon: {
    marginLeft: 8,
    alignSelf: 'center',
  },

  table211Grid: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 10,
    marginBottom: 10,
  },

  table211Row: {
    flexDirection: 'row',
  },

  table211Cell: {
    width: 140,
    minHeight: 65,
    borderWidth: 0.5,
    borderColor: '#CBD5E1',
    padding: 8,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  table211UploadButton: {
    minWidth: 120,
    minHeight: 42,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#084A8A',
    borderRadius: 5,
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  table211UploadText: {
    fontSize: 11,
    color: '#084A8A',
    flex: 1,
  },

  chooseFileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.7,
    borderColor: '#c9d1d8',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    width: '100%',
    backgroundColor: '#F4F8FC',
  },

  chooseFileButton1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.7,
    borderColor: '#c9d1d8',
    //borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    width: '100%',
    backgroundColor: '#F4F8FC',
  },

  chooseFileText: {
    color: '#0B63B6',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  loaderOverlay1: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },

  loaderBox1: {
    width: 135,
    minHeight: 115,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },

  tableHeaderCellContainer: {
    backgroundColor: '#0B63B6',
  },

  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#0B63B6',
  },

  tableHeaderCell: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    padding: 10,
  },

  tableScrollContent: {
    paddingBottom: 5,
  },

  readOnlyTableRow: {
    flexDirection: 'row',
    backgroundColor: '#F5F7F6',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE3EA',
  },

  editableTableRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE3EA',
  },

  tableValueCell: {
    minHeight: 52,
    paddingHorizontal: 7,
    paddingVertical: 9,
    borderRightWidth: 1,
    borderRightColor: '#DCE3EA',
    color: '#41505D',
    fontSize: 12,
    textAlignVertical: 'center',
  },

  tableValueCellContainer: {
    minHeight: 52,
    paddingHorizontal: 7,
    paddingVertical: 9,
    borderRightWidth: 1,
    borderRightColor: '#DCE3EA',
    flexDirection: 'row',
    alignItems: 'center',
  },

  month211Container: {
    borderWidth: 1,
    borderColor: '#C8D8EA',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginTop: 12,
  },

  month211Header: {
    minHeight: 55,
    backgroundColor: '#E4EFFB',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#C8D8EA',
  },

  month211Title: {
    color: '#084A8A',
    fontSize: 17,
    fontWeight: '700',
  },

  month211Content: {
    padding: 12,
    backgroundColor: '#FFFFFF',
  },

  activity211Container: {
    marginBottom: 12,
  },

  activity211Row: {
    minHeight: 29,
    flexDirection: 'row',
    alignItems: 'center',
  },

  activity211Text: {
    color: '#222222',
    fontSize: 13,
    marginLeft: 7,
    fontWeight: '500',
    flex: 1,
  },

  month211TableWrapper: {
    marginTop: 8,
  },

  table211ScrollContent: {
    paddingBottom: 5,
  },

  table211Container: {
    minWidth: 580,
  },

  table211HeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#424B54',
  },

  table211HeaderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'left',
    width: '100%',
  },

  table211Input: {
    width: '100%',
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    color: '#222222',
    fontSize: 12,
    justifyContent: 'center',
  },

  table211Value: {
    color: '#222222',
    fontSize: 12,
    textAlign: 'center',
  },

  table211Placeholder: {
    color: '#999999',
    fontSize: 12,
  },

  photo211Button: {
    width: '100%',
    minHeight: 38,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  photo211Text: {
    color: '#333333',
    fontSize: 11,
    marginLeft: 4,
    flexShrink: 1,
  },

  photo211Container: {
    width: '100%',
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  //   tableScrollContent: {
  //   paddingBottom: 5,
  // },

  // tableHeaderRow: {
  //   flexDirection: 'row',
  //   backgroundColor: COLORS.primary,
  //   minHeight: 60,
  // },

  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
  },

  // tableCell: {
  //   width: 155,
  //   minHeight: 60,
  //   paddingHorizontal: 7,
  //   paddingVertical: 8,
  //   borderWidth: 0.5,
  //   borderColor: '#D0D0D0',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   backgroundColor: '#FFFFFF',
  // },

  // tableHeaderCell: {
  //   minHeight: 40,
  //   color: '#FFFFFF',
  //   fontSize: 12,
  //   fontWeight: '700',
  //   textAlign: 'center',
  //   textAlignVertical: 'center',
  //   paddingHorizontal: 6,
  //   paddingVertical: 8,
  // },

  // tableCellText: {
  //   fontSize: 12,
  //   color: '#333333',
  //   textAlign: 'center',
  // },

  progressCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5EAE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD6E0',
  },

  progressCircleCompleted: {
    backgroundColor: COLORS.completed,
    borderColor: COLORS.completed,
  },

  progressCircleActive: {
    borderColor: '#1976D2',
    borderWidth: 2,
  },

  progressText: {
    color: '#65716B',
    fontSize: 13,
    fontWeight: '600',
  },

  progressTextCompleted: {
    color: '#FFFFFF',
  },

  progressLine: {
    width: 19,
    height: 2,
    backgroundColor: '#D7E0E8',
  },

  progressLineCompleted: {
    backgroundColor: COLORS.completed,
  },

  progressTextActive: {
    color: '#FFFFFF',
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    //marginTop: 14,
    paddingVertical: 17,

    elevation: 2,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  progressContainer: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  currentStepBorder: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },

  tableCellStage1: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  tableFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',

    backgroundColor: '#F3F4F6',
    color: '#6B7280',
    borderColor: '#D1D5DB',
    minHeight: 43,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    fontSize: 12,
    minWidth: 120,
  },

  tableFileName: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    marginRight: 6,
  },

  tableFilePreviewButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  tableInputReadOnly: {
    backgroundColor: '#EDEDED',
    color: '#666',
  },

  tableDateInput: {
    minWidth: 120,
    height: 42,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },

  tableDateInput1: {
    minWidth: 120,
    height: 42,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
  },

  tableDateText: {
    color: '#222222',
    fontSize: 13,
    paddingLeft: 6,
  },

  tableDatePlaceholder: {
    color: '#999999',
    fontSize: 13,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },

  loaderText: {
    color: '#0B63B6',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 11,
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24,36,30,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  loaderCard: {
    width: 135,
    minHeight: 115,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  remarkNote: {
    color: '#cf2828',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
  editableInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#0B63B6',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownOptionsContainer: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#D0D5D2',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    zIndex: 1000,
  },

  dropdownOption: {
    minHeight: 45,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },

  dropdownOptionText: {
    fontSize: 14,
    color: '#333333',
  },
  questionLoaderContainer: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },

  questionLoaderText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  // tableRow: {
  //   flexDirection: 'row',
  // },

  tableCell: {
    width: 160,
    minHeight: 55,
    padding: 8,
    borderWidth: 0.5,
    borderColor: '#D0D0D0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tableCellText: {
    fontSize: 12,
    color: '#333333',
    textAlign: 'center',
  },

  dynamicField: {
    marginTop: 14,
  },
  documentNote: {
    fontSize: 12,
    //color: '#65716B',
    color: '#cf2828',
    marginBottom: 8,
    fontWeight: '500',
  },

  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#263238',
    marginBottom: 8,
  },

  actionButtonsContainer: {
    marginTop: 24,
    marginBottom: 20,
  },

  topActionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  horizontalActionButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  bdoSubmitButton: {
    backgroundColor: '#2E7D32',
  },

  bdoPreviewButton: {
    backgroundColor: '#0B4FA3',
  },

  bdoBackButton: {
    backgroundColor: '#C62828',
  },

  horizontalButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    minHeight: 92,
    paddingTop: 34,
    paddingBottom: 14,
    paddingHorizontal: 14,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  headerTextContainer: {
    flex: 1,
    marginHorizontal: 12,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    //lineHeight: 27,
    fontWeight: '700',
  },

  headerSubtitle: {
    color: '#fff',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
    fontWeight: '500',
  },

  mainScroll: {
    flex: 1,
  },

  mainContent: {
    padding: 14,
    paddingBottom: 40,
  },

  // progressCard: {
  //   backgroundColor: '#FFFFFF',
  //   borderRadius: 16,
  //   padding: 15,
  //   elevation: 2,
  //   shadowColor: '#000000',
  //   shadowOpacity: 0.06,
  //   shadowRadius: 6,
  //   shadowOffset: {
  //     width: 0,
  //     height: 2,
  //   },
  // },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },

  progressCount: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },

  stepsContainer: {
    paddingTop: 16,
    paddingRight: 10,
  },

  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5EAE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD6E0',
  },

  activeStepCircle: {
    //backgroundColor: COLORS.primary,
    //borderColor: COLORS.primary,
  },

  completedStepCircle: {
    backgroundColor: COLORS.completed,
    borderColor: COLORS.completed,
  },

  stepText: {
    color: '#65716B',
    fontSize: 13,
    fontWeight: '600',
  },

  activeStepText: {
    color: '#FFFFFF',
  },

  stepLine: {
    width: 19,
    height: 2,
    backgroundColor: '#D7E0E8',
  },

  completedStepLine: {
    backgroundColor: COLORS.completed,
  },
  completedStepText: {
    color: '#FFFFFF',
  },
  questionHeader: {
    marginTop: 10,
    marginBottom: 10,
  },

  questionNumber: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  questionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    lineHeight: 25,
  },

  verticalSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCE4EB',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.07,
    shadowRadius: 5,
  },

  verticalSectionHeader: {
    minHeight: 56,
    backgroundColor: '#0B8FCB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 13,
  },

  bdoSectionHeader: {
    backgroundColor: '#0B8FCB',
  },

  sectionCodeBox: {
    width: 55,
    alignSelf: 'stretch',
    backgroundColor: '#35B968',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionCodeText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },

  verticalSectionTitleContainer: {
    flex: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
    justifyContent: 'center',
  },

  verticalSectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },

  verticalSectionContent: {
    backgroundColor: '#FFFFFF',
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  cardHeaderIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  editCardHeaderIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardHeaderTextContainer: {
    flex: 1,
    marginLeft: 10,
  },

  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  cardTitle1: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    paddingTop: 12,
  },

  cardSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },

  readOnlyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#FFF4C9',
    flexDirection: 'row',
    alignItems: 'center',
  },

  readOnlyBadgeText: {
    color: '#6B5B00',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },

  editableBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: COLORS.completed,
    flexDirection: 'row',
    alignItems: 'center',
  },

  editableBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E9E7',
    marginVertical: 15,
  },

  infoMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 11,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
    marginTop: 15,
    marginBottom: 4,
  },

  infoMessageText: {
    flex: 1,
    color: '#40505D',
    fontSize: 12,
    lineHeight: 18,
    marginLeft: 8,
  },

  requiredMark: {
    color: COLORS.danger,
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    color: COLORS.textPrimary,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
  },

  dropdown: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },

  readOnlyInput: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: COLORS.disabledBackground,
    borderWidth: 1,
    borderColor: '#DCE3EA',
    flexDirection: 'row',
    alignItems: 'center',
  },

  readOnlyValue: {
    flex: 1,
    color: '#4A5966',
    fontSize: 14,
  },

  previousValueText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 5,
  },

  changedValueMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#FFF5DD',
  },

  changedValueText: {
    flex: 1,
    color: '#76520C',
    fontSize: 11,
    marginLeft: 6,
  },

  checkboxRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },

  checkboxLabel: {
    flex: 1,
    color: '#364552',
    fontSize: 14,
    marginLeft: 9,
  },

  readOnlyCheckboxContainer: {
    backgroundColor: COLORS.disabledBackground,
    borderWidth: 1,
    borderColor: '#DCE3EA',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },

  readOnlyCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
  },

  readOnlyCheckboxText: {
    color: '#4A5966',
    fontSize: 14,
    marginLeft: 8,
  },

  documentCard: {
    minHeight: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D7DFE7',
    backgroundColor: '#F8FAF9',
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  documentIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 7,
    backgroundColor: '#F8E7E5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  documentDetails: {
    flex: 1,
    marginLeft: 10,
  },

  documentName: {
    color: '#2f302f',
    fontSize: 13,
    fontWeight: '500',
  },

  documentStatus: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 3,
  },

  previewIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fileUploadContainer: {
    minHeight: 120,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#7AA6CF',
    borderRadius: 10,
    backgroundColor: '#F7FAFD',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
  },

  fileUploadTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 7,
  },

  fileUploadSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },

  selectedFileCard: {
    marginTop: 8,
    minHeight: 46,
    borderRadius: 7,
    paddingHorizontal: 10,
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
  },

  selectedFileName: {
    flex: 1,
    color: '#40505D',
    fontSize: 12,
    marginHorizontal: 8,
  },

  tableTitleRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  addRowButton: {
    marginTop: 13,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
  },

  addRowButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },

  // tableScrollContent: {
  //   paddingBottom: 5,
  // },

  // tableHeaderRow: {
  //   flexDirection: 'row',
  //   backgroundColor: COLORS.primary,
  // },

  // tableHeaderCell: {
  //   minHeight: 40,
  //   color: '#FFFFFF',
  //   fontSize: 12,
  //   fontWeight: '700',
  //   textAlign: 'center',
  //   textAlignVertical: 'center',
  //   paddingHorizontal: 6,
  //   paddingVertical: 8,
  // },

  // tableFileName: {
  //   flex: 1,
  //   color: '#41505D',
  //   fontSize: 11,
  //   marginLeft: 4,
  // },

  tableInputCellContainer: {
    minHeight: 58,
    padding: 4,
    borderRightWidth: 1,
    borderRightColor: '#DCE3EA',
    justifyContent: 'center',
  },

  tableInput: {
    minHeight: 43,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    backgroundColor: '#FFFFFF',
    fontSize: 12,
    minWidth: 120,
    textAlignVertical: 'top',
  },

  tableInput1: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
    borderColor: '#D1D5DB',
    minHeight: 43,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    fontSize: 12,
    minWidth: 120,
    textAlignVertical: 'top',
  },

  tableFileButton: {
    minHeight: 43,
    paddingHorizontal: 7,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
  },

  tableFileButtonText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 11,
    marginLeft: 5,
  },

  rowNumber: {
    color: '#364552',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },

  deleteRowButton: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: COLORS.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },

  srNoCell: {
    width: 58,
  },

  activityCell: {
    width: 180,
  },

  countCell: {
    width: 120,
  },

  fileCell: {
    width: 175,
  },

  actionCell: {
    width: 65,
  },

  bdoSubmitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 7,
  },

  bdoPreviewButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 7,
  },

  bdoBackButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 7,
  },

  draftButton: {
    flex: 1,
    minHeight: 48,
    marginRight: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D28A29',
    backgroundColor: COLORS.warningLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  draftButtonText: {
    color: COLORS.warning,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },

  submitButton: {
    flex: 1,
    minHeight: 48,
    marginLeft: 7,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginRight: 6,
  },

  deleteButton: {
    backgroundColor: '#e95151',
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    width: 90,
  },

  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
