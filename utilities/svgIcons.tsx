import {
  block,
  camera,
  clearSearch,
  deleteAccount,
  password,
  plus,
  privacy,
  profile,
  shield,
  terms,
  tick,
  tickGreen,
  warning,
} from '@/assets/svg/profileSvg';
import React from 'react';
import { SvgXml } from 'react-native-svg';
import {
  backIcon,
  backIconArrow,
  bullet,
  close,
  forwardArrow,
  googleIcon,
  hidepasswordEye,
  message,
  passwordEye,
  realBackArrow,
  retry,
  search,
} from '../assets/svg/mainSvg';

const IMAGES = {
  //Common
  back: backIcon,
  backArrow: backIconArrow,
  passwordEye: passwordEye,
  hidepasswordEye: hidepasswordEye,
  search: search,
  forwardArrow: forwardArrow,
  close: close,
  realBackArrow: realBackArrow,
  bullet: bullet,
  googleIcon: googleIcon,
  retry: retry,
  message: message,

  //profile
  profile: profile,
  terms: terms,
  deleteAccount: deleteAccount,
  password: password,
  block: block,
  clearSearch: clearSearch,
  privacy: privacy,
  shield: shield,
  tick: tick,
  tickGreen: tickGreen,
  warning: warning,
  plus: plus,
  camera: camera,

  // Add empty string handler
  '': '',
};

export type IconsType =
  | ''
  //Common
  | 'back'
  | 'backArrow'
  | 'passwordEye'
  | 'hidepasswordEye'
  | 'search'
  | 'forwardArrow'
  | 'close'
  | 'realBackArrow'
  | 'bullet'
  | 'googleIcon'
  | 'retry'
  | 'message'
  //Profile
  | 'profile'
  | 'terms'
  | 'deleteAccount'
  | 'password'
  | 'block'
  | 'clearSearch'
  | 'privacy'
  | 'shield'
  | 'tick'
  | 'warning'
  | 'tickGreen'
  | 'camera'
  | 'plus';

/**
 * @param {string} icon Icon name
 * @param {number} height Height of Icon
 * @param {number} width Width of Icon
 * @param {string} color Icon Color
 */

type Props = {
  icon: IconsType;
  width?: number;
  height?: number;
  color?: string;
};

const SvgImage = (props: Props) => {
  const { icon, width = 25, height = 25, color = 'transparent' } = props;

  // Handle empty icon
  if (!icon || icon === '') {
    return null;
  }

  const image = IMAGES[icon];

  if (!image) {
    console.error(
      `${icon} svg is not added in IMAGES JSON in path > svgIcons/index.js. Please insert icon`
    );
    return null; // Return null instead of throwing error
  }

  return <SvgXml xml={image} width={width} height={height} fill={color} />;
};

export default SvgImage;
