import { BluetoothErrorInfo } from '../types/bluetooth';

export const COMMON_BLUETOOTH_ERRORS: BluetoothErrorInfo[] = [
  {
    id: 'user_cancelled',
    title: 'Pairing Window Was Closed',
    technicalMessage: 'User cancelled the requestDevice() chooser (NotFoundError).',
    laymanExplanation:
      'You closed or tapped outside the browser pairing window without choosing a device. Your computer did not pair with anything because the prompt was dismissed.',
    fixSteps: [
      'Tap "+ Scan for Bluetooth Devices" again.',
      'Wait for your device to show up in the browser popup list.',
      'Click on your device name, then click the blue "Pair" button.',
    ],
  },
  {
    id: 'adapter_off',
    title: 'Bluetooth Is Turned Off',
    technicalMessage: 'Bluetooth adapter not available or powered off.',
    laymanExplanation:
      'Your computer or phone has its Bluetooth radio turned completely off, or the device lacks Bluetooth hardware. The app cannot search for signals while Bluetooth is disabled.',
    fixSteps: [
      'Open your computer or phone System Settings.',
      'Find the "Bluetooth" menu and switch Bluetooth ON.',
      'Verify that Airplane Mode is turned OFF.',
    ],
  },
  {
    id: 'hid_blocklist',
    title: 'Security Restriction (Anti-Keylogger Protection)',
    technicalMessage: 'GATT operation not permitted / Blocklisted HID Service (0x1812).',
    laymanExplanation:
      'Modern web browsers protect your security by blocking websites from directly reading raw keyboard keystrokes and mouse clicks. This prevents rogue websites from secretly logging your passwords. Your mouse or keyboard can still be paired to your computer, and its signal can be detected!',
    fixSteps: [
      'This is an intentional browser security feature, not a bug in your hardware.',
      'Your mouse or keyboard remains connected to your computer for normal clicking and typing.',
      'You can still check its signal strength (RSSI), battery telemetry, and basic device descriptors here.',
    ],
  },
  {
    id: 'disconnected_sleep',
    title: 'Device Went to Sleep or Disconnected',
    technicalMessage: 'GATT Server disconnected / Device unreachable (NetworkError).',
    laymanExplanation:
      'The wireless connection was interrupted. Most Bluetooth gadgets go into battery-saving sleep mode after a few minutes of inactivity, or when they are moved too far away.',
    fixSteps: [
      'Wake up the device: move your mouse, press a key, or tap the power button.',
      'Move your device closer to your computer (within 10 feet / 3 meters).',
      'Check that the device has sufficient battery charge.',
      'Make sure the device is not actively connected to another computer or phone.',
    ],
  },
  {
    id: 'unsupported_browser',
    title: 'Browser Does Not Support Web Bluetooth',
    technicalMessage: 'navigator.bluetooth is undefined / NotSupportedError.',
    laymanExplanation:
      'Your current web browser does not have the built-in ability to communicate with Bluetooth hardware. Safari, Firefox, and older browsers do not support the Web Bluetooth standard.',
    fixSteps: [
      'Open this link in Google Chrome, Microsoft Edge, or Opera.',
      'Make sure you are browsing on Mac, Windows, Linux, Android, or ChromeOS.',
      'Ensure the website address starts with https:// (secure connection).',
    ],
  },
  {
    id: 'pairing_mode',
    title: 'Device Not in Active Pairing Mode',
    technicalMessage: 'Device not advertising or not found in scan window.',
    laymanExplanation:
      'Bluetooth gadgets only broadcast to new computers when placed in pairing mode. If your mouse or headphones are already paired to another phone, they will remain invisible to new scans.',
    fixSteps: [
      'Find the Bluetooth button or channel switch on your device.',
      'Hold the button down for 3 to 5 seconds until its LED flashes rapidly.',
      'Once the LED is blinking rapidly, click "Scan for Bluetooth Devices".',
    ],
  },
  {
    id: 'permission_denied',
    title: 'Bluetooth Permission Denied',
    technicalMessage: 'Bluetooth scan or location permission denied (NotAllowedError).',
    laymanExplanation:
      'The operating system or browser blocked this app from scanning for nearby radio signals.',
    fixSteps: [
      'In your browser, click the lock or settings icon to the left of the website URL.',
      'Enable "Bluetooth" and "Nearby Devices" permissions.',
      'On Android/iOS, grant Bluetooth and Location permissions when prompted.',
    ],
  },
];

export function parseBluetoothError(error: any): BluetoothErrorInfo {
  if (!error) {
    return {
      id: 'unknown',
      title: 'Unexpected Bluetooth Issue',
      technicalMessage: 'An unknown Bluetooth condition occurred.',
      laymanExplanation:
        'The wireless operation could not be completed. The signal might have dropped or the device did not respond in time.',
      fixSteps: [
        'Turn your Bluetooth gadget off and back on.',
        'Click "Rescan" to search for nearby signals again.',
        'Ensure your device is within 10 feet (3 meters) of your computer.',
      ],
    };
  }

  const rawMessage = typeof error === 'string' ? error : error.message || error.name || String(error);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('cancel') || lower.includes('notfounderror') || lower.includes('user cancelled')) {
    return COMMON_BLUETOOTH_ERRORS[0]; // user_cancelled
  }

  if (lower.includes('adapter') || lower.includes('powered off') || lower.includes('not available')) {
    return COMMON_BLUETOOTH_ERRORS[1]; // adapter_off
  }

  if (lower.includes('blocklist') || lower.includes('security') || lower.includes('0x1812') || lower.includes('not permitted')) {
    return COMMON_BLUETOOTH_ERRORS[2]; // hid_blocklist
  }

  if (lower.includes('disconnect') || lower.includes('networkerror') || lower.includes('unreachable') || lower.includes('gatt server')) {
    return COMMON_BLUETOOTH_ERRORS[3]; // disconnected_sleep
  }

  if (lower.includes('unsupported') || lower.includes('undefined') || lower.includes('not supported') || lower.includes('navigator.bluetooth')) {
    return COMMON_BLUETOOTH_ERRORS[4]; // unsupported_browser
  }

  if (lower.includes('permission') || lower.includes('notallowed') || lower.includes('denied')) {
    return COMMON_BLUETOOTH_ERRORS[6]; // permission_denied
  }

  return {
    id: 'generic_error',
    title: 'Bluetooth Notice',
    technicalMessage: rawMessage,
    laymanExplanation:
      'The device had trouble completing the wireless connection. This often happens if the device is low on battery, asleep, or already connected to another computer or phone.',
    fixSteps: [
      'Make sure your device is powered on with sufficient battery.',
      'Put the device back into pairing mode (hold connect button for 3 seconds).',
      'Click "Rescan" and try connecting again.',
    ],
  };
}
