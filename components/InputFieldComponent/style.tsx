import { StyleSheet } from 'react-native';
import { colors, font, fontSize } from '../../themes';

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    height: 54,
    backgroundColor: colors.inputFill,
    borderRadius: 8,
    marginTop: 10,
    borderColor: colors.inputBorder,
    borderWidth: 1,
  },
  focusedContainer: {
    justifyContent: 'center',
    height: 60,
    backgroundColor: colors.white,
    marginTop: 10,
    borderRadius: 50,
    // paddingHorizontal: 1,
    marginVertical: 10,
    borderColor: 'rgba(155,176,104,0.25)',
    borderWidth: 5,
  },
  innerContainer: {
    justifyContent: 'center',
    height: 49,
    //backgroundColor: colors.white,
    borderRadius: 50,
    // marginVertical: 10,
    // shadowColor: colors.black,
    // shadowOffset: {width: 2, height: 2},
    // shadowOpacity: 0.2,
    // shadowRadius: 10,
    borderWidth: 1,
    //borderColor: colors.white,
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignContent: 'center',
    paddingHorizontal: 22.44,
  },
  input: {
    flex: 1,
    fontSize: fontSize.medium,
    fontFamily: font.regular,
    color: colors.black,
    height: 52,
  },
  icon: {
    marginRight: 10,
  },
  titleText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.lightGrayTitle,
    //lineHeight: 13.5
  },
  placeholderText: {
    fontSize: fontSize.medium,
    fontFamily: font.regular,
    color: colors.placeHolderText,
  },
  inputErrorText: {
    fontFamily: font.regular,
    fontSize: fontSize.small,
    color: colors.error,
    lineHeight: 18,
    marginTop: 10,
  },
  passEyeContainer: {
    width: 25,
    marginHorizontal: 15,
    tintColor: colors.white,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    zIndex: 5,
  },
  passEyeImage: {
    height: 25,
    width: 25,
    tintColor: colors.black,
    alignSelf: 'flex-end',
  },
});

export default styles;
