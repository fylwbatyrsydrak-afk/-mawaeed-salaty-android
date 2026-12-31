package com.philopater.mawaeedsalaty;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import java.util.Calendar;

public class AlarmScheduler {
    static final String CHANNEL = "prayer_times";

    static final String[] NAMES = {
        "صلاة باكر",
        "صلاة الساعة الثالثة",
        "صلاة الساعة السادسة",
        "صلاة الساعة التاسعة",
        "صلاة الغروب",
        "صلاة النوم",
        "نصف الليل - الخدمة الأولى",
        "نصف الليل - الخدمة الثانية",
        "نصف الليل - الخدمة الثالثة"
    };

    static final int[][] TIMES = {
        {6,0},{9,0},{12,0},{15,0},{17,0},{18,0},
        {21,0},{0,0},{3,0}
    };

    public static void createChannel(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL, "تنبيهات الصلوات",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("مواعيد صلوات مواعيد صلاتي");
            NotificationManager nm =
                c.getSystemService(NotificationManager.class);
            nm.createNotificationChannel(channel);
        }
    }

    public static void scheduleAll(Context c) {
        for (int i = 0; i < TIMES.length; i++) scheduleNext(c, i);
    }

    public static void scheduleNext(Context c, int index) {
        if (index < 0 || index >= TIMES.length) return;

        Calendar now = Calendar.getInstance();
        Calendar alarm = Calendar.getInstance();
        alarm.set(Calendar.HOUR_OF_DAY, TIMES[index][0]);
        alarm.set(Calendar.MINUTE, TIMES[index][1]);
        alarm.set(Calendar.SECOND, 0);
        alarm.set(Calendar.MILLISECOND, 0);

        if (!alarm.after(now)) alarm.add(Calendar.DAY_OF_YEAR, 1);

        Intent intent = new Intent(c, AlarmReceiver.class);
        intent.putExtra("index", index);

        PendingIntent pi = PendingIntent.getBroadcast(
            c, index, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        AlarmManager am = (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);

        if (Build.VERSION.SDK_INT >= 23) {
            am.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP, alarm.getTimeInMillis(), pi
            );
        } else {
            am.set(AlarmManager.RTC_WAKEUP, alarm.getTimeInMillis(), pi);
        }
    }
}
