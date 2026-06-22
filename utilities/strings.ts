const Strings = {
  APP_NAME: 'Stax',
  APP_VERSION: 'Version 1.0.0',
  PRIVACY_POLICY: 'https://www.armia.com/privacy_policy.php',
  TERMS: 'https://www.armia.com/',

  validations: {
    // Signup
    firstNameRequired: 'First name is required.',
    lastNameRequired: 'Last name is required.',
    nameRequired: 'Please enter your full name.',
    nameRequireds: 'Name is required.',
    zipRequired: 'Zip code is required.',
    invalidZipcode: 'Invalid zip code.',
    nameAlphabetsOnly: 'First name allows alphabets and single spaces only.',
    lastNameAlphabetsOnly: 'Last name allows alphabets and single spaces only.',
    nameAlphabetsOnly1: 'Name allows alphabets and single spaces only.',
    minCharsFirstName: 'First name must have at least 3 characters.',
    minCharsLastName: 'Last name must have at least 1 character.',
    maxCharsFirstName: 'Exceeded maximum character limit. Maximum allowed length is 30 characters.',
    maxCharsName: 'Exceeded maximum character limit. Maximum allowed length is 30 characters.',

    emailRequired: 'Please enter your email address.',
    incorrectEmail: 'Please enter a valid email address.',
    emailSpace: 'Spaces are not allowed.',
    passRequired: 'Please enter your password.',
    maxPass:
      'Exceeded maximum character limit for password. Maximum allowed length is 32 characters.',
    passwordLength:
      'Password must have at least 8 characters, including one uppercase letter, one lowercase letter, and one number.',
    enterNewName: 'New name cannot be the same as the old name.',

    // Change/Reset Password
    currentPassRequired: 'Current password is required.',
    oldPassRequired: 'Old password is required.',
    confirmPassRequired: 'Confirm password is required.',
    currPassRequired: 'Current password is required.',
    currPassMustHave:
      'Password must have at least 8 characters, including one uppercase letter, one lowercase letter, one special character, and one number.',
    newPassRequired: 'New password is required.',
    newPassMustHave:
      'Password must have at least 8 characters, including one uppercase letter, one lowercase letter, one special character, and one number.',
    passConfirmNoMatch: 'Confirm password and new password do not match.',
    passwordMissmatch: 'Confirm password and password do not match.',

    // Login
    passwordRequired: 'Please enter your password.',
    incorrectPassword: 'Incorrect password.',
    firstspacePassword: 'Password must not contain spaces.',
    maxPassword: 'Password must be at most 20 characters.',
    passwordCharacters:
      'Password must contain at least one number, one special character, and one uppercase letter.',
    invalidOtp: 'Invalid OTP! Please try again.',

    phoneNumberRequired: 'Please enter your mobile number.',
    phoneNumberInvalid: 'Please enter a valid mobile number.',
    // Complete Profile
    usernameRequired: 'Please choose a username.',
    usernameInvalid:
      'Username can contain letters, numbers, underscores and dots (3-20 chars).',
    dobRequired: 'Please select your date of birth.',
    ageMustBe18: 'You must be at least 18 years old.',
    maxCharsBio: 'Bio must be 300 characters or fewer.',
  },

  numbers: {
    0: '0',
    1: '1',
    2: '2',
    3: '3',
    4: '4',
    5: '5',
    6: '6',
    7: '7',
    8: '8',
    9: '9',
  },

  common: {
    invalidDate: 'Invalid date',
    joined: 'Joined',
    unknown: 'Unknown',
    continue: 'Continue',
    cancel: 'Cancel',
    email: 'Email',
    submit: 'Submit',
    emailAdd: 'Email',
    oldPassword: 'Old Password',
    enterOldPassword: 'Enter your old password',
    changePassword: 'Change Password',
    password: 'Password',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    back: 'Back',
    name: 'Name',
    number: 'Mobile Number',
    yes: 'Yes',
    no: 'No',
    delete: 'Delete',
    logout: 'Logout',
    log_out: 'Log Out',
    skip: 'Skip',
    terms: 'Terms and Conditions',
    privacy: 'Privacy Policy',
    save: 'Save',
    adds: 'Add',
    update: 'Update',
    del: 'Yes, Delete',
    okay: 'Okay',
    updateNow: 'Update Now',
    add: 'Add',
    upload: 'Upload',
    Success: 'Success',
  },

  placeholder: {
    fullname: 'Enter your name',
    firstname: 'Enter your first name',
    lastname: 'Enter your last name',
    zip: 'Enter your zip code',
    email: 'Enter your email',
    password: 'Enter your password',
    confirmPassword: 'Confirm your password',
    currentPass: 'Enter your current password',
    newPass: 'Enter your new password',
    confirmPass: 'Confirm your password',
    name: 'Name',
    age: 'Age',
    gender: 'Gender',
    location: 'Location',
    number: 'Enter your mobile number',
    searchUser: 'Search people...',
    searchCat: 'Search categories...',
    category: 'Enter category',
    // Profile completion for service provider
    social: 'Enter your social security number',
    address: 'Enter your address',
    bio: 'Enter your bio',
    price: 'Enter your price',
  },

  permission: {
    noPermissionCamera: 'Camera permission not granted.',
    noPermissionCameraDesc:
      'Stax requires camera access to take pictures. If disabled, you cannot use the camera.',
    noPermissionGallery: 'Storage permission not granted.',
    noPermissionGalleryDesc:
      'Stax requires storage access to open the gallery. If disabled, you cannot access the gallery.',
    noPermissionDoc: 'Storage permission not granted.',
    noPermissionDocDesc: 'Stax requires storage access. If disabled, you cannot open documents.',

    allow: 'Enable',
    cancel: 'Cancel',
    camera: 'Camera',
    gallery: 'Gallery',
    ok: 'OK',
  },

  empty: {
    noNetwork: 'No Internet Connection',
    noNetworkDesc:
      'You are not connected to the internet. Ensure Wi-Fi is on, Airplane Mode is off, and try again.',
    noNotification: 'No Notifications Yet!',
    noNotificationsub:
      "You don't have any notifications right now. We will notify you when new ones arrive.",
    nothingSerach: 'No Search Results',
    nothingSerachDesc:
      'Your search history is currently empty. Start exploring by entering a keyword or phrase in the search bar above.',
    oops: 'Oops!',
    no: 'No data found',
    back: 'Back to Home',
  },

  alert: {
    areuSure: 'Are you sure?',
    logout: 'Are you sure you want to log out?',
    logoutSub: 'You can log back into your account anytime. Are you sure you want to log out?',
    deleteAccSub: 'Are you sure you want to delete your account?',
    deleteAcc: 'Delete Account',
    deleteAccBtn: 'Yes, Delete',
    terminatedAcc: 'Account Deleted',
    terminatedAcctSub:
      'Your account has been deleted. You no longer have access to your data or services. Please contact support if you need assistance.',
    inActiveTitle: 'Oops!',
    inActiveSub:
      'It seems your account is inactive. Please contact the event manager for more details.',
    inActiveAcc: 'Inactive Account',
    inActiveAccSub:
      'It seems your account is inactive. Please contact the event manager for more details.',
  },

  error: {
    default: 'Something went wrong. Please try again later.',
    apiError: 'Something went wrong. Please check your network connection or try again later.',
  },

  onboarding: {
    signin: {
      title: 'Welcome Back',
      desc1: 'Sign in to continue',
      error: 'Sign-in error',
    },
    signup: {
      title: 'Let’s get started',
      desc1: "Welcome!\nLet's get you started.",
      desc2: "Let's get you started.",
      error: 'Sign-up error',
      privacy: 'By signing up, you agree to our',
      and: 'and',
    },
    forgotpassword: {
      title: 'Forgot Password?',
      desc1: 'Don’t worry! It happens.\nPlease enter your email address.',
      desc2: 'Please enter your email address.',
      submit: 'Submit',
      error: 'Please enter a valid email address.',
    },
    signUp: 'Sign Up',
    signIn: 'Sign In',
    login: 'Login',
    forgotPassword: 'Forgot Password?',
  },

  profile: {
    profile: 'Profile',
    editProfile: 'Edit Profile',
    profileDesc: 'Your profile is currently empty.',
    dummyName: 'Jack Henry',
    dummyJoined: 'Joined Jan 10, 2024',
    Save: 'Save',
    scannedWineHistory: 'Scanned Wine History',
    favouritedWineList: 'Favourited Wine List',
    termsAndConditions: 'Terms & Conditions',
    wineBasics: 'Wine Basics',
    privacyPolicy: 'Privacy Policy',
    changePassword: 'Change Password',
    logout: 'Log Out',
    deleteAccount: 'Delete Account',
    deleteMessage: 'Please enter your password to confirm account deletion.',
  },

  resultPage: {
    header: 'Back to Home',
    dummyTitle: 'Costa Lazaridi Amethystos Rouge',
    origin: 'Origin:',
    vintage: 'Vintage:',
    duummyOrigin: 'Greece',
    dummyYear: '2018',
    note: 'Notes',
    noteSub: 'Add your notes',
    love: 'Lovely drinks, only for you...',
    loveSub: 'Have a sip...',
    shop: 'Shop from external store',
  },

  home: {
    name: 'Hello, Jack Henry',
    tap: 'Tap to Scan Wine',
    hello: 'Hello,',
    jack: 'Jack Henry',
    processing: 'Processing the image...',
  },

  headerTitle: {
    home: 'Home',
    profile: 'Profile',
    resultPage: 'Result Page',
    favouritedWineList: 'Favourited Wine List',
    editProfile: 'Edit Profile',
  },

  toastMessage: {
    profileUpdate: 'Profile updated successfully.',
    passwordUpdate: 'Password updated successfully.',
    accountDelete: 'Account deleted successfully.',
    failedUpdate: 'Failed to update profile.',
    profileImageUpdate: 'Profile image updated successfully.',
    info: {
      update: 'Please update your name or profile image before saving.',
    },
  },
};

export default Strings;
