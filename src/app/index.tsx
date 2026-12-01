import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useBluetoothContext } from '../context/BluetoothContext';
import { DeviceIcon } from '../components/DeviceIcon';
import { SignalIndicator } from '../components/SignalIndicator';
import { DeviceKeyModal } from '../components/DeviceKeyModal';
import { ErrorExplainerModal } from '../components/ErrorExplainerModal';
import { BluetoothDevice } from '../types/bluetooth';

export default function HomeScreen() {
  const router = useRouter();
  const {
    devices,
    selectDevice,
    isScanning,
    startScan,
    rescan,
    isWebSupported,
    currentError,
    clearError,
  } = useBluetoothContext();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showList, setShowList] = useState<boolean>(Platform.OS === 'web');
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [keyModalTab, setKeyModalTab] = useState<'symbols' | 'guide' | 'errors'>('symbols');
  const [showErrorModal, setShowErrorModal] = useState<boolean>(false);

  // Reset pagination to 10 whenever search query changes
  useEffect(() => {
    setVisibleCount(10);
  }, [searchQuery]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Filter devices based on query or display list
  const allMatchingDevices =
    trimmedQuery.length > 0
      ? devices.filter(
          (d) =>
            d.name.toLowerCase().includes(trimmedQuery) ||
            d.id.toLowerCase().includes(trimmedQuery) ||
            d.deviceType.toLowerCase().includes(trimmedQuery)
        )
      : showList
      ? devices
      : [];

  const isDisplayingList = trimmedQuery.length > 0 || showList;

  // Paginate list to 10 items initially
  const pagedDevices = allMatchingDevices.slice(0, visibleCount);
  const hasMore = allMatchingDevices.length > visibleCount;

  const handleSelectDevice = (device: BluetoothDevice) => {
    if (Platform.OS !== 'web') {
      Keyboard.dismiss();
    }
    selectDevice(device);
    router.push('/details');
  };

  const handleClear = () => {
    setSearchQuery('');
  };

  const openKeyModal = (tab: 'symbols' | 'guide' | 'errors' = 'symbols') => {
    setKeyModalTab(tab);
    setShowKeyModal(true);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header Title & Status */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.title} numberOfLines={1}>Bluetooth</Text>
              {Platform.OS === 'web' && (
                <Text style={styles.webSubheader} numberOfLines={1}>Chrome Web Bluetooth API</Text>
              )}
            </View>

            <View style={styles.headerRightActions}>
              <View style={styles.scanBadge}>
                <View
                  style={[
                    styles.statusDot,
                    isScanning ? styles.dotScanning : styles.dotStopped,
                  ]}
                />
                <Text style={styles.scanBadgeText} numberOfLines={1}>
                  {Platform.OS === 'web'
                    ? `${devices.length} Devices`
                    : isScanning
                    ? `Scanning (${devices.length}/200)`
                    : `Stopped (${devices.length}/200)`}
                </Text>
              </View>
            </View>
          </View>

          {/* Browser compatibility hint if not Chromium */}
          {Platform.OS === 'web' && !isWebSupported && (
            <View style={styles.webWarningBanner}>
              <Ionicons name="information-circle" size={18} color="#92400E" />
              <Text style={styles.webWarningText}>
                To pair real Bluetooth devices, please open this link in Google Chrome, Edge, or Opera.
              </Text>
            </View>
          )}

          {/* Error Banner with Layman's "What does this mean?" Button */}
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

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#4B5563" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search devices by name, type, or ID..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={18} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>

          {/* Web: Single Unified Scan & Pair Button */}
          {Platform.OS === 'web' && (
            <TouchableOpacity
              style={styles.webScanBtn}
              onPress={startScan}
              activeOpacity={0.85}
            >
              <Ionicons name="bluetooth" size={18} color="#FFFFFF" />
              <Text style={styles.webScanBtnText}>+ Scan for Bluetooth Devices</Text>
            </TouchableOpacity>
          )}

          {/* Primary Action Controls Bar (2 balanced buttons) */}
          <View style={styles.controlsBar}>
            {/* Show / Hide List */}
            <TouchableOpacity
              style={[styles.listToggleBtn, showList && styles.listToggleBtnActive]}
              onPress={() => setShowList((prev) => !prev)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={showList ? 'eye-off-outline' : 'list-outline'}
                size={18}
                color="#FFFFFF"
              />
              <Text
                style={styles.listToggleBtnText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {showList ? 'Hide List' : 'Show List'} ({devices.length})
              </Text>
            </TouchableOpacity>

            {/* Rescan Button */}
            <TouchableOpacity
              style={styles.rescanBtn}
              onPress={rescan}
              activeOpacity={0.8}
            >
              {isScanning ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <Ionicons name="refresh" size={18} color="#000000" />
              )}
              <Text
                style={styles.rescanBtnText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {Platform.OS === 'web' ? 'Refresh' : 'Rescan'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Full-width Guide & Device Symbols Key Button */}
          <TouchableOpacity
            style={styles.guideBtn}
            onPress={() => openKeyModal('symbols')}
            activeOpacity={0.8}
          >
            <View style={styles.guideBtnLeft}>
              <MaterialCommunityIcons
                name="book-open-page-variant-outline"
                size={18}
                color="#000000"
              />
              <Text style={styles.guideBtnText} numberOfLines={1}>
                Device Symbols Key &amp; How to Use
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#000000" />
          </TouchableOpacity>

          {/* Results or Empty State */}
          {isDisplayingList ? (
            <View style={styles.resultsWrapper}>
              <View style={styles.listHeaderRow}>
                <Text style={styles.resultsHeader} numberOfLines={1}>
                  {trimmedQuery.length > 0
                    ? `Matches (${allMatchingDevices.length}):`
                    : `Devices (${allMatchingDevices.length}):`}
                </Text>
                <Text style={styles.resultsSubheader} numberOfLines={1}>
                  Showing {Math.min(visibleCount, allMatchingDevices.length)} of {allMatchingDevices.length}
                </Text>
              </View>

              <FlatList
                data={pagedDevices}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.deviceCard,
                      item.isConnected && styles.deviceCardConnected,
                    ]}
                    onPress={() => handleSelectDevice(item)}
                    activeOpacity={0.75}
                  >
                    <View style={styles.cardLeft}>
                      <DeviceIcon
                        type={item.deviceType}
                        isConnected={item.isConnected}
                        size={22}
                      />
                      <View style={styles.deviceTextGroup}>
                        <View style={styles.deviceNameRow}>
                          <Text style={styles.deviceName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          {item.isConnected && (
                            <View style={styles.connectedTag}>
                              <Text style={styles.connectedTagText}>Connected</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.deviceId}>{item.id}</Text>
                      </View>
                    </View>

                    <View style={styles.cardRight}>
                      <SignalIndicator rssi={item.rssi} showValue={false} />
                      <Ionicons name="chevron-forward" size={18} color="#1F2937" />
                    </View>
                  </TouchableOpacity>
                )}
                ListFooterComponent={
                  allMatchingDevices.length > 10 ? (
                    <View style={styles.paginationFooter}>
                      {hasMore ? (
                        <TouchableOpacity
                          style={styles.showMoreBtn}
                          onPress={() => setVisibleCount((prev) => prev + 10)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
                          <Text style={styles.showMoreBtnText}>
                            Show More (+10 Devices)
                          </Text>
                          <Text style={styles.showMoreSubtext}>
                            Showing {Math.min(visibleCount, allMatchingDevices.length)} of {allMatchingDevices.length}
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          style={styles.showLessBtn}
                          onPress={() => setVisibleCount(10)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="chevron-up-outline" size={17} color="#000000" />
                          <Text style={styles.showLessBtnText}>
                            Show Less (Reset to 10)
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : null
                }
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name={trimmedQuery.length > 0 ? 'search-outline' : 'radio-outline'}
                      size={34}
                      color="#1F2937"
                    />
                    <Text style={styles.emptyText}>
                      {trimmedQuery.length > 0
                        ? `No devices matching "${searchQuery}"`
                        : 'No devices found yet. Tap "+ Scan for Bluetooth Devices" above.'}
                    </Text>
                  </View>
                }
              />
            </View>
          ) : (
            <View style={styles.idleContainer}>
              <View style={styles.idleEmblem}>
                <Ionicons name="bluetooth" size={38} color="#000000" />
              </View>
              <Text style={styles.idleTitle}>Search or List Devices</Text>
              <Text style={styles.idleSubtitle}>
                {devices.length === 0
                  ? 'Ready to connect. Tap "+ Scan for Bluetooth Devices" or "List Devices".'
                  : `${devices.length} signals available. Tap "List Devices" or type in search.`}
              </Text>
              <TouchableOpacity
                style={styles.idleGuidePill}
                onPress={() => openKeyModal('guide')}
                activeOpacity={0.8}
              >
                <Ionicons name="help-circle-outline" size={16} color="#000000" />
                <Text style={styles.idleGuidePillText}>How to pair devices</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Device Symbols & Guide Modal */}
          <DeviceKeyModal
            visible={showKeyModal}
            onClose={() => setShowKeyModal(false)}
            initialTab={keyModalTab}
          />

          {/* Error Explainer Modal ("What does this mean?") */}
          <ErrorExplainerModal
            visible={showErrorModal}
            error={currentError}
            onClose={() => setShowErrorModal(false)}
          />
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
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
    paddingHorizontal: 20,
    paddingTop: 10,
    maxWidth: Platform.OS === 'web' ? 680 : undefined,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.5,
  },
  headerTitleWrap: {
    flex: 1,
    marginRight: 8,
  },
  webSubheader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  scanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#000000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dotScanning: {
    backgroundColor: '#22C55E',
  },
  dotStopped: {
    backgroundColor: '#EF4444',
  },
  scanBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  webWarningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  webWarningText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  errorBannerCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 2,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
    padding: 0,
    outlineWidth: 0,
  } as any,
  clearBtn: {
    padding: 2,
  },
  webScanBtn: {
    backgroundColor: '#0284C7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    cursor: 'pointer',
  } as any,
  webScanBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  controlsBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  listToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#000000',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  listToggleBtnActive: {
    backgroundColor: '#1E293B',
  },
  listToggleBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
  },
  rescanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rescanBtnText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
  },
  guideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  guideBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  guideBtnText: {
    color: '#000000',
    fontSize: 13.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  resultsWrapper: {
    flex: 1,
    marginTop: 14,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  resultsHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000000',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
    marginRight: 8,
  },
  resultsSubheader: {
    fontSize: 11.5,
    color: '#1F2937',
    fontWeight: '700',
    flexShrink: 0,
  },
  listContent: {
    paddingBottom: 28,
    gap: 10,
  },
  deviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    cursor: 'pointer',
  } as any,
  deviceCardConnected: {
    borderColor: '#15803D',
    backgroundColor: '#F0FDF4',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  deviceTextGroup: {
    flex: 1,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  deviceName: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  connectedTag: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  connectedTagText: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: '700',
  },
  deviceId: {
    color: '#4B5563',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 2,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paginationFooter: {
    marginTop: 10,
    paddingBottom: 10,
  },
  showMoreBtn: {
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  showMoreBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  showMoreSubtext: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  showLessBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    borderWidth: 2,
    borderColor: '#000000',
  },
  showLessBtnText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  idleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  idleEmblem: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  idleTitle: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  idleSubtitle: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 290,
    lineHeight: 18,
  },
  idleGuidePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 8,
  },
  idleGuidePillText: {
    color: '#000000',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
