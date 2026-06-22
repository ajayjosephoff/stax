import moment from 'moment-timezone';
import { Dimensions, Platform } from 'react-native';
// import {getTimeZone} from 'react-native-localize';

export const convertTimeZone = (
  dateTime: any, // You may want to change this to a more specific type
  type: string,
  timeZone: string
) => {
  const fromTimeZone = 'America/Chicago'; // The source timezone
  const toTimeZone = timeZone; // The target timezone
  const chicagoTime = moment.tz(dateTime, fromTimeZone);

  if (!chicagoTime.isValid()) {
    console.error('Invalid dateTime provided:', dateTime);
    return null;
  }

  const convertedTime = chicagoTime.clone().tz(toTimeZone);
  const convertedDate = convertedTime?.format('DD MMM, YYYY');

  return convertedDate;
};

export function capitalizeFirstLetter(string: string) {
  return string?.charAt(0).toUpperCase() + string?.slice(1);
}
export function smallFirstLetter(string: string) {
  return string?.charAt(0).toLocaleLowerCase() + string?.slice(1);
}

const majorVersionIOS = parseInt(Platform.Version, 10);

export const getTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 604800)}w ago`;
};

export const isAutoFillSupported = Platform.OS === 'ios' && majorVersionIOS >= 12;

export default { isAutoFillSupported };
