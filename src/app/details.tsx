import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useBluetoothContext } from '../context/BluetoothContext';
import { DeviceIcon } from '../components/DeviceIcon';
import { SignalIndicator } from '../components/SignalIndicator';
import { ErrorExplainerModal } from '../components/ErrorExplainerModal';
import { DeviceKeyModal } from '../components/DeviceKeyModal';

export default function DeviceDetailsScreen() {
  const router = useRouter();
  const {
    selectedDevice,
    connectToDevice,
    disconnectDevice,
    currentError,
    clearError,
  } = useBluetoothContext();

  const [showErrorModal, setShowErrorModal] = useState<boolean>(false);
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);

  if (!selectedDevice) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#000000" />
          <Text style={styles.emptyTitle}>No Device Selected</Text>
          <Text style={styles.emptySubtitle}>
            Please search and select a device from the home screen.
          </Text>
          <TouchableOpacity style={styles.backHomeBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <Text style={styles.backHomeBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isConnected = selectedDevice.isConnected;
  const isConnecting = selectedDevice.isConnecting;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#000000" />
            <Text style={styles.backText}>Search</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Device Details</Text>
          <TouchableOpacity
            style={styles.navKeyBtn}
            onPress={() => setShowKeyModal(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={20} color="#000000" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Error Banner with "What does this mean?" Button */}
          {currentError && (
            <View style={styles.errorBannerCard}>
              <View style={styles.errorBannerHeader}>
                <View style={styles.errorIconWrap}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#991B1B" />
                </View>
                <View style={styles.errorTextGroup}>
                  <Text style={styles.errorBannerTitle}>{currentError.title}</Text>
                  <Text style={styles.errorBannerSnippet} numberOfLines={1}>
                    {currentError.technicalMessage}
                  </Text>
                </View>
                <TouchableOpacity onPress={clearError} style={styles.errorCloseBtn} activeOpacity={0.7}>
                  <Ionicons name="close" size={18} color="#4B5563" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.whatMeansBtn}
                onPress={() => setShowErrorModal(true)}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="help-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.whatMeansBtnText}>What does this mean?</Text>
                <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {/* Hero Device Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconWrapper}>
              <DeviceIcon
                type={selectedDevice.deviceType}
                isConnected={isConnected}
                size={34}
              />
            </View>

            <Text style={styles.heroName} numberOfLines={2}>
              {selectedDevice.name}
            </Text>
            <Text style={styles.heroType}>
              {selectedDevice.deviceType.toUpperCase()}
            </Text>

            {/* Connection Status Badge */}
            <View
              style={[
                styles.statusBadge,
                isConnected ? styles.connectedBadge : styles.disconnectedBadge,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  isConnected ? styles.connectedDot : styles.disconnectedDot,
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  isConnected ? styles.connectedText : styles.disconnectedText,
                ]}
              >
                {isConnecting
                  ? 'Connecting...'
                  : isConnected
                  ? 'Connected'
                  : 'Not Connected'}
              </Text>
            </View>

            {/* Main Action Button */}
            <View style={styles.actionRow}>
              {isConnecting ? (
                <View style={styles.connectingBtn}>
                  <ActivityIndicator size="small" color="#000000" />
                  <Text style={styles.connectingBtnText}>Connecting...</Text>
                </View>
              ) : isConnected ? (
                <TouchableOpacity
                  style={styles.disconnectBtn}
                  onPress={() => disconnectDevice(selectedDevice.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
                  <Text style={styles.disconnectBtnText}>Disconnect Device</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.connectBtn}
                  onPress={() => connectToDevice(selectedDevice.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="bluetooth" size={18} color="#FFFFFF" />
                  <Text style={styles.connectBtnText}>Connect to Device</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Signal & Telemetry Section */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Signal & Telemetry</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Signal Strength (RSSI)</Text>
              <SignalIndicator rssi={selectedDevice.rssi} />
            </View>

            {selectedDevice.batteryLevel !== undefined && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Battery Level</Text>
                <Text style={styles.batteryValue}>{selectedDevice.batteryLevel}%</Text>
              </View>
            )}

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Detected</Text>
              <Text style={styles.infoValue}>
                {new Date(selectedDevice.lastSeen).toLocaleTimeString()}
              </Text>
            </View>
          </View>

          {/* Hardware & Identifiers Section */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Hardware & Identifiers</Text>

            <View style={styles.infoStackRow}>
              <Text style={styles.infoLabel}>Device UUID / ID</Text>
              <Text style={styles.codeSnippet}>{selectedDevice.id}</Text>
            </View>

            {selectedDevice.macAddress && (
              <View style={styles.infoStackRow}>
                <Text style={styles.infoLabel}>MAC Address</Text>
                <Text style={styles.codeSnippet}>{selectedDevice.macAddress}</Text>
              </View>
            )}
          </View>

          {/* GATT Services Section */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>Advertised GATT Services</Text>

            {selectedDevice.serviceUUIDs && selectedDevice.serviceUUIDs.length > 0 ? (
              <View style={styles.servicesGrid}>
                {selectedDevice.serviceUUIDs.map((uuid, index) => (
                  <View key={index} style={styles.servicePill}>
                    <Ionicons name="code-working" size={14} color="#0284C7" />
                    <Text style={styles.servicePillText}>{uuid}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noServicesText}>
                {isConnected
                  ? 'No standard GATT services advertised.'
                  : 'Connect to this device to discover all services and characteristics.'}
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Error Explainer Modal */}
        <ErrorExplainerModal
          visible={showErrorModal}
          error={currentError}
          onClose={() => setShowErrorModal(false)}
        />

        {/* Device Symbols & Guide Modal */}
        <DeviceKeyModal
          visible={showKeyModal}
          onClose={() => setShowKeyModal(false)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FACC15',
  },
  container: {
    flex: 1,
    backgroundColor: '#FACC15',
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  backText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  navTitle: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '800',
  },
  navKeyBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  errorBannerCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 2,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  errorIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTextGroup: {
    flex: 1,
  },
  errorBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#991B1B',
  },
  errorBannerSnippet: {
    fontSize: 11,
    color: '#7F1D1D',
    marginTop: 1,
  },
  errorCloseBtn: {
    padding: 4,
  },
  whatMeansBtn: {
    backgroundColor: '#991B1B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  whatMeansBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  heroIconWrapper: {
    marginBottom: 10,
  },
  heroName: {
    color: '#000000',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroType: {
    color: '#4B5563',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 16,
  },
  connectedBadge: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  disconnectedBadge: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connectedDot: {
    backgroundColor: '#16A34A',
  },
  disconnectedDot: {
    backgroundColor: '#9CA3AF',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  connectedText: {
    color: '#15803D',
  },
  disconnectedText: {
    color: '#4B5563',
  },
  actionRow: {
    width: '100%',
    marginTop: 4,
  },
  connectBtn: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  connectBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  disconnectBtn: {
    backgroundColor: '#FEE2E2',
    borderWidth: 2,
    borderColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  disconnectBtnText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '800',
  },
  connectingBtn: {
    backgroundColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
  },
  connectingBtnText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000000',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 13.5,
    color: '#4B5563',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 13.5,
    color: '#000000',
    fontWeight: '700',
  },
  batteryValue: {
    fontSize: 14,
    color: '#15803D',
    fontWeight: '800',
  },
  infoStackRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  codeSnippet: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: '#1F2937',
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  servicesGrid: {
    gap: 8,
  },
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  servicePillText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#0369A1',
    fontWeight: '600',
  },
  noServicesText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
  },
  backHomeBtn: {
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  backHomeBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
