package com.hamza.artikelmeister;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;

public class AlarmReceiver extends BroadcastReceiver {
    static final String CH = "am_daily";

    @Override public void onReceive(Context c, Intent intent) {
        String type = intent.getStringExtra("type");
        if (type == null) type = "review";
        show(c, type);
        Scheduler.schedule(c, type);
    }

    static void ensureChannel(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel ch = new NotificationChannel(CH, "تذكير يومي", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("تنبيهات الحفظ والمراجعة والاختبار");
        ch.enableVibration(true);
        nm.createNotificationChannel(ch);
    }

    static void show(Context c, String type) {
        ensureChannel(c);
        String title, text; int color;
        if (type.equals("learn")) { title = "🌙 وقت الحفظ"; text = "كلماتك الجديدة لليوم تنتظرك. 10 دقائق فقط!"; color = Color.rgb(245, 158, 11); }
        else if (type.equals("test")) { title = "🏆 الاختبار الشامل"; text = "اختبار الأسبوع: كل الكلمات منذ البداية. هدفك 90%."; color = Color.rgb(46, 125, 50); }
        else { title = "☀️ وقت المراجعة"; text = "راجع كلمات اليوم قبل أن تنساها: der • die • das"; color = Color.rgb(21, 101, 192); }
        Intent open = new Intent(c, MainActivity.class);
        open.putExtra("mode", type);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int code = type.equals("learn") ? 11 : type.equals("review") ? 12 : 13;
        PendingIntent pi = PendingIntent.getActivity(c, code, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, CH)
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle(title).setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setColor(color).setAutoCancel(true).setContentIntent(pi).build();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try { nm.notify(code, n); } catch (SecurityException e) { }
    }
}
