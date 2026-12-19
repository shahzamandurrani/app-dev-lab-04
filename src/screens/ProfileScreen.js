import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenBackground from '../components/ScreenBackground';
import Avatar from '../components/Avatar';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING, RADIUS } from '../theme';

// PROFILE SCREEN: the only tab of the dashboard (logged-in users).
//
// It will hold:
//   - the background image (no bottom safe-area padding: the tab bar is there)
//   - title "Profile"                              Bold 30, primary, centred
//   - a round avatar showing the user's initials (from the name, or the first
//     letter of the email when there is no name yet); stands in for a photo
//   - the user's name ("Add your name" if empty) and email under it
//   - a card with one row per detail, label left and value right:
//       Full name, Email, Date of birth, Gender, Member since (from createdAt)
//     an empty value shows "Not set"
//   - "Update Profile" button -> navigation.navigate('EditProfile')
//   - "Log out" link: clear the logged-in user; the app goes back to Welcome
//
// Props: { navigation }. The user comes from wherever you keep the
// logged-in user (for example a context shared by the whole app).

export default function ProfileScreen({ navigation }) {
  const { user, logOut } = useAuth();

  // Format the createdAt timestamp (e.g. "25 Sept 2026")
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Not set';

  return (
    <ScreenBackground edges={['top', 'left', 'right']} contentStyle={styles.screen} testID="profile-screen">
      <Text style={styles.title}>Profile</Text>

      <View style={styles.header}>
        <Avatar user={user} testID="profile-avatar" />
        
        <Text style={styles.name} testID="profile-name">
          {user?.name ? user.name : 'Add your name'}
        </Text>
        
        <Text style={styles.email} testID="profile-email">
          {user?.email}
        </Text>
      </View>

      <View style={styles.card}>
        <ProfileRow label="Full name" value={user?.name} testID="profile-row-name" />
        <ProfileRow label="Email" value={user?.email} testID="profile-row-email" />
        <ProfileRow label="Date of birth" value={user?.dob} testID="profile-row-dob" />
        <ProfileRow label="Gender" value={user?.gender} testID="profile-row-gender" />
        <ProfileRow label="Member since" value={memberSince} testID="profile-row-member" noBorder />
      </View>

      <PrimaryButton
        title="Update Profile"
        onPress={() => navigation.navigate('EditProfile')}
        testID="profile-update"
        style={styles.updateButton}
      />

      <SecondaryButton
        title="Log out"
        onPress={logOut}
        testID="profile-logout"
        style={styles.logoutButton}
        textStyle={styles.logoutText}
      />
    </ScreenBackground>
  );
}

// Helper component for the rows in the profile card
function ProfileRow({ label, value, testID, noBorder }) {
  return (
    <View style={[styles.row, !noBorder && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={value ? styles.rowValue : styles.rowEmpty} testID={testID}>
        {value ? value : 'Not set'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingVertical: 40,
  },
  title: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.title,
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.section,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.section,
  },
  name: {
    marginTop: SPACING.field,
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.bold, // 700
    fontSize: FONT_SIZES.title,    // 30
    color: COLORS.text,            // #000000
  },
  email: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.medium,
    fontSize: FONT_SIZES.body,     // 16
    color: COLORS.textMuted,       // #494949
  },
  card: {
    backgroundColor: COLORS.inputBg, // #F1F4FF
    borderRadius: RADIUS.input,      // 10
    paddingHorizontal: SPACING.field,
    marginBottom: SPACING.section,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: SPACING.field,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider, // #E6E9F5
  },
  rowLabel: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.medium,
    fontSize: FONT_SIZES.body,
    color: COLORS.textMuted,
  },
  rowValue: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: FONT_SIZES.body,
    color: COLORS.text,
  },
  rowEmpty: {
    fontFamily: FONTS.primary,
    fontWeight: FONT_WEIGHTS.medium,
    fontSize: FONT_SIZES.body,
    color: COLORS.tabInactive, // #9AA3C7
  },
  updateButton: {
    marginTop: SPACING.small,
  },
  logoutButton: {
    marginTop: SPACING.small,
  },
  logoutText: {
    color: COLORS.textMuted,
  }
});