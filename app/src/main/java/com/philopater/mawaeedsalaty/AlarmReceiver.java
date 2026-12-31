package com.philopater.mawaeedsalaty;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.os.Build;

public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        int index = intent.getIntExtra("index", 0);
        if (index < 0 || index >= AlarmScheduler.NAMES.length) return;

        AlarmScheduler.createChannel(context);

        Intent open = new Intent(context, MainActivity.class);
        PendingIntent content = PendingIntent.getActivity(
            context, 200 + index, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            builder = new Notification.Builder(context, AlarmScheduler.CHANNEL);
        } else {
            builder = new Notification.Builder(context)
                .setPriority(Notification.PRIORITY_HIGH);
        }

        builder.setSmallIcon(R.drawable.app_icon)
            .setContentTitle("حان موعد الصلاة")
            .setContentText(AlarmScheduler.NAMES[index])
            .setAutoCancel(true)
            .setContentIntent(content);

        NotificationManager nm =
            (NotificationManager)context.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(100 + index, builder.build());

        AlarmScheduler.scheduleNext(context, index);
    }
}
