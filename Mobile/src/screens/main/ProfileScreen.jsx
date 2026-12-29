import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as WebBrowser from "expo-web-browser";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import PressableScale from "../../components/PressableScale";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_URL || "https://stowrackstudy.netlify.app/privacy-policy";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB matching backend multer limit

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentSetting.jsx
// (ProfileAccount + UpdateDetail + DeleteAccount) + Mobile Privacy Policy card
export default function ProfileScreen({ navigation }) {
  const { user, setUser, loading: authLoading, logout, refreshUser } = useAuth();
  const toast = useToast();
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();

  // ProfileAccount state
  const [preview, setPreview] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoSuccess, setPhotoSuccess] = useState("");

  // UpdateDetail state
  const [name, setName] = useState(user?.name || "");
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");

  // DeleteAccount state
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    setImgError(false);
  }, [user?.profileImage]);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const displayImage = preview || user?.profileImage;
  const formattedRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "Student";

  const handleChangePhoto = async () => {
    if (uploadingPhoto) return;
    setPhotoError("");
    setPhotoSuccess("");

    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/*"],
        copyToCacheDirectory: true,
      });

      if (picked.canceled || !picked.assets?.length) return;
      const selectedFile = picked.assets[0];

      if (selectedFile.mimeType && !selectedFile.mimeType.startsWith("image/")) {
        setPhotoError("Please select a valid image file (JPG, PNG, WebP).");
        return;
      }

      if (selectedFile.size && selectedFile.size > MAX_IMAGE_BYTES) {
        setPhotoError("Image size must be less than 10MB.");
        return;
      }

      setPreview(selectedFile.uri);
      setImgError(false);
      setUploadingPhoto(true);

      const formData = new FormData();
      formData.append("profileImage", {
        uri: selectedFile.uri,
        name: selectedFile.name || "avatar.jpg",
        type: selectedFile.mimeType || "image/jpeg",
      });

      const res = await api.patch("/api/user/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      if (res.data?.user) {
        setUser(res.data.user);
      } else if (refreshUser) {
        await refreshUser();
      }

      setPreview(null);
      setPhotoSuccess("Profile picture updated successfully!");
      setTimeout(() => setPhotoSuccess(""), 4000);
    } catch (err) {
      setPreview(null);
      setPhotoError(
        err.response?.data?.message || "Failed to upload profile picture. Please try again."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveName = async () => {
    if (!name.trim()) {
      setNameError("Name cannot be empty");
      setNameSuccess("");
      return;
    }

    try {
      setSavingName(true);
      setNameError("");
      setNameSuccess("");

      const res = await api.put("/api/user/update", { name: name.trim() });
      setNameSuccess(res.data?.message || "Name updated successfully");
      if (res.data?.user) {
        setUser(res.data.user);
      } else if (refreshUser) {
        await refreshUser();
      }
    } catch (err) {
      setNameError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSavingName(false);
    }
  };

  const handleLogout = () => {
    toast.confirm({
      title: "Log Out",
      message: "Are you sure you want to log out of StowRack Study?",
      confirmText: "Log Out",
      cancelText: "Cancel",
      variant: "logout",
      onConfirm: async () => {
        await logout();
        toast.success("Logged out successfully!");
      },
    });
  };

  // Matches DeleteAccount.jsx + mandatory for Google Play Console compliance
  const handleDeleteAccount = () => {
    const userId = user?._id || user?.id;
    if (!userId) {
      setDeleteError("User ID missing. Unable to delete account.");
      return;
    }

    toast.confirm({
      title: "Delete Account",
      message: "Are you sure you want to delete your account? This action cannot be undone.",
      confirmText: "Delete Account",
      cancelText: "Cancel",
      variant: "danger",
      onConfirm: async () => {
        try {
          setDeleting(true);
          setDeleteError("");
          await api.delete(`/api/user/delete/${userId}`);
          await logout();
          toast.success("Account deleted successfully.");
        } catch (err) {
          const msg = err.response?.data?.message || "Failed to delete account.";
          setDeleteError(msg);
          toast.error(msg);
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Profile" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: maxContentWidth,
              width: "100%",
              alignSelf: "center",
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Page Header matching StudentSetting.jsx */}
          <View style={styles.pageHeader}>
            <Text style={styles.pageTitle}>Settings</Text>
            <Text style={styles.pageSubtitle}>
              Manage your account details and preferences.
            </Text>
          </View>

          {authLoading ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="small" color={COLORS.violet} />
              <Text style={styles.loadingText}>Loading profile...</Text>
            </View>
          ) : (
            <>
              {/* Top Grid: ProfileAccount + UpdateDetail */}
              <View style={[styles.topGrid, isTablet && styles.topGridTablet]}>
                {/* Card 1: ProfileAccount */}
                <View
                  style={[styles.card, styles.profileCard, isTablet && styles.gridHalf]}
                >
                  {displayImage && !imgError ? (
                    <View style={styles.avatarRing}>
                      <Image
                        key={displayImage}
                        source={{ uri: displayImage }}
                        style={styles.avatarImage}
                        onError={() => {
                          if (!preview) setImgError(true);
                        }}
                      />
                      {uploadingPhoto && (
                        <View style={styles.uploadingOverlay}>
                          <ActivityIndicator size="small" color={COLORS.paperRaised} />
                          <Text style={styles.uploadingText}>Uploading...</Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.avatarFallback}>
                      <Text style={styles.avatarInitial}>{avatarInitial}</Text>
                      {uploadingPhoto && (
                        <View style={styles.uploadingOverlay}>
                          <ActivityIndicator size="small" color={COLORS.paperRaised} />
                          <Text style={styles.uploadingText}>Uploading...</Text>
                        </View>
                      )}
                    </View>
                  )}

                  <View style={styles.identityWrap}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {user?.name || "Student"}
                    </Text>
                    <View style={styles.rolePill}>
                      <Text style={styles.roleText}>{formattedRole}</Text>
                    </View>
                    <Text style={styles.userEmail} numberOfLines={1}>
                      {user?.email || ""}
                    </Text>
                  </View>

                  {photoError ? (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{photoError}</Text>
                    </View>
                  ) : null}

                  {photoSuccess ? (
                    <View style={styles.successBox}>
                      <Text style={styles.successText}>{photoSuccess}</Text>
                    </View>
                  ) : null}

                  <View style={styles.photoBtnWrap}>
                    <PressableScale
                      style={[styles.changePhotoBtn, uploadingPhoto && styles.disabledBtn]}
                      onPress={handleChangePhoto}
                      disabled={uploadingPhoto}
                    >
                      <Text style={styles.changePhotoText}>
                        {uploadingPhoto ? "Uploading..." : "Change Photo"}
                      </Text>
                    </PressableScale>
                  </View>
                </View>

                {/* Card 2: UpdateDetail (Profile Information) */}
                <View
                  style={[styles.card, isTablet && styles.gridHalf]}
                >
                  <Text style={styles.cardTitle}>Profile Information</Text>
                  <Text style={styles.cardSubtitle}>Update your personal details.</Text>

                  {nameError ? (
                    <View style={[styles.errorBox, { marginTop: 12 }]}>
                      <Text style={styles.errorText}>{nameError}</Text>
                    </View>
                  ) : null}

                  {nameSuccess ? (
                    <View style={[styles.successBox, { marginTop: 12 }]}>
                      <Text style={styles.successText}>{nameSuccess}</Text>
                    </View>
                  ) : null}

                  <View style={styles.formBlock}>
                    <Text style={styles.inputLabel}>Full Name</Text>
                    <TextInput
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        if (nameError) setNameError("");
                      }}
                      placeholder="Enter your full name"
                      placeholderTextColor={COLORS.inkSoft}
                      style={styles.input}
                      returnKeyType="done"
                      onSubmitEditing={handleSaveName}
                    />

                    <PressableScale
                      style={[styles.saveBtn, savingName && styles.disabledBtn]}
                      onPress={handleSaveName}
                      disabled={savingName}
                    >
                      {savingName ? (
                        <ActivityIndicator size="small" color={COLORS.paperRaised} />
                      ) : (
                        <Text style={styles.saveBtnText}>Save Changes</Text>
                      )}
                    </PressableScale>
                  </View>
                </View>
              </View>

              {/* Card 3: Mobile Privacy Policy & Account Actions */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Privacy & Legal</Text>
                <Text style={styles.cardSubtitle}>
                  Review how StowRack Study protects your data.
                </Text>

                <View style={styles.divider} />

                <TouchableOpacity
                  style={styles.actionRow}
                  onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)}
                  activeOpacity={0.75}
                >
                  <View style={styles.actionRowLeft}>
                    <View style={styles.actionIconWrap}>
                      <ShieldCheck size={17} color={COLORS.violet} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actionRowTitle}>Privacy Policy</Text>
                      <Text style={styles.actionRowSub}>
                        View our data & privacy terms online
                      </Text>
                    </View>
                  </View>
                  <ExternalLink size={16} color={COLORS.inkSoft} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionRow, styles.actionRowBorder]}
                  onPress={handleLogout}
                  activeOpacity={0.75}
                >
                  <View style={styles.actionRowLeft}>
                    <View style={[styles.actionIconWrap, { backgroundColor: COLORS.paper }]}>
                      <LogOut size={17} color={COLORS.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actionRowTitle}>Log Out</Text>
                      <Text style={styles.actionRowSub}>Sign out from this device</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Card 4: Danger Zone (DeleteAccount.jsx 1-to-1) */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Danger Zone</Text>
                <Text style={styles.cardSubtitle}>
                  Irreversible actions — proceed with caution.
                </Text>

                <View style={styles.divider} />

                <View style={[styles.dangerRow, isTablet && styles.dangerRowTablet]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dangerTitle}>Delete Account</Text>
                    <Text style={styles.dangerSub}>
                      Permanently remove your account and all your data.
                    </Text>
                  </View>

                  <PressableScale
                    style={[styles.deleteBtn, deleting && styles.disabledBtn]}
                    onPress={handleDeleteAccount}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <ActivityIndicator size="small" color={COLORS.coral} />
                    ) : (
                      <Text style={styles.deleteBtnText}>Delete Account</Text>
                    )}
                  </PressableScale>
                </View>

                {deleteError ? (
                  <View style={[styles.errorBox, { marginTop: 12 }]}>
                    <Text style={styles.errorText}>{deleteError}</Text>
                  </View>
                ) : null}
              </View>
            </>
          )}

          <Text style={styles.version}>StowRack Study v1.0.0</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  container: {
    flexGrow: 1,
    paddingTop: SPACING.md,
    paddingBottom: 32,
    gap: 16,
  },
  pageHeader: {
    marginBottom: 2,
  },
  pageTitle: {
    fontFamily: FONTS.display,
    fontSize: fs(23),
    color: COLORS.ink,
  },
  pageSubtitle: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    marginTop: 3,
  },
  loadingCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 24,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...SHADOWS.sm,
  },
  loadingText: {
    fontFamily: FONTS.sans,
    fontSize: fs(13),
    color: COLORS.inkSoft,
  },
  topGrid: {
    gap: 16,
  },
  topGridTablet: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  gridHalf: {
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 20,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...SHADOWS.sm,
  },
  profileCard: {
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  avatarRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.violetBorder,
    backgroundColor: COLORS.violetTint,
    ...SHADOWS.sm,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarFallback: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...SHADOWS.sm,
  },
  avatarInitial: {
    fontFamily: FONTS.display,
    fontSize: fs(34),
    color: COLORS.paperRaised,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(36, 27, 58, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  uploadingText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(11),
    color: COLORS.paperRaised,
  },
  identityWrap: {
    alignItems: "center",
    gap: 5,
    width: "100%",
  },
  userName: {
    fontFamily: FONTS.sansBold,
    fontSize: fs(18),
    color: COLORS.ink,
    textAlign: "center",
  },
  rolePill: {
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  roleText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(11),
    color: COLORS.violet,
  },
  userEmail: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    textAlign: "center",
  },
  photoBtnWrap: {
    paddingTop: 4,
    alignItems: "center",
    width: "100%",
  },
  changePhotoBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.violet,
    paddingHorizontal: 24,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  changePhotoText: {
    fontFamily: FONTS.display,
    fontSize: fs(13),
    color: COLORS.violet,
  },
  cardTitle: {
    fontFamily: FONTS.display,
    fontSize: fs(17.5),
    color: COLORS.ink,
  },
  cardSubtitle: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    marginTop: 3,
  },
  formBlock: {
    marginTop: 16,
    gap: 12,
  },
  inputLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(13),
    color: COLORS.ink,
    marginBottom: -6,
  },
  input: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: fs(13.5),
    color: COLORS.ink,
  },
  saveBtn: {
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
  },
  saveBtnText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(13.5),
    color: COLORS.paperRaised,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 14,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    gap: 12,
  },
  actionRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    marginTop: 4,
    paddingTop: 14,
  },
  actionRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRowTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(13.5),
    color: COLORS.ink,
  },
  actionRowSub: {
    fontFamily: FONTS.sans,
    fontSize: fs(11.5),
    color: COLORS.inkSoft,
    marginTop: 1,
  },
  dangerRow: {
    gap: 14,
  },
  dangerRowTablet: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dangerTitle: {
    fontFamily: FONTS.display,
    fontSize: fs(14),
    color: COLORS.coral,
  },
  dangerSub: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: COLORS.inkSoft,
    marginTop: 2,
  },
  deleteBtn: {
    backgroundColor: COLORS.coralTint,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
  deleteBtnText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(12.5),
    color: COLORS.coral,
  },
  errorBox: {
    width: "100%",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: RADIUS.sm,
    padding: 10,
  },
  errorText: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: "#EF4444",
    textAlign: "center",
  },
  successBox: {
    width: "100%",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: RADIUS.sm,
    padding: 10,
  },
  successText: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: "#059669",
    textAlign: "center",
  },
  disabledBtn: {
    opacity: 0.55,
  },
  version: {
    fontFamily: FONTS.sans,
    textAlign: "center",
    color: COLORS.inkSoft,
    fontSize: fs(11.5),
    marginTop: 4,
  },
});
