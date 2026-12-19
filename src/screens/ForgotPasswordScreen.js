import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenBackground from '../components/ScreenBackground';
import TextField from '../components/TextField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { COLORS, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../theme';

// FORGOT PASSWORD SCREEN (opened from Login)
//
// It will hold:
//   - the background image
//   - title "Forgot Password"                     Bold 30, primary, centred
//   - subtitle "Enter your email and we'll send you a link to reset your
//     password"                                   SemiBold 20, centred
//   - state: email, sent (true/false)
//   - Email input and a "Send reset link" button
//   - there is no backend: pressing the button with an email entered sets
//     sent = true, which hides the form and changes the subtitle to
//     "We've sent a reset link to <email>"
//   - "Back to login" link -> navigation.goBack()
//
// Props: { navigation }.

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (email.trim().length > 0) {
      setSent(true);
    }
  };

  return (
    <ScreenBackground contentStyle={styles.screen}>
      <Text style={styles.title}>Forgot Password</Text>
      
      <Text style={styles.subtitle}>
        {sent 
          ? `We've sent a reset link to ${email}`
          : "Enter your email and we'll send you a link to reset your password"}
      </Text>

      {!sent && (
        <View style={styles.form}>
          <TextField
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            testID="forgot-email"
          />

          <PrimaryButton
            title="Send reset link"
            onPress={handleSend}
            testID="forgot-submit"
            style={styles.submitButton}
          />
        </View>
      )}

      <SecondaryButton
        title="Back to login"
        onPress={() => navigation.goBack()}
        testID="forgot-to-login"
        style={styles.backButton}
        textStyle={styles.backText}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingVertical: 60, // From the parent style instructions for Forgot Password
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
    paddingHorizontal: SPACING.small,
  },
  form: {
    gap: SPACING.section,
  },
  submitButton: {
    // Standard margin handled by the gap property above
  },
  backButton: {
    marginTop: SPACING.section,
  },
  backText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.small,
  },
});