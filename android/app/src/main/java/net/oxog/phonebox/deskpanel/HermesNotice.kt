package net.oxog.phonebox.deskpanel

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build

/** The phone's notice that the Hermes gateway went down or came back (raised by the Hermes status widget). */
object HermesNotice {
    private const val CHANNEL = "hermes-gateway"
    private const val ID = 4107

    fun post(context: Context, text: String) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val builder = if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "Hermes", NotificationManager.IMPORTANCE_DEFAULT))
            Notification.Builder(context, CHANNEL)
        } else {
            @Suppress("DEPRECATION") // the app installs on API 21; channels exist from 26
            Notification.Builder(context)
        }
        manager.notify(ID, builder.setSmallIcon(R.drawable.ic_tile).setContentTitle("Hermes").setContentText(text).setAutoCancel(true).build())
    }
}
