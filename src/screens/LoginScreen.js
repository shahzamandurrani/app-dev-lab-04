import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import ScreenBackground from '../components/ScreenBackground';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import FormError from '../components/FormError';
import SocialRow from '../components/SocialRow';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../theme';

// LOGIN SCREEN
//
// It will hold:
//   - the background image, as on every screen
//   - title "Login here"                         Bold 30, primary, centred
//   - subtitle "Welcome back you've been missed!" SemiBold 20, centred
//   - state: email, password, error
//   - Email input and Password input (secureTextEntry); the border turns
//     primary while an input is focused
//   - "Forgot your password?" (right aligned)
//         -> navigation.navigate('ForgotPassword')
//   - an error message in red when login fails
//   - "Sign in" button:
//       1. empty email or password -> show "Enter your email and password"
//       2. read the users JSON from AsyncStorage and find a user with the
//          same email (lower-case, trimmed) and password
//       3. not found -> show "Incorrect email or password"
//       4. found -> save them as the logged-in user; the app then shows the
//          dashboard (no navigate call needed)
//   - "Create new account" link -> navigation.navigate('SignUp')
//   - "Or continue with" and the Google / Facebook / Apple images
//     (src/assets/images/*.png); they do nothing yet
//
// Props: { navigation }.

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { logIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Enter your email and password');
      return;
    }
    
    setError('');
    
    try {
      await logIn(email, password);
      // Navigation is handled automatically by App.js swapping the navigator
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ScreenBackground contentStyle={styles.screen} testID="login-screen">
      <Text style={styles.title}>Login here</Text>
      
      <Text style={styles.subtitle}>
        Welcome back you've{'\n'}been missed!
      </Text>

      <View style={styles.form}>
        <TextField
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          testID="login-email"
        />
        
        <TextField
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          testID="login-password"
        />
      </View>

      <Pressable 
        style={styles.forgotLink} 
        onPress={() => navigation.navigate('ForgotPassword')}
        testID="login-forgot"
      >
        <Text style={styles.forgotText}>Forgot your password?</Text>
      </Pressable>

      <FormError message={error} testID="login-error" />

      <PrimaryButton
        title="Sign in"
        onPress={handleLogin}
        testID="login-submit"
        style={styles.submitButton}
      />

      <SecondaryButton
        title="Create new account"
        onPress={() => navigation.navigate('SignUp')}
        testID="login-to-signup"
        textStyle={styles.createAccountText}
        style={styles.createAccountButton}
      />

      <SocialRow />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingVertical: 60, // From the parent style instructions for Login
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
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: SPACING.small,
  },
  forgotText: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: FONT_SIZES.small,
    color: COLORS.primary,
  },
  submitButton: {
    marginTop: SPACING.section,
  },
  createAccountButton: {
    marginTop: SPACING.small,
  },
  createAccountText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.small,
  },
});