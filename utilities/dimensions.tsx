import { Dimensions } from 'react-native';
const dWidth = Dimensions.get('window').width;
const dHeight = Dimensions.get('window').height;

export const Dimension = {
  width: dWidth,
  height: dHeight,
};
export const heightRatio = dHeight / 844;
export const widthRatio = dWidth / 390;

export const metrics = {
  marginHorizontal: 16,
  marginVertical: 10,
  section: 25,
  baseMargin: 10,
  doubleBaseMargin: 20,
  smallMargin: 5,
  doubleSection: 50,
  horizontalLineHeight: 1,
  buttonRadius: 0,
  buttonRadius16: 16,
  buttonRadius8: 8,
  icons: {
    tiny: 15,
    small: 20,
    medium: 30,
    large: 45,
    xl: 50,
  },
  images: {
    small: 20,
    medium: 40,
    large: 60,
    logo: 200,
  },
};
