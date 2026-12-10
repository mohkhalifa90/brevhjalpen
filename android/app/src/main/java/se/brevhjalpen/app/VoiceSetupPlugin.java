package se.brevhjalpen.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Opens the phone's own screen for downloading text-to-speech voices,
 * so a resident can add e.g. the Arabic voice with one tap.
 * Android does not let apps download voices silently; the user confirms in the system screen.
 */
@CapacitorPlugin(name = "VoiceSetup")
public class VoiceSetupPlugin extends Plugin {

    @PluginMethod
    public void install(PluginCall call) {
        String opened = null;

        // 1) The voice download screen of the phone's TTS engine (Google, Samsung ...)
        Intent install = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
        install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        String engine = Settings.Secure.getString(getContext().getContentResolver(), "tts_default_synth");
        if (engine != null && !engine.isEmpty()) install.setPackage(engine);
        if (tryStart(install)) opened = "install";

        // 2) Same, without naming the engine
        if (opened == null) {
            install.setPackage(null);
            if (tryStart(install)) opened = "install";
        }

        // 3) Fallback: Android's text-to-speech settings
        if (opened == null) {
            Intent settings = new Intent("com.android.settings.TTS_SETTINGS");
            settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (tryStart(settings)) opened = "settings";
        }

        if (opened == null) {
            call.reject("No voice settings screen found");
            return;
        }
        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    private boolean tryStart(Intent intent) {
        try {
            getContext().startActivity(intent);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }
}
