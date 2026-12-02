/* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-shadow */
// import React, { createContext, useContext, useEffect, useState } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// type AuthContextType = {
//   userID: string | null;
//   token: string | null;
//   username: string | null;
//   loading: boolean;
//   isProfileComplete: string | null;
//   voterCount: string | null;
//   villagePeopleCount: string | null;
//   familyCount: string | null;
//   farmerCount: string | null;
//   login: (
//     userID: string,
//     token: string,
//     username: string,
//     isProfileComplete: string,
//     voterCount?: string,
//     villagePeopleCount?: string,
//     familyCount?: string,
//     farmerCount?: string,
//   ) => void;
//   updateCounts: (
//     voterCount: string,
//     villagePeopleCount: string,
//     familyCount: string,
//     farmerCount: string,
//   ) => void; // ✅ add this
//   logout: () => void;
// };

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
//   children,
// }) => {
//   const [userID, setUserID] = useState<string | null>(null);
//   const [token, setToken] = useState<string | null>(null);
//   const [username, setUsername] = useState<string | null>(null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [isProfileComplete, setIsProfileComplete] = useState<string | null>(
//     null,
//   );
//   const [voterCount, setVoterCount] = useState<string | null>(null);
//   const [villagePeopleCount, setVillagePeopleCount] = useState<string | null>(
//     null,
//   );
//   const [familyCount, setFamilyCount] = useState<string | null>(null);
//   const [farmerCount, setFarmerCount] = useState<string | null>(null);

//   useEffect(() => {
//     const loadCounts = async () => {
//       try {
//         const voter = await AsyncStorage.getItem('voterCount');
//         const villagePeople = await AsyncStorage.getItem('villagePeopleCount');
//         const family = await AsyncStorage.getItem('familyCount');
//         const farmer = await AsyncStorage.getItem('farmerCount');

//         if (voter) setVoterCount(voter);
//         if (villagePeople) setVillagePeopleCount(villagePeople);
//         if (family) setFamilyCount(family);
//         if (farmer) setFarmerCount(farmer);
//       } catch (e) {
//         console.log('❌ Failed to load counts', e);
//       }
//     };

//     loadCounts();
//   }, []);

//   const login = (
//     userID: string,
//     token: string,
//     username: string,
//     profileComplete: string,
//   ) => {
//     setLoading(true);
//     setUserID(userID);
//     setToken(token);
//     setUsername(username);
//     setLoading(false);
//     setIsProfileComplete(profileComplete);
//   };
//   console.log('isProfileCompleteauth', isProfileComplete);

//   const updateCounts = async (
//     voter: string,
//     villagePeople: string,
//     family: string,
//     farmer: string,
//   ) => {
//     try {
//       setVoterCount(voter);
//       setVillagePeopleCount(villagePeople);
//       setFamilyCount(family);
//       setFarmerCount(farmer);

//       await AsyncStorage.setItem('voterCount', voter);
//       await AsyncStorage.setItem('villagePeopleCount', villagePeople);
//       await AsyncStorage.setItem('familyCount', family);
//       await AsyncStorage.setItem('farmerCount', farmer);

//       console.log('✅ Counts saved in AsyncStorage');
//     } catch (e) {
//       console.log('❌ Failed to save counts', e);
//     }
//   };

//   console.log('voterCount', voterCount);
//   console.log('villagePeopleCount', villagePeopleCount);
//   console.log('familyCountauth', familyCount);
//   console.log('farmerCountauth', farmerCount);
//   const logout = () => {
//     setUserID(null);
//     setToken(null);
//     setUsername(null);
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         userID,
//         token,
//         username,
//         isProfileComplete,
//         loading,
//         voterCount,
//         villagePeopleCount,
//         familyCount,
//         farmerCount,
//         login,
//         logout,
//         updateCounts,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };



/* eslint-disable @typescript-eslint/no-shadow */
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AuthContextType = {
  userID: string | null;
  token: string | null;
  username: string | null;
  loading: boolean;
  isProfileComplete: string | null;
  voterCount: string | null;
  villagePeopleCount: string | null;
  familyCount: string | null;
  farmerCount: string | null;

  login: (
    userID: string,
    token: string,
    username: string,
    isProfileComplete: string,
    voterCount?: string,
    villagePeopleCount?: string,
    familyCount?: string,
    farmerCount?: string,
  ) => Promise<void>;

  updateCounts: (
    voterCount: string,
    villagePeopleCount: string,
    familyCount: string,
    farmerCount: string,
  ) => void;

  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_KEYS = [
  'userID',
  'bearerToken',
  'username',
  'isProfileComplete',
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userID, setUserID] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  // Initially true: wait until saved session is checked
  const [loading, setLoading] = useState<boolean>(true);

  const [isProfileComplete, setIsProfileComplete] =
    useState<string | null>(null);

  const [voterCount, setVoterCount] = useState<string | null>(null);
  const [villagePeopleCount, setVillagePeopleCount] =
    useState<string | null>(null);
  const [familyCount, setFamilyCount] = useState<string | null>(null);
  const [farmerCount, setFarmerCount] = useState<string | null>(null);

  const SESSION_EXPIRY_KEY = 'sessionExpiry';
  const SESSION_DURATION = 3 * 60 * 60 * 1000; // 3 hours

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedValues = await AsyncStorage.multiGet([
          ...AUTH_KEYS,
          'voterCount',
          'villagePeopleCount',
          'familyCount',
          'farmerCount',
        ]);

        const savedData = Object.fromEntries(savedValues);

        const savedToken = savedData.bearerToken;
        const savedUserID = savedData.userID;

        if (savedToken && savedUserID) {
          setToken(savedToken);
          setUserID(savedUserID);
          setUsername(savedData.username ?? null);
          setIsProfileComplete(
            savedData.isProfileComplete ?? null,
          );

          console.log('Session restored successfully');
        } else {
          console.log('No saved login session found');
        }

        setVoterCount(savedData.voterCount ?? null);
        setVillagePeopleCount(
          savedData.villagePeopleCount ?? null,
        );
        setFamilyCount(savedData.familyCount ?? null);
        setFarmerCount(savedData.farmerCount ?? null);

      } catch (error) {
        console.log('Failed to restore session:', error);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

 
 
//   useEffect(() => {
//   const restoreSession = async () => {
//     try {
      
//       const savedValues = await AsyncStorage.multiGet([
//         ...AUTH_KEYS,
//         'sessionExpiry',
//         'voterCount',
//         'villagePeopleCount',
//         'familyCount',
//         'farmerCount',
//       ]);

//       const savedData = Object.fromEntries(savedValues);

//       const savedToken = savedData.bearerToken;
//       const savedUserID = savedData.userID;
//       const sessionExpiry = Number(savedData.sessionExpiry);

//       // Check session validity
//       const isSessionValid =
//         savedToken &&
//         savedUserID &&
//         sessionExpiry &&
//         Date.now() < sessionExpiry;

//       if (isSessionValid) {
//         setToken(savedToken);
//         setUserID(savedUserID);
//         setUsername(savedData.username ?? null);
//         setIsProfileComplete(
//           savedData.isProfileComplete ?? null,
//         );

//         console.log('Session restored successfully');
//       } else {
//         // Clear expired authentication
//         await AsyncStorage.multiRemove([
//           ...AUTH_KEYS,
//           'sessionExpiry',
//         ]);

//         setToken(null);
//         setUserID(null);
//         setUsername(null);
//         setIsProfileComplete(null);

//         console.log('Session expired. Please login again.');
//       }

//       setVoterCount(savedData.voterCount ?? null);
//       setVillagePeopleCount(
//         savedData.villagePeopleCount ?? null,
//       );
//       setFamilyCount(savedData.familyCount ?? null);
//       setFarmerCount(savedData.farmerCount ?? null);

//     } catch (error) {
//       console.log('Failed to restore session:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   restoreSession();
// }, []);
 
  const login = async (
    userID: string,
    token: string,
    username: string,
    profileComplete: string,
    voter?: string,
    villagePeople?: string,
    family?: string,
    farmer?: string,
  ) => {
    setLoading(true);

    try {
      //const expiryTime = Date.now() + SESSION_DURATION;

      await AsyncStorage.multiSet([
        ['userID', userID],
        ['bearerToken', token],
        ['username', username],
        ['isProfileComplete', profileComplete],
      //  ['sessionExpiry', String(expiryTime)],
      ]);

      setUserID(userID);
      setToken(token);
      setUsername(username);
      setIsProfileComplete(profileComplete);

      if (voter !== undefined) setVoterCount(voter);
      if (villagePeople !== undefined)
        setVillagePeopleCount(villagePeople);
      if (family !== undefined) setFamilyCount(family);
      if (farmer !== undefined) setFarmerCount(farmer);

      console.log('Login session saved successfully');
    } catch (error) {
      console.log('Failed to save login session:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update dashboard counts
  const updateCounts = async (
    voter: string,
    villagePeople: string,
    family: string,
    farmer: string,
  ) => {
    try {
      setVoterCount(voter);
      setVillagePeopleCount(villagePeople);
      setFamilyCount(family);
      setFarmerCount(farmer);

      await AsyncStorage.multiSet([
        ['voterCount', voter],
        ['villagePeopleCount', villagePeople],
        ['familyCount', family],
        ['farmerCount', farmer],
      ]);

      console.log('Counts saved successfully');
    } catch (error) {
      console.log('Failed to save counts:', error);
    }
  };

  // Logout and clear authentication session
  const logout = async () => {
    setLoading(true);

    try {
      await AsyncStorage.multiRemove(AUTH_KEYS);

      setUserID(null);
      setToken(null);
      setUsername(null);
      setIsProfileComplete(null);

      console.log('Logout successful');
    } catch (error) {
      console.log('Failed to clear session:', error);

      // Do not keep the user authenticated in memory
      setUserID(null);
      setToken(null);
      setUsername(null);
      setIsProfileComplete(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userID,
        token,
        username,
        isProfileComplete,
        loading,
        voterCount,
        villagePeopleCount,
        familyCount,
        farmerCount,
        login,
        logout,
        updateCounts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
