import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors, font } from '../../themes';
import SvgImage from '../../utilities/svgIcons';
import styles from './style';

interface InputTextFieldProps {
  placeholder: string;
  iconRight?: any;
  iconLeft?: any;
  inputTitle?: string;
  value: string;
  onChangeText?: any;
  editable?: boolean;
  maxLength?: number;
  keyboardType?: string;
  error: string;
  textInputProps?: any;
  showPasswordEye?: boolean;
  passEyePress?: Function;
  imp?: boolean;
  autoFocus?: boolean;
  onSubmitEdit?: Function;
  inputRef?: any;
  onFocus?: Function;
  tint?: boolean;
  fontFamily?: string;
}

const InputTextField = ({
  placeholder,
  iconRight,
  iconLeft,
  inputTitle,
  value,
  onChangeText,
  editable = true,
  maxLength,
  keyboardType = 'default',
  error = '',
  textInputProps,
  showPasswordEye = false,
  passEyePress,
  imp,
  autoFocus = false,
  onSubmitEdit,
  inputRef,
  onFocus,
  tint,
  fontFamily = font.regular,
}: InputTextFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hidden, setHidden] = useState(false);

  const renderTitleText = () => {
    return (
      <Text style={styles.titleText}>
        {inputTitle}
        <Text style={{ color: colors.red }}>{imp ? ' *' : ''}</Text>
      </Text>
    );
  };

  return (
    <View>
      {inputTitle && renderTitleText()}
      <View
        style={[
          styles.container,
          {
            borderColor: isFocused
              ? colors.border
              : editable === false
              ? colors.textInputGray
              : error !== ''
              ? colors.error
              : colors.inputBorder,
            // backgroundColor: tint
            //   ? colors.textInputGray
            //   : editable === false
            //     ? colors.offWhite
            //     : colors.white,
          },
        ]}>
        <View style={styles.iconsContainer} removeClippedSubviews={showPasswordEye ? true : false}>
          {iconLeft && <SvgImage icon={iconLeft} width={24} height={24} />}
          <TextInput
            ref={inputRef}
            {...textInputProps}
            style={[
              styles.input,
              {
                marginEnd: showPasswordEye ? 20 : 0,
                fontFamily: fontFamily,
                color: editable === false ? colors.black : colors.black,
              },
            ]}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholderTxt}
            value={value}
            onChangeText={onChangeText}
            onFocus={() => {
              setIsFocused(true);
              onFocus && onFocus();
            }}
            onBlur={() => setIsFocused(false)}
            keyboardType={keyboardType}
            editable={editable}
            maxLength={maxLength}
            contextMenuHidden={showPasswordEye ? true : false}
            autoFocus={autoFocus}
            onSubmitEditing={onSubmitEdit}
            secureTextEntry={showPasswordEye ? !hidden : false} 
          />

          {showPasswordEye && renderPasswordEye()}
          {iconRight && <SvgImage icon={iconRight} width={18} height={18} />}
        </View>
      </View>

      {error !== '' && error !== undefined ? (
        <Text style={styles.inputErrorText}>{error}</Text>
      ) : null}
    </View>
  );

  function renderPasswordEye() {
    return (
      <TouchableOpacity
        style={styles.passEyeContainer}
        onPress={() => {
          setHidden(!hidden);
          passEyePress && passEyePress();
        }}>
        <SvgImage icon={hidden ? 'passwordEye' : 'hidepasswordEye'} height={22} width={22} />
      </TouchableOpacity>
    );
  }
};

export default InputTextField;
