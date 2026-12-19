import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { COLORS, SIZES, RADIUS, BORDER, FONTS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../theme';

// Gender on Update Profile: two options side by side, Male and Female.

export const GENDERS = ['Male', 'Female'];

// Props: value (the chosen gender, or ''), onChange (called with the new one)
export default function GenderPicker({ value, onChange }) {
  // A row (flexDirection 'row', gap SPACING.small) with one Pressable per
  // GENDERS entry (map; key the gender, testID `gender-male` / `gender-female`,
  // accessibilityRole "radio"), pressing it calls onChange(gender).
  //
  // Each option looks like an input: flex 1, height SIZES.inputHeight,
  // borderRadius RADIUS.input, borderWidth BORDER.input, COLORS.inputBg,
  // text centred in COLORS.textMuted, FONT_WEIGHTS.medium, FONT_SIZES.body.
  //
  // The selected one (value === gender) is filled with COLORS.primary and its
  // text is COLORS.white, FONT_WEIGHTS.semiBold.
  return (
    <View style={{ flexDirection: 'row', gap: SPACING.small }}>
      {GENDERS.map((gender) => {
        const isSelected = value === gender;

        return (
          <Pressable
            key={gender}
            testID={`gender-${gender.toLowerCase()}`}
            accessibilityRole="radio"
            onPress={() => onChange(gender)}
            style={{
              flex: 1,
              height: SIZES.inputHeight,
              borderRadius: RADIUS.input,
              borderWidth: BORDER.input,
              borderColor: COLORS.border, // Matching the un-focused input border behavior
              backgroundColor: isSelected ? COLORS.primary : COLORS.inputBg,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: isSelected ? COLORS.white : COLORS.textMuted,
                fontFamily: FONTS.primary,
                fontWeight: isSelected ? FONT_WEIGHTS.semiBold : FONT_WEIGHTS.medium,
                fontSize: FONT_SIZES.body,
              }}
            >
              {gender}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}