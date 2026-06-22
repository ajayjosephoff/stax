import strings from './strings';

const EMAIL_REG = /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,62}$/;

const NAME_REG = /^[A-Za-z\s]+$/;
export const UPPERCASE = /[A-Z]/;
export const LOWERCASE = /[a-z]/;
export const NUMBER = /[0-9]/;
export const SPECIAL_CHAR = /[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]/;
const USERNAME_REG = /^[a-zA-Z0-9_.]{3,20}$/;

type LoginFormType = { email: string; password: string };
type LoginReturnType = {
  emailError: string;
  passwordError: string;
  status: boolean;
};

export const loginValidation = ({ email, password }: LoginFormType): LoginReturnType => {
  let emailError = '';
  let passwordError = '';
  let validation = true;

  if (!email?.trim()) {
    emailError = strings.validations.emailRequired;
    validation = false;
  } else if (/^\s|\s$/.test(email)) {
    emailError = strings.validations.emailSpace;
    validation = false;
  } else if (!EMAIL_REG.test(email)) {
    emailError = strings.validations.incorrectEmail;
    validation = false;
  }

  if (!password?.trim()) {
    passwordError = strings.validations.passwordRequired;
    validation = false;
  } else if (password.startsWith(' ')) {
    passwordError = strings.validations.firstspacePassword;
    validation = false;
  }

  return { emailError, passwordError, status: validation };
};

type MobileNumberFormType = { mobNo: string };
type MobileNumberReturnType = { mobError: string; status: boolean };

export const MobileNumberValidation = ({ mobNo }: MobileNumberFormType): MobileNumberReturnType => {
  let mobError = '';
  let validation = true;

  if (!mobNo?.trim()) {
    mobError = strings.validations.phoneNumberRequired;
    validation = false;
  } else if (mobNo === '000 000 0000') {
    mobError = strings.validations.phoneNumberInvalid;
    validation = false;
  }

  return { mobError, status: validation };
};

type EmailValidateType = { email: string };
type EmailReturnType = { emailError: string; status: boolean };

export const emailValidation = ({ email }: EmailValidateType): EmailReturnType => {
  let emailError = '';
  let validation = true;

  if (!email?.trim()) {
    emailError = strings.validations.emailRequired;
    validation = false;
  } else if (/^\s|\s$/.test(email)) {
    emailError = strings.validations.emailSpace;
    validation = false;
  } else if (!EMAIL_REG.test(email)) {
    emailError = strings.validations.incorrectEmail;
    validation = false;
  }

  return { emailError, status: validation };
};

type SignUpFormType = {
  firstname?: string;
  lastname?: string;
  email: string;
  mobile?: string;
  password: string;
  zip?: string;
};
type SignUpReturnType = {
  firstnameError: string;
  lastnameError: string;
  emailError: string;
  mobileError: string;
  passwordError: string;
  zipError: string;
  status: boolean;
};

export const signUpValidation = ({
  firstname,
  email,
  password,
}: SignUpFormType): SignUpReturnType => {
  let firstnameError = '';
  let lastnameError = '';
  let emailError = '';
  let mobileError = '';
  let passwordError = '';
  let zipError = '';
  let validation = true;

  // Email
  if (!email?.trim()) {
    emailError = strings.validations.emailRequired;
    validation = false;
  } else if (/^\s|\s$/.test(email)) {
    emailError = strings.validations.emailSpace;
    validation = false;
  } else if (!EMAIL_REG.test(email)) {
    emailError = strings.validations.incorrectEmail;
    validation = false;
  }

  // Firstname
  if (firstname) {
    if (!NAME_REG.test(firstname) || firstname.includes('  ')) {
      firstnameError = strings.validations.nameAlphabetsOnly;
      validation = false;
    } else if (firstname.length < 3) {
      firstnameError = strings.validations.minCharsFirstName;
      validation = false;
    } else if (firstname.length > 30) {
      firstnameError = strings.validations.maxCharsFirstName;
      validation = false;
    }
  }
  

  // Password
  if (!password?.trim()) {
    passwordError = strings.validations.passwordRequired;
    validation = false;
  } else if (
    password.length < 8 ||
    !UPPERCASE.test(password) ||
    !LOWERCASE.test(password) ||
    !NUMBER.test(password) ||
    !SPECIAL_CHAR.test(password)
  ) {
    passwordError = strings.validations.newPassMustHave;
    validation = false;
  }

  return {
    emailError,
    firstnameError,
    lastnameError,
    mobileError,
    passwordError,
    zipError,
    status: validation,
  };
};

export const validateName = ({
  firstname,
  oldName,
}: {
  firstname?: string;
  oldName?: string;
}): { firstnameError: string; status: boolean } => {
  let firstnameError = '';
  let validation = true;

  if (!firstname?.trim()) {
    firstnameError = strings.validations.nameRequired;
    validation = false;
  } else if (!NAME_REG.test(firstname) || firstname.includes('  ')) {
    firstnameError = strings.validations.nameAlphabetsOnly;
    validation = false;
  } else if (firstname.length < 3) {
    firstnameError = strings.validations.minCharsFirstName;
    validation = false;
  } else if (firstname.length > 30) {
    firstnameError = strings.validations.maxCharsFirstName;
    validation = false;
  } else if (firstname === oldName) {
    firstnameError = strings.validations.enterNewName;
    validation = false;
  }

  return { firstnameError, status: validation };
};

type ResetPassFormType = { newPassword: string; confirmPassword: string };
type ResetPassReturnType = {
  newPasswordError: string;
  confirmPasswordError: string;
  status: boolean;
};

export const resetPassValidation = ({
  newPassword,
  confirmPassword,
}: ResetPassFormType): ResetPassReturnType => {
  let newPasswordError = '';
  let confirmPasswordError = '';
  let validation = true;

  if (!newPassword?.trim()) {
    newPasswordError = strings.validations.newPassRequired;
    validation = false;
  } else if (
    newPassword.length < 8 ||
    !UPPERCASE.test(newPassword) ||
    !LOWERCASE.test(newPassword) ||
    !NUMBER.test(newPassword) ||
    !SPECIAL_CHAR.test(newPassword)
  ) {
    newPasswordError = strings.validations.newPassMustHave;
    validation = false;
  } else if (newPassword.length > 32) {
    newPasswordError = strings.validations.maxPass;
    validation = false;
  }

  if (!confirmPassword?.trim()) {
    confirmPasswordError = strings.validations.confirmPassRequired;
    validation = false;
  } else if (confirmPassword !== newPassword) {
    confirmPasswordError = strings.validations.passConfirmNoMatch;
    validation = false;
  }

  return { newPasswordError, confirmPasswordError, status: validation };
};

type ChangePassFormType = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};
type ChangePassReturnType = {
  currentPasswordError: string;
  newPasswordError: string;
  confirmPasswordError: string;
  status: boolean;
};

export const changePassValidation = ({
  currentPassword,
  newPassword,
  confirmPassword,
}: ChangePassFormType): ChangePassReturnType => {
  let currentPasswordError = '';
  let newPasswordError = '';
  let confirmPasswordError = '';
  let validation = true;

  if (!currentPassword?.trim()) {
    currentPasswordError = strings.validations.currentPassRequired;
    validation = false;
  }

  if (!newPassword?.trim()) {
    newPasswordError = strings.validations.newPassRequired;
    validation = false;
  } else if (
    newPassword.length < 8 ||
    !UPPERCASE.test(newPassword) ||
    !LOWERCASE.test(newPassword) ||
    !NUMBER.test(newPassword) ||
    !SPECIAL_CHAR.test(newPassword)
  ) {
    newPasswordError = strings.validations.newPassMustHave;
    validation = false;
  }

  if (!confirmPassword?.trim()) {
    confirmPasswordError = strings.validations.confirmPassRequired;
    validation = false;
  } else if (confirmPassword !== newPassword) {
    confirmPasswordError = strings.validations.passConfirmNoMatch;
    validation = false;
  }

  return {
    currentPasswordError,
    newPasswordError,
    confirmPasswordError,
    status: validation,
  };
};

// Complete Profile Validation
type CompleteProfileFormType = {
  username: string;
  fullName: string;
  dob: string | Date | undefined;
  bio?: string;
};
type CompleteProfileReturnType = {
  usernameError: string;
  fullNameError: string;
  dobError: string;
  bioError: string;
  status: boolean;
};

const parseDateFromMMDDYYYY = (value?: string | Date): Date | undefined => {
  if (!value) return undefined;
  if (value instanceof Date) return value;
  const trimmed = value.trim();
  const parts = trimmed.split('/');
  if (parts.length !== 3) return undefined;
  const [mmStr, ddStr, yyyyStr] = parts;
  const mm = Number(mmStr);
  const dd = Number(ddStr);
  const yyyy = Number(yyyyStr);
  if (!mm || !dd || !yyyy) return undefined;
  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return undefined;
  return d;
};

const getAge = (date: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const m = today.getMonth() - date.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
    age--;
  }
  return age;
};

export const completeProfileValidation = ({
  username,
  fullName,
  dob,
  bio,
}: CompleteProfileFormType): CompleteProfileReturnType => {
  let usernameError = '';
  let fullNameError = '';
  let dobError = '';
  let bioError = '';
  let validation = true;

  // Username
  if (!username?.trim()) {
    usernameError = strings.validations.usernameRequired;
    validation = false;
  } else if (!USERNAME_REG.test(username)) {
    usernameError = strings.validations.usernameInvalid;
    validation = false;
  }

  // Full name
  if (!fullName?.trim()) {
    fullNameError = strings.validations.nameRequired;
    validation = false;
  } else if (!NAME_REG.test(fullName) || fullName.includes('  ')) {
    fullNameError = strings.validations.nameAlphabetsOnly1;
    validation = false;
  } else if (fullName.length > 30) {
    fullNameError = strings.validations.maxCharsName;
    validation = false;
  }

  // DOB
  const d = parseDateFromMMDDYYYY(dob as any);
  if (!dob || !d) {
    dobError = strings.validations.dobRequired;
    validation = false;
  } else if (getAge(d) < 18) {
    dobError = strings.validations.ageMustBe18;
    validation = false;
  }

  // Bio is optional; enforce max length if provided
  if (bio && bio.length > 300) {
    bioError = strings.validations.maxCharsBio ?? '';
    validation = false;
  }

  return { usernameError, fullNameError, dobError, bioError, status: validation };
};

type EditProfileFormType = {
  fullName: string;
  bio?: string;
  profileImage?: string | null;
};

type EditProfileReturnType = {
  fullNameError: string;
  bioError: string;
  profileImageError: string;
  status: boolean;
};

export const editProfileValidation = ({
  fullName,
  bio,
  profileImage,
}: EditProfileFormType): EditProfileReturnType => {
  let fullNameError = '';
  let bioError = '';
  let profileImageError = '';
  let validation = true;

  // ✅ Full Name validation
  if (!fullName?.trim()) {
    fullNameError = strings.validations.nameRequired;
    validation = false;
  } else if (!NAME_REG.test(fullName) || fullName.includes('  ')) {
    fullNameError = strings.validations.nameAlphabetsOnly1;
    validation = false;
  } else if (fullName.length > 30) {
    fullNameError = strings.validations.maxCharsName;
    validation = false;
  }

  // ✅ Bio (optional, max 300 chars)
  if (bio && bio.length > 300) {
    bioError = strings.validations.maxCharsBio;
    validation = false;
  }

  // ✅ Profile image (optional, but you can make it required if needed)
  if (profileImage === null || profileImage === undefined || profileImage === '') {
    // If profile image is required, uncomment below:
    // profileImageError = strings.validations.profileImageRequired;
    // validation = false;
  }

  return { fullNameError, bioError, profileImageError, status: validation };
};
