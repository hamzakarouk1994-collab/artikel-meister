package com.hamza.artikelmeister;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;

public class Scheduler {
    static final String P = "am_prefs";
    static final String[] TYPES = {"learn", "review", "test"};

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(P, Context.MODE_PRIVATE); }

    static void scheduleAll(Context c) { for (String t : TYPES) schedule(c, t); }

    static void schedule(Context c, String type) {
        SharedPreferences p = prefs(c);
        int h, m, day = -1;
        if (type.equals("learn")) { h = p.getInt("lh", 20); m = p.getInt("lm", 0); }
        else if (type.equals("review")) { h = p.getInt("rh", 8); m = p.getInt("rm", 0); }
        else { h = p.getInt("th", 10); m = p.getInt("tm", 0); day = p.getInt("td", 0); }
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, h); cal.set(Calendar.MINUTE, m);
        cal.set(Calendar.SECOND, 0); cal.set(Calendar.MILLISECOND, 0);
        if (day >= 0) {
            int want = day + 1; // JS 0=Sunday -> Calendar.SUNDAY=1
            while (cal.get(Calendar.DAY_OF_WEEK) != want || cal.getTimeInMillis() <= System.currentTimeMillis() + 1000)
                cal.add(Calendar.DAY_OF_MONTH, 1);
        } else if (cal.getTimeInMillis() <= System.currentTimeMillis() + 1000) {
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = pending(c, type);
        long t = cal.getTimeInMillis();
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        try {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        }
    }

    static PendingIntent pending(Context c, String type) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("com.hamza.artikelmeister.ALARM_" + type);
        i.putExtra("type", type);
        int code = type.equals("learn") ? 1 : type.equals("review") ? 2 : 3;
        return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
