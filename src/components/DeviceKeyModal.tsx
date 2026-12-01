import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { DeviceIcon } from './DeviceIcon';
import { DeviceType } from '../types/bluetooth';
import { COMMON_BLUETOOTH_ERRORS } from '../utils/bluetoothErrors';

interface DeviceKeyModalProps {
  visible: boolean;
  onClose: () => void;
  initialTab?: 'symbols' | 'guide' | 'errors';
}

interface SymbolDefinition {
  type: DeviceType;
  title: string;
  description: string;
  examples: string;
}

const SYMBOL_DEFINITIONS: SymbolDefinition[] = [
  {
    type: 'mouse',
    title: 'Mouse & Trackpad',
    description: 'Wireless pointers, computer mice, trackpads, and presentation remotes.',
    examples: 'Logitech MX Master, Magic Mouse, Pebble, Ergonomic mice',
  },
  {
    type: 'keyboard',
    title: 'Keyboard & Keypad',
    description: 'Wireless typing keyboards, mechanical keyboards, and numeric keypads.',
    examples: 'Apple Magic Keyboard, Keychron, Logitech K380, wireless numpads',
  },
  {
    type: 'headphones',
    title: 'Over-Ear Headphones',
    description: 'Full-sized wireless headphones with audio sink and microphone profiles.',
    examples: 'Sony WH-1000XM series, Bose QuietComfort, Beats Studio',
  },
  {
    type: 'earbuds',
    title: 'In-Ear Earbuds',
    description: 'Compact wireless earbuds and charging cases with BLE telemetry.',
    examples: 'AirPods, Galaxy Buds, Pixel Buds, Jabra Elite, Soundcore',
  },
  {
    type: 'speaker',
    title: 'Wireless Speaker',
    description: 'Portable Bluetooth speakers, soundbars, and desktop audio systems.',
    examples: 'JBL Flip/Charge, UE Boom, Bose SoundLink, Sonos Move',
  },
  {
    type: 'smartwatch',
    title: 'Smartwatch & Band',
    description: 'Wearable smartwatches, health bands, and fitness trackers.',
    examples: 'Apple Watch, Garmin Forerunner, Fitbit, Galaxy Watch, Whoop',
  },
  {
    type: 'fitness',
    title: 'Health & Heart Rate',
    description: 'Medical and athletic sensors, chest strap monitors, and smart scales.',
    examples: 'Polar H10, Wahoo TICKR, pulse oximeters, smart body scales',
  },
  {
    type: 'controller',
    title: 'Game Controller',
    description: 'Wireless gamepads, joysticks, and console controllers.',
    examples: 'Xbox Wireless Controller, PlayStation DualSense, Nintendo Joy-Cons',
  },
  {
    type: 'laptop',
    title: 'Computer & Laptop',
    description: 'Personal computers, MacBooks, laptops, and desktop towers.',
    examples: 'MacBook Pro, ThinkPad, Dell XPS, Surface Laptop, Mac mini',
  },
  {
    type: 'tablet',
    title: 'Tablet & eReader',
    description: 'Touchscreen tablets, drawing pads, and digital readers.',
    examples: 'iPad Pro/Air, Samsung Galaxy Tab, Kindle, graphic drawing tablets',
  },
  {
    type: 'phone',
    title: 'Smartphone',
    description: 'Cellular phones broadcasting Bluetooth BLE beacons or sharing signals.',
    examples: 'iPhone, Google Pixel, Samsung Galaxy, Android devices',
  },
  {
    type: 'tv',
    title: 'Smart TV & Display',
    description: 'Smart televisions, streaming boxes, and wireless monitors.',
    examples: 'Roku TV, Apple TV, Fire TV, Samsung/LG Smart Displays',
  },
  {
    type: 'sensor',
    title: 'Sensor & Beacon',
    description: 'BLE beacons, proximity tags, ambient thermometers, and trackers.',
    examples: 'Apple AirTag, Tile, environmental sensors, iBeacon emitters',
  },
  {
    type: 'smarthome',
    title: 'Smart Home & Lights',
    description: 'Connected smart bulbs, plugs, automated door locks, and appliances.',
    examples: 'Philips Hue, smart plugs, August smart lock, ambient lighting',
  },
  {
    type: 'car',
    title: 'Car & Automotive',
    description: 'In-vehicle Bluetooth receivers, infotainment systems, and OBD2 diagnostics.',
    examples: 'Car audio systems, hands-free kits, vehicle diagnostic scanners',
  },
  {
    type: 'generic',
    title: 'Generic Bluetooth',
    description: 'Standard BLE devices without a specific hardware class designation.',
    examples: 'Unclassified BLE beacons, custom microcontrollers (ESP32, Arduino)',
  },
];

export const DeviceKeyModal: React.FC<DeviceKeyModalProps> = ({
  visible,
  onClose,
  initialTab = 'symbols',
}) => {
  const [activeTab, setActiveTab] = useState<'symbols' | 'guide' | 'errors'>(initialTab);
  const [expandedError, setExpandedError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setActiveTab(initialTab);
    }
  }, [visible, initialTab]);

  const toggleError = (id: string) => {
    setExpandedError((prev) => (prev === id ? null : id));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.iconBadge}>
                <MaterialCommunityIcons name="book-open-page-variant-outline" size={24} color="#000000" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>Device Symbols & Guide</Text>
                <Text style={styles.modalSubtitle} numberOfLines={1}>Hardware Reference & Instructions</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          {/* Segmented Tab Controls */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'symbols' && styles.tabBtnActive]}
              onPress={() => setActiveTab('symbols')}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="shape-outline"
                size={15}
                color={activeTab === 'symbols' ? '#FFFFFF' : '#000000'}
              />
              <Text
                style={[styles.tabBtnText, activeTab === 'symbols' && styles.tabBtnTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                Key ({SYMBOL_DEFINITIONS.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'guide' && styles.tabBtnActive]}
              onPress={() => setActiveTab('guide')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="help-buoy-outline"
                size={15}
                color={activeTab === 'guide' ? '#FFFFFF' : '#000000'}
              />
              <Text
                style={[styles.tabBtnText, activeTab === 'guide' && styles.tabBtnTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                How to Use
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'errors' && styles.tabBtnActive]}
              onPress={() => setActiveTab('errors')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="alert-circle-outline"
                size={15}
                color={activeTab === 'errors' ? '#FFFFFF' : '#000000'}
              />
              <Text
                style={[styles.tabBtnText, activeTab === 'errors' && styles.tabBtnTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                Errors
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContentContainer}
            showsVerticalScrollIndicator={true}
          >
            {/* TAB 1: SYMBOLS KEY */}
            {activeTab === 'symbols' && (
              <View style={styles.tabContent}>
                <View style={styles.introBox}>
                  <Ionicons name="information-circle-outline" size={18} color="#000000" />
                  <Text style={styles.introText}>
                    Each nearby Bluetooth device is automatically categorized by its broadcasted hardware profile. Below is the full symbol legend:
                  </Text>
                </View>

                <View style={styles.symbolsGrid}>
                  {SYMBOL_DEFINITIONS.map((item) => (
                    <View key={item.type} style={styles.symbolCard}>
                      <View style={styles.symbolCardTop}>
                        <DeviceIcon type={item.type} isConnected={false} size={22} />
                        <View style={styles.symbolTitleGroup}>
                          <Text style={styles.symbolTitle}>{item.title}</Text>
                          <Text style={styles.symbolTypePill}>{item.type.toUpperCase()}</Text>
                        </View>
                      </View>
                      <Text style={styles.symbolDesc}>{item.description}</Text>
                      <View style={styles.examplesRow}>
                        <Text style={styles.examplesLabel}>Examples:</Text>
                        <Text style={styles.examplesText}>{item.examples}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* TAB 2: HOW TO USE */}
            {activeTab === 'guide' && (
              <View style={styles.tabContent}>
                <View style={styles.guideStepCard}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>1</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Activate Pairing Mode</Text>
                    <Text style={styles.stepBody}>
                      Bluetooth peripherals do NOT broadcast signals to new computers unless they are in active pairing mode.
                    </Text>
                    <View style={styles.tipBox}>
                      <Ionicons name="bulb-outline" size={16} color="#000000" />
                      <Text style={styles.tipText}>
                        For mice & keyboards: hold the connect/easy-switch button for 3 seconds until the LED flashes rapidly.
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.guideStepCard}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>2</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Scan & Pair in Google Chrome</Text>
                    <Text style={styles.stepBody}>
                      On web browsers (Google Chrome, Edge, Opera), click the blue "+ Scan for Bluetooth Devices" button. Chrome will open its secure native selector dialog.
                    </Text>
                    <View style={styles.tipBox}>
                      <Ionicons name="shield-checkmark-outline" size={16} color="#000000" />
                      <Text style={styles.tipText}>
                        Select your blinking gadget from Chrome's list, then click the blue "Pair" button to authorize the connection.
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.guideStepCard}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>3</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Inspect Signal Telemetry & Connect</Text>
                    <Text style={styles.stepBody}>
                      Tap on any discovered device card to open its Details screen. Here you can inspect live signal strength (RSSI in dBm), GATT services, and tap "Connect to Device".
                    </Text>
                  </View>
                </View>

                <View style={styles.guideStepCard}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>4</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Search & View More Devices</Text>
                    <Text style={styles.stepBody}>
                      By default, the list presents 10 devices at a time for fast scrolling. Click the "Show More" button at the bottom of the list to expand additional devices, or use the search bar to filter instantly.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* TAB 3: COMMON ERRORS */}
            {activeTab === 'errors' && (
              <View style={styles.tabContent}>
                <View style={styles.introBox}>
                  <Ionicons name="alert-circle-outline" size={18} color="#000000" />
                  <Text style={styles.introText}>
                    Tap any error below to see what it means in plain English and how to resolve it:
                  </Text>
                </View>

                <View style={styles.errorsList}>
                  {COMMON_BLUETOOTH_ERRORS.map((item) => {
                    const isExpanded = expandedError === item.id;
                    return (
                      <View key={item.id} style={styles.errorItemCard}>
                        <TouchableOpacity
                          style={styles.errorItemHeader}
                          onPress={() => toggleError(item.id)}
                          activeOpacity={0.8}
                        >
                          <View style={styles.errorTitleRow}>
                            <MaterialCommunityIcons
                              name="help-circle"
                              size={20}
                              color="#B45309"
                            />
                            <Text style={styles.errorItemTitle}>{item.title}</Text>
                          </View>
                          <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={18}
                            color="#000000"
                          />
                        </TouchableOpacity>

                        {isExpanded && (
                          <View style={styles.errorItemBody}>
                            <View style={styles.techPill}>
                              <Text style={styles.techPillLabel}>Raw Message:</Text>
                              <Text style={styles.techPillText}>{item.technicalMessage}</Text>
                            </View>

                            <Text style={styles.errorLaymanTitle}>In Plain English:</Text>
                            <Text style={styles.errorLaymanText}>{item.laymanExplanation}</Text>

                            <Text style={styles.errorFixTitle}>How to Fix:</Text>
                            {item.fixSteps.map((step, idx) => (
                              <View key={idx} style={styles.fixStepRow}>
                                <View style={styles.fixStepDot} />
                                <Text style={styles.fixStepText}>{step}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer Close Button */}
          <TouchableOpacity style={styles.doneBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.doneBtnText}>Close Guide</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    width: '100%',
    height: '85%',
    maxWidth: 640,
    maxHeight: 740,
    borderWidth: 2.5,
    borderColor: '#000000',
    padding: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEF08A',
    borderWidth: 2,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.4,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '600',
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
  },
  tabBtnActive: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
    flexShrink: 1,
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
  },
  scrollBody: {
    flex: 1,
    marginBottom: 12,
  },
  scrollContentContainer: {
    paddingBottom: 16,
  },
  tabContent: {
    paddingVertical: 4,
  },
  introBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FEFCE8',
    borderWidth: 1.5,
    borderColor: '#FACC15',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  introText: {
    fontSize: 12.5,
    color: '#1F2937',
    fontWeight: '600',
    lineHeight: 17,
    flex: 1,
  },
  symbolsGrid: {
    gap: 10,
  },
  symbolCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  symbolCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  symbolTitleGroup: {
    flex: 1,
  },
  symbolTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#000000',
  },
  symbolTypePill: {
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#4B5563',
    fontWeight: '700',
  },
  symbolDesc: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 16,
    marginBottom: 6,
  },
  examplesRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  examplesLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
  },
  examplesText: {
    fontSize: 11,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
  },
  guideStepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 4,
  },
  stepBody: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
    marginBottom: 8,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEFCE8',
    borderWidth: 1,
    borderColor: '#FDE047',
    padding: 8,
    borderRadius: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#854D0E',
    fontWeight: '600',
    flex: 1,
  },
  errorsList: {
    gap: 10,
  },
  errorItemCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  errorItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#FFFBEB',
  },
  errorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  errorItemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#92400E',
    flex: 1,
  },
  errorItemBody: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#FDE68A',
  },
  techPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    padding: 8,
    marginBottom: 10,
  },
  techPillLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  techPillText: {
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#1F2937',
  },
  errorLaymanTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 2,
  },
  errorLaymanText: {
    fontSize: 12.5,
    color: '#374151',
    lineHeight: 18,
    marginBottom: 10,
  },
  errorFixTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 4,
  },
  fixStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  fixStepDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#15803D',
    marginTop: 6,
  },
  fixStepText: {
    fontSize: 12,
    color: '#1F2937',
    flex: 1,
    lineHeight: 16,
  },
  doneBtn: {
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
