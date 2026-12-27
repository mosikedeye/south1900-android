package cn.redhome.fanhub;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/* JADX INFO: loaded from: classes.dex */
final class ContentManifest {
    static final long MAX_FILE = 16777216;
    static final int MAX_FILES = 1024;
    static final int MAX_MANIFEST = 196608;
    static final long MAX_TOTAL = 67108864;
    final Map<String, Entry> entries;
    final int nativeVersion;
    final int revision;
    final byte[] signedBytes;
    static final Pattern PATH = Pattern.compile("[A-Za-z0-9_-][A-Za-z0-9_.-]*(/[A-Za-z0-9_-][A-Za-z0-9_.-]*)*");
    static final Pattern EXT = Pattern.compile(".*\\.(html|css|js|json|svg|jpg|jpeg|png|webp|woff|woff2|ttf|txt)", 2);

    static final class Entry {
        final String hash;
        final String path;
        final long size;

        Entry(String str, String str2, long j) {
            this.path = str;
            this.hash = str2;
            this.size = j;
        }
    }

    private ContentManifest(int i, int i2, Map<String, Entry> map, byte[] bArr) {
        this.revision = i;
        this.nativeVersion = i2;
        this.entries = Collections.unmodifiableMap(map);
        this.signedBytes = (byte[]) bArr.clone();
    }

    static ContentManifest parse(byte[] bArr, byte[] bArr2) throws Exception {
        if (bArr.length < 40 || bArr.length > MAX_MANIFEST) {
            throw new IOException("manifest size");
        }
        for (byte b : bArr) {
            if ((b & 255) > 127 || b == 13 || b == 0) {
                throw new IOException("manifest encoding");
            }
        }
        String str = new String(bArr, StandardCharsets.US_ASCII);
        int iLastIndexOf = str.lastIndexOf("\nSIGNATURE ");
        if (iLastIndexOf < 0 || !str.endsWith("\n")) {
            throw new IOException("missing signature");
        }
        byte[] bytes = str.substring(0, iLastIndexOf + 1).getBytes(StandardCharsets.US_ASCII);
        char c = 1;
        String strSubstring = str.substring(iLastIndexOf + 11, str.length() - 1);
        if (strSubstring.contains("\n") || strSubstring.length() > MAX_FILES) {
            throw new IOException("signature format");
        }
        PublicKey publicKeyGeneratePublic = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(bArr2));
        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(publicKeyGeneratePublic);
        signature.update(bytes);
        if (!signature.verify(Base64.getDecoder().decode(strSubstring))) {
            throw new GeneralSecurityException("bad signature");
        }
        String[] strArrSplit = new String(bytes, StandardCharsets.US_ASCII).split("\n");
        if (strArrSplit.length < 4 || strArrSplit.length > 1027 || !strArrSplit[0].equals("SOUTH1900-CONTENT-1")) {
            throw new IOException("manifest format");
        }
        int i = Integer.parseInt(strArrSplit[1]);
        int i2 = Integer.parseInt(strArrSplit[2]);
        if (i <= 0 || i2 <= 0) {
            throw new IOException("invalid revision");
        }
        LinkedHashMap linkedHashMap = new LinkedHashMap();
        HashSet hashSet = new HashSet();
        int i3 = 3;
        long j = 0;
        int i4 = 3;
        while (i4 < strArrSplit.length) {
            String[] strArrSplit2 = strArrSplit[i4].split(" ", -1);
            if (strArrSplit2.length != i3 || !strArrSplit2[0].matches("[0-9a-f]{64}") || !strArrSplit2[c].matches("[1-9][0-9]{0,8}") || !validPath(strArrSplit2[2])) {
                throw new IOException("invalid resource");
            }
            long j2 = Long.parseLong(strArrSplit2[c]);
            j += j2;
            if (j2 > MAX_FILE || j > MAX_TOTAL || !hashSet.add(strArrSplit2[2].toLowerCase(Locale.ROOT))) {
                throw new IOException("resource size or duplicate");
            }
            linkedHashMap.put(strArrSplit2[2], new Entry(strArrSplit2[2], strArrSplit2[0], j2));
            i4++;
            strArrSplit = strArrSplit;
            c = 1;
            i3 = 3;
        }
        if (linkedHashMap.containsKey("index.html") && linkedHashMap.containsKey("app.js") && linkedHashMap.containsKey("apk-updates.js")) {
            return new ContentManifest(i, i2, linkedHashMap, bArr);
        }
        throw new IOException("incomplete app");
    }

    static boolean validPath(String str) {
        return str.length() <= 240 && PATH.matcher(str).matches() && EXT.matcher(str).matches();
    }

    static byte[] readLimited(InputStream inputStream, long j) throws IOException {
        Throwable th = null;
        try {
            try {
                ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
                try {
                    byte[] bArr = new byte[8192];
                    long j2 = 0;
                    while (true) {
                        int i = inputStream.read(bArr);
                        if (i != -1) {
                            j2 += (long) i;
                            if (j2 > j) {
                                throw new IOException("response too large");
                            }
                            byteArrayOutputStream.write(bArr, 0, i);
                        } else {
                            byte[] byteArray = byteArrayOutputStream.toByteArray();
                            byteArrayOutputStream.close();
                            if (inputStream != null) {
                                inputStream.close();
                            }
                            return byteArray;
                        }
                    }
                } catch (Throwable th2) {
                    byteArrayOutputStream.close();
                    throw th2;
                }
            } catch (Throwable th3) {
                if (0 == 0) {
                    th = th3;
                } else if (null != th3) {
                    th.addSuppressed(th3);
                }
                if (inputStream == null) {
                    throw th;
                }
                inputStream.close();
                throw th;
            }
        } catch (Throwable th4) {
            if (0 == 0) {
                throw th4;
            }
            if (null != th4) {
                th.addSuppressed(th4);
            }
            throw null;
        }
    }

    static boolean matches(byte[] bArr, Entry entry) throws Exception {
        if (bArr.length != entry.size) {
            return false;
        }
        byte[] bArrDigest = MessageDigest.getInstance("SHA-256").digest(bArr);
        StringBuilder sb = new StringBuilder(64);
        for (byte b : bArrDigest) {
            sb.append(Character.forDigit((b >>> 4) & 15, 16));
            sb.append(Character.forDigit(b & 15, 16));
        }
        return MessageDigest.isEqual(sb.toString().getBytes(StandardCharsets.US_ASCII), entry.hash.getBytes(StandardCharsets.US_ASCII));
    }
}
