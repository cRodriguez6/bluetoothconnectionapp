import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DeviceType } from '../types/bluetooth';

interface DeviceIconProps {
  type: DeviceType;
  isConnected?: boolean;
  size?: number;
}

export const DeviceIcon: React.FC<DeviceIconProps> = ({
  type,
  isConnected = false,
  size = 22,
}) => {
  let iconName: keyof typeof MaterialCommunityIcons.glyphMap = 'bluetooth';

  switch (type) {
    case 'mouse':
      iconName = 'mouse';
      break;
    case 'keyboard':
      iconName = 'keyboard';
      break;
    case 'headphones':
      iconName = 'headphones';
      break;
    case 'earbuds':
      iconName = 'earbuds';
      break;
    case 'speaker':
      iconName = 'speaker';
      break;
    case 'smartwatch':
      iconName = 'watch';
      break;
    case 'fitness':
      iconName = 'heart-pulse';
      break;
    case 'controller':
      iconName = 'gamepad-variant';
      break;
    case 'phone':
      iconName = 'cellphone';
      break;
    case 'laptop':
      iconName = 'laptop';
      break;
    case 'tablet':
      iconName = 'tablet';
      break;
    case 'tv':
      iconName = 'television';
      break;
    case 'sensor':
      iconName = 'broadcast';
      break;
    case 'smarthome':
      iconName = 'lightbulb';
      break;
    case 'car':
      iconName = 'car';
      break;
    default:
      iconName = 'bluetooth';
      break;
  }

  return (
    <View
      style={[
        styles.iconWrapper,
        isConnected ? styles.connectedWrapper : styles.disconnectedWrapper,
      ]}
    >
      <MaterialCommunityIcons
        name={iconName}
        size={size}
        color={isConnected ? '#15803D' : '#000000'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectedWrapper: {
    backgroundColor: '#DCFCE7',
    borderWidth: 2,
    borderColor: '#16A34A',
  },
  disconnectedWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
  },
});
