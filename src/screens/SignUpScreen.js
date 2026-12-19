import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenBackground from '../components/ScreenBackground';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import FormError from '../components/FormError';
import SocialRow from '../components/SocialRow';
import { useAuth } from '../context/AuthContext';
import { isEmail } from '../lib/validate';
import { COLORS, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../theme';

// SIGN UP SCREEN
//
// It will hold:
//   - the background image
//   - title "Create Account"                      Bold 30, primary, centred
//   - subtitle "Create an account so you can explore all the existing jobs"
//                                                 SemiBold, centred
//   - state: email, password, confirm, error
//   - Email, Password and Confirm Password inputs
//   - an error message in red
//   - "Sign up" button, checked in this order:
//       1. not a valid email            -> "Enter a valid email"
//          (use isEmail from '../lib/validate')
//       2. password under 6 characters  -> "Password must be at least 6 characters"
//       3. password !== confirm         -> "Passwords do not match"
//       4. email already in the users JSON -> "An account with this email already exists"
//       5. otherwise add { email, password, name: '', dob: '', gender: '',
//          createdAt: Date.now() } to the users array, save it to AsyncStorage
//          and log the new user in
//   - "Already have an account" link -> navigation.navigate('Login')
//   - "Or continue with" and the three social images
//
// Props: { navigation }.

export default function SignUpScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  
  const { signUp } = useAuth();

  const handleSignUp = async () => {
    if (!isEmail(email)) {
      setError('Enter a valid email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    
    setError('');
    
    try {
      // signUp from AuthContext handles checking for existing users, creating
      // the new user object, saving it, and updating the session
      await signUp(email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ScreenBackground contentStyle={styles.screen} testID="signup-screen">
      <Text style={styles.title}>Create Account</Text>
      
      <Text style={styles.subtitle}>
        Create an account so you can experience all the existing jobs
      </Text>

      <View style={styles.form}>
        <TextField
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          testID="signup-email"
        />
        
        <TextField
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          testID="signup-password"
        />

        <TextField
          placeholder="Confirm Password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          testID="signup-confirm"
        />
      </View>

      <FormError message={error} testID="signup-error"/>

      <PrimaryButton
        title="Sign up"
        onPress={handleSignUp}
        testID="signup-submit"
        style={styles.submitButton}
      />

      <SecondaryButton
        title="Already have an account"
        onPress={() => navigation.navigate('Login')}
        testID="signup-to-login"
        textStyle={styles.loginText}
        style={styles.loginButton}
      />

      <SocialRow />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingVertical: 60, // From the parent style instructions for Sign Up
  },
  title: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.title,
    color: COLORS.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: FONT_SIZES.subtitle,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: SPACING.section,
    marginBottom: SPACING.section * 2,
  },
  form: {
    gap: SPACING.field,
  },
  submitButton: {
    marginTop: SPACING.section,
  },
  loginButton: {
    marginTop: SPACING.small,
  },
  loginText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.small,
  },
});