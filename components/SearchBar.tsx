import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../themes';

type Props = {
  value: string;
  placeholder?: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  onSubmitEditing?: () => void;
};

export default function SearchBar({
  value,
  placeholder = 'Search profile',
  onChangeText,
  onClear,
  onSubmitEditing,
}: Props) {
  const showClear = useMemo(() => value.length > 0, [value]);

  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={colors.placeHolderText} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeHolderText}
        style={styles.input}
        returnKeyType="search"
        autoCapitalize="none"
        onSubmitEditing={() => onSubmitEditing?.()}
      />
      {showClear ? (
        <TouchableOpacity onPress={onClear} style={styles.clearBtn}>
          <Ionicons name="close" size={16} color={colors.placeHolderText} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputFill,
    borderRadius: 55,
    paddingHorizontal: 12,
    height: 54,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: colors.black, paddingVertical: 8 },
  clearBtn: { marginLeft: 6 },
});
