import { fontSize } from '@/themes';
import SvgImage from '@/utilities/svgIcons';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomSwitch from './switch';
import { ThemedText } from './themed-text';

const SettingsItem = ({
  iconName,
  text,
  subtext,
  onPress,
  type = 'navigate',
  switchValue,
  onSwitchChange,
  disabled = false,
}: any) => (
  <TouchableOpacity onPress={onPress} style={styles.item} disabled={!onPress || disabled}>
    <View style={styles.row}>
      <SvgImage icon={iconName} width={18} />
      <View>
        <ThemedText type="subtitle" style={{ marginLeft: 12, fontSize: fontSize.medium }}>
          {text}
        </ThemedText>
        {subtext && (
          <ThemedText type="default" style={{ marginLeft: 12, fontSize: fontSize.average }}>
            {subtext}
          </ThemedText>
        )}
      </View>
    </View>
    {type === 'navigate' && <Ionicons name="chevron-forward" size={22} color="#6B7280" />}
    {type === 'switch' && <CustomSwitch value={switchValue} onValueChange={onSwitchChange} />}
  </TouchableOpacity>
);
export default SettingsItem;

const styles = StyleSheet.create({
  item: {
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  itemIcon: { marginRight: 16, width: 24 },
});
