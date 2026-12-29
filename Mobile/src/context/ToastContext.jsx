import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertTriangle,
  CircleAlert,
  CircleCheck,
  Info,
  LogOut,
  Trash2,
  X,
} from "lucide-react-native";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    icon: CircleCheck,
    accent: COLORS.mint,
    bg: "#ECFDF5",
    border: "rgba(53, 183, 140, 0.45)",
    titleColor: "#065F46",
  },
  error: {
    icon: CircleAlert,
    accent: COLORS.coral,
    bg: "#FFF5F5",
    border: "rgba(255, 122, 92, 0.45)",
    titleColor: "#9A3412",
  },
  info: {
    icon: Info,
    accent: COLORS.violet,
    bg: COLORS.paperRaised,
    border: COLORS.violetBorder,
    titleColor: COLORS.ink,
  },
};

export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null); // { message, type, title }
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-24)).current;
  const timerRef = useRef(null);

  // Confirm Dialog state
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const dialogScale = useRef(new Animated.Value(0.92)).current;
  const dialogOpacity = useRef(new Animated.Value(0)).current;

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -24,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    (message, type = "info", title = "", duration = 3000) => {
      if (!message) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      setToast({ message: String(message), type, title });
      opacity.setValue(0);
      translateY.setValue(-24);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();

      timerRef.current = setTimeout(hideToast, duration);
    },
    [hideToast, opacity, translateY]
  );

  const closeConfirm = useCallback(() => {
    if (confirmBusy) return;
    setConfirmState(null);
  }, [confirmBusy]);

  const openConfirm = useCallback(
    ({
      title = "Are you sure?",
      message = "",
      confirmText = "Confirm",
      cancelText = "Cancel",
      variant = "danger", // "danger" | "logout" | "violet"
      onConfirm,
    }) => {
      setConfirmBusy(false);
      setConfirmState({ title, message, confirmText, cancelText, variant, onConfirm });
      dialogScale.setValue(0.92);
      dialogOpacity.setValue(0);
      Animated.parallel([
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(dialogScale, {
          toValue: 1,
          friction: 7,
          tension: 120,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [dialogOpacity, dialogScale]
  );

  const handleConfirmAction = async () => {
    if (!confirmState?.onConfirm || confirmBusy) {
      setConfirmState(null);
      return;
    }
    try {
      setConfirmBusy(true);
      await confirmState.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const api = {
    show: showToast,
    success: (msg, title) => showToast(msg, "success", title),
    error: (msg, title) => showToast(msg, "error", title, 3600),
    info: (msg, title) => showToast(msg, "info", title),
    hide: hideToast,
    confirm: openConfirm,
  };

  const cfg = toast ? TOAST_STYLES[toast.type] || TOAST_STYLES.info : null;
  const Icon = cfg?.icon;

  const confirmVariant = confirmState?.variant || "danger";
  const isDanger = confirmVariant === "danger";
  const ConfirmIcon =
    confirmVariant === "logout"
      ? LogOut
      : confirmVariant === "danger"
      ? Trash2
      : AlertTriangle;

  return (
    <ToastContext.Provider value={api}>
      {children}

      {/* Top Slide Toast */}
      {toast && cfg ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.overlay,
            {
              top: insets.top + 12,
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View
            style={[
              styles.toastBox,
              {
                backgroundColor: cfg.bg,
                borderColor: cfg.border,
              },
            ]}
          >
            <View style={[styles.accentBar, { backgroundColor: cfg.accent }]} />
            <Icon size={19} color={cfg.accent} style={styles.icon} />
            <View style={styles.textWrap}>
              {toast.title ? (
                <Text style={[styles.title, { color: cfg.titleColor }]} numberOfLines={1}>
                  {toast.title}
                </Text>
              ) : null}
              <Text style={styles.message} numberOfLines={3}>
                {toast.message}
              </Text>
            </View>
            <TouchableOpacity
              onPress={hideToast}
              style={styles.closeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={15} color={COLORS.inkSoft} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      ) : null}

      {/* StowRack-Themed Confirm Dialog */}
      <Modal
        visible={Boolean(confirmState)}
        transparent
        statusBarTranslucent
        animationType="none"
        onRequestClose={closeConfirm}
      >
        <View style={styles.confirmBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeConfirm} />
          <Animated.View
            style={[
              styles.confirmCard,
              {
                opacity: dialogOpacity,
                transform: [{ scale: dialogScale }],
              },
            ]}
          >
            <View
              style={[
                styles.confirmIconCircle,
                { backgroundColor: isDanger ? COLORS.coralTint : COLORS.violetTint },
              ]}
            >
              <ConfirmIcon size={22} color={isDanger ? COLORS.coral : COLORS.violet} />
            </View>

            <Text style={styles.confirmTitle}>{confirmState?.title}</Text>
            {confirmState?.message ? (
              <Text style={styles.confirmMessage}>{confirmState.message}</Text>
            ) : null}

            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={closeConfirm}
                disabled={confirmBusy}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>{confirmState?.cancelText || "Cancel"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmBtn,
                  { backgroundColor: isDanger ? COLORS.coral : COLORS.violet },
                  confirmBusy && { opacity: 0.65 },
                ]}
                onPress={handleConfirmAction}
                disabled={confirmBusy}
                activeOpacity={0.85}
              >
                {confirmBusy ? (
                  <ActivityIndicator size="small" color={COLORS.paperRaised} />
                ) : (
                  <Text style={styles.confirmBtnText}>
                    {confirmState?.confirmText || "Confirm"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      show: () => {},
      success: () => {},
      error: () => {},
      info: () => {},
      hide: () => {},
      confirm: () => {},
    };
  }
  return ctx;
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    left: 14,
    right: 14,
    zIndex: 9999,
    alignItems: "center",
  },
  toastBox: {
    width: "100%",
    maxWidth: 420,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 10,
    overflow: "hidden",
    gap: 10,
    ...SHADOWS.lg,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  icon: {
    flexShrink: 0,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: fs(12.5),
  },
  message: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(12.5),
    color: COLORS.ink,
    lineHeight: fs(18),
  },
  closeBtn: {
    padding: 4,
    flexShrink: 0,
  },

  // Confirm Dialog
  confirmBackdrop: {
    flex: 1,
    backgroundColor: "rgba(36, 27, 58, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    maxWidth: 350,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 22,
    alignItems: "center",
    ...SHADOWS.xl,
  },
  confirmIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  confirmTitle: {
    fontFamily: FONTS.display,
    fontSize: fs(18.5),
    color: COLORS.ink,
    textAlign: "center",
  },
  confirmMessage: {
    fontFamily: FONTS.sans,
    fontSize: fs(13),
    color: COLORS.inkSoft,
    textAlign: "center",
    lineHeight: fs(19),
    marginTop: 6,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
    width: "100%",
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(13),
    color: COLORS.inkSoft,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(13),
    color: COLORS.paperRaised,
  },
});
