// A signed replacement can lose posting access while the old switch still looks enabled.
export async function checkPasteOnStartup(api, storage) {
  if (api?.getPlatform?.() !== "darwin" ||
      storage.getItem("onboardingCompleted") !== "true" ||
      storage.getItem("autoPasteEnabled") === "false" ||
      storage.getItem("nbSetupDeferred") === "true" ||
      storage.getItem("nbSetupRequested") === "true") return false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const status = await api.nbPasteStatus();
      if (status) return !status.nativeAvailable || !status.trusted || !status.canPost;
    } catch {
      // Retry once while the native bridge is starting.
    }
  }
  return true;
}
