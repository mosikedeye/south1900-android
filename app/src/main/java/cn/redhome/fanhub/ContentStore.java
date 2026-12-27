package cn.redhome.fanhub;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.function.BooleanSupplier;

/* JADX INFO: loaded from: classes.dex */
final class ContentStore {

    interface Source {
        byte[] read(ContentManifest.Entry entry) throws Exception;
    }

    ContentStore() {
    }

    static final class Result {
        final int downloaded;
        final int reused;

        Result(int i, int i2) {
            this.reused = i;
            this.downloaded = i2;
        }
    }

    static Result stage(ContentManifest contentManifest, File file, File file2, Source source, Source source2, BooleanSupplier booleanSupplier) throws Exception {
        byte[] bArr;
        if (file2.exists()) {
            throw new IOException("immutable revision");
        }
        erase(file);
        if (!file.mkdirs()) {
            throw new IOException("staging");
        }
        try {
            Iterator<ContentManifest.Entry> it = contentManifest.entries.values().iterator();
            int i = 0;
            int i2 = 0;
            while (true) {
                Throwable th = null;
                if (it.hasNext()) {
                    ContentManifest.Entry next = it.next();
                    if (booleanSupplier.getAsBoolean()) {
                        throw new IOException("closed");
                    }
                    try {
                        bArr = source.read(next);
                    } catch (Exception e) {
                        bArr = null;
                    }
                    if (bArr == null || !ContentManifest.matches(bArr, next)) {
                        bArr = source2.read(next);
                        if (bArr == null || !ContentManifest.matches(bArr, next)) {
                            throw new IOException("resource hash");
                        }
                        i2++;
                    } else {
                        i++;
                    }
                    File file3 = new File(file, next.path);
                    File parentFile = file3.getParentFile();
                    if (!parentFile.isDirectory() && !parentFile.mkdirs()) {
                        throw new IOException("resource path");
                    }
                    try {
                        FileOutputStream fileOutputStream = new FileOutputStream(file3);
                        try {
                            fileOutputStream.write(bArr);
                            fileOutputStream.getFD().sync();
                            fileOutputStream.close();
                        } catch (Throwable th2) {
                            th = th2;
                            fileOutputStream.close();
                            throw th;
                        }
                    } catch (Throwable th3) {
                        if (th == null) {
                            throw th3;
                        }
                        if (th != th3) {
                            th.addSuppressed(th3);
                        }
                        throw th;
                    }
                } else {
                    try {
                        FileOutputStream fileOutputStream2 = new FileOutputStream(new File(file, "manifest.signed"));
                        try {
                            fileOutputStream2.write(contentManifest.signedBytes);
                            fileOutputStream2.getFD().sync();
                            fileOutputStream2.close();
                            if (booleanSupplier.getAsBoolean() || !file.renameTo(file2)) {
                                throw new IOException("atomic rename");
                            }
                            Result result = new Result(i, i2);
                            erase(file);
                            return result;
                        } catch (Throwable th4) {
                            fileOutputStream2.close();
                            throw th4;
                        }
                    } catch (Throwable th5) {
                        if (0 == 0) {
                            throw th5;
                        }
                        if (null != th5) {
                            th.addSuppressed(th5);
                        }
                        throw null;
                    }
                }
                erase(file);
                throw th;
            }
        } catch (Throwable th6) {
            erase(file);
            throw th6;
        }
    }

    private static void erase(File file) {
        File[] fileArrListFiles = file.listFiles();
        if (fileArrListFiles != null) {
            for (File file2 : fileArrListFiles) {
                erase(file2);
            }
        }
        if (file.exists()) {
            file.delete();
        }
    }
}
