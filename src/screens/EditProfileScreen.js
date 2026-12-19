import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenBackground from '../components/ScreenBackground';
import Avatar from '../components/Avatar';
import TextField from '../components/TextField';
import GenderPicker from '../components/GenderPicker';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import FormError from '../components/FormError';
import { useAuth } from '../context/AuthContext';
import { formatDob, isValidDob } from '../lib/validate';
import { COLORS, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../theme';

// UPDATE PROFILE SCREEN (opened from Profile)
//
// It will hold:
//   - the background image
//   - title "Update Profile"                      Bold 30, primary, centred
//   - the avatar again, with initials that follow the name as it is typed
//   - state: name, dob, gender, error, each starting from the current user
//   - "Full name" input (required)
//   - "Date of birth" input: number pad, typed as DD/MM/YYYY with the slashes
//     added automatically; must be a real date between 1900 and today
//     (use formatDob and isValidDob from '../lib/validate')
//   - "Gender": two options side by side, Male and Female; the chosen one is
//     filled with primary
//   - an error message in red
//   - "Save" button: check the fields, merge { name, dob, gender } into this
//     user inside the users JSON, save it to AsyncStorage, update the
//     logged-in user, then navigation.goBack()
//   - "Cancel" link -> navigation.goBack() without saving
//
// Props: { navigation }.

export default function EditProfileScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  
  // Initialize state from the current logged-in user
  const [name, setName] = useState(user?.name || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Full name is required');
      return;
    }
    
    if (dob && !isValidDob(dob)) {
      setError('Enter a valid date of birth (DD/MM/YYYY)');
      return;
    }
    
    setError('');
    
    try {
      await updateProfile({
        name: name.trim(),
        dob,
        gender
      });
      navigation.goBack();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ScreenBackground contentStyle={styles.screen} testID="edit-profile-screen">
      <Text style={styles.title}>Update Profile</Text>

      <View style={styles.avatarContainer}>
        {/* Pass an on-the-fly user object so the avatar updates as they type */}
        <Avatar user={{ email: user?.email, name }} size={100} testID="profile-avatar" />
      </View>

      <View style={styles.form}>
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Full name</Text>
          <TextField
            placeholder="Full name"
            value={name}
            onChangeText={setName}
            testID="edit-name"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Date of birth</Text>
          <TextField
            placeholder="DD/MM/YYYY"
            value={dob}
            onChangeText={(text) => setDob(formatDob(text))}
            keyboardType="number-pad"
            testID="edit-dob"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Gender</Text>
          <GenderPicker 
            value={gender}
            onChange={setGender}
          />
        </View>
      </View>

      <FormError message={error} />

      <PrimaryButton
        title="Save"
        onPress={handleSave}
        testID="edit-save"
        style={styles.saveButton}
      />

      <SecondaryButton
        title="Cancel"
        onPress={() => navigation.goBack()}
        testID="edit-cancel"
        textStyle={styles.cancelText}
        style={styles.cancelButton}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingVertical: 60, 
  },
  title: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.title,
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.section,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: SPACING.section,
  },
  form: {
    gap: SPACING.field,
  },
  fieldContainer: {
    gap: SPACING.small,
  },
  label: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.medium,
    fontSize: FONT_SIZES.small,
    color: COLORS.text,
  },
  saveButton: {
    marginTop: SPACING.section, // 60 height and 10 radius are inside PrimaryButton
  },
  cancelButton: {
    marginTop: SPACING.small,
  },
  cancelText: {
    color: COLORS.textMuted, // 
    fontSize: FONT_SIZES.small, // 
  },
});