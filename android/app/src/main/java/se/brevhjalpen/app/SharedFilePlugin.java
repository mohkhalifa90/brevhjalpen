package se.brevhjalpen.app;

import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/**
 * Receives a letter shared to the app ("Share" -> Brevhjälpen, or "Open with"), for example a PDF from Kivra
 * or a photo from the gallery. The file is read on the phone and handed to the web app; nothing is uploaded.
 */
@CapacitorPlugin(name = "SharedFile")
public class SharedFilePlugin extends Plugin {
    private static final int MAX_BYTES = 25 * 1024 * 1024;
    private JSObject pending;

    @Override
    public void load() {
        handle(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        handle(intent);
        if (pending != null) notifyListeners("sharedFile", new JSObject(), true);
    }

    /** Returns the shared file once ({ name, mime, data: base64 }) or shared text ({ text }), or an empty object. */
    @PluginMethod
    public void take(PluginCall call) {
        JSObject out = pending != null ? pending : new JSObject();
        pending = null;
        call.resolve(out);
    }

    @SuppressWarnings("deprecation")
    private void handle(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        Uri uri = null;
        if (Intent.ACTION_SEND.equals(action)) uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
        // Text shared from a school app, an e-mail or a text message.
        if (uri == null && Intent.ACTION_SEND.equals(action) && intent.getStringExtra(Intent.EXTRA_TEXT) != null) {
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (text.length() > 200000) text = text.substring(0, 200000);
            JSObject t = new JSObject();
            t.put("text", text);
            pending = t;
            getActivity().setIntent(new Intent(Intent.ACTION_MAIN));
            return;
        }
        else if (Intent.ACTION_VIEW.equals(action)) uri = intent.getData();
        if (uri == null) return;
        try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
            if (in == null) return;
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] chunk = new byte[64 * 1024];
            int n, total = 0;
            while ((n = in.read(chunk)) != -1) {
                total += n;
                if (total > MAX_BYTES) return;
                buf.write(chunk, 0, n);
            }
            JSObject file = new JSObject();
            file.put("name", displayName(uri));
            String mime = getContext().getContentResolver().getType(uri);
            file.put("mime", mime != null ? mime : intent.getType());
            file.put("data", Base64.encodeToString(buf.toByteArray(), Base64.NO_WRAP));
            pending = file;
        } catch (Exception e) {
            pending = null;
        } finally {
            // Handle each shared file once, also if the activity is recreated.
            getActivity().setIntent(new Intent(Intent.ACTION_MAIN));
        }
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) { }
        String last = uri.getLastPathSegment();
        return last != null ? last : "brev";
    }
}
